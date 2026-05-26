import math
import os
import random
import socket
import ssl
import threading
from collections import Counter
from datetime import datetime

import requests
import tldextract
import validators
from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from database.mongo_client import save_scan


load_dotenv()

router = APIRouter()

VIRUSTOTAL_API_KEY = os.getenv("VIRUSTOTAL_API_KEY", "")
VIRUSTOTAL_SUBMIT_URL = "https://www.virustotal.com/api/v3/urls"
VIRUSTOTAL_ANALYSIS_URL = "https://www.virustotal.com/api/v3/analyses/{analysis_id}"
VIRUSTOTAL_CACHE = {}

SUSPICIOUS_TLDS = [
    ".xyz",
    ".tk",
    ".ml",
    ".ga",
    ".cf",
    ".gq",
    ".info",
    ".top",
    ".club",
    ".online",
    ".site",
    ".website",
    ".space",
    ".fun",
    ".icu",
]

URL_KEYWORDS = [
    "login",
    "verify",
    "secure",
    "account",
    "password",
    "bank",
    "payment",
    "paytm",
    "wallet",
    "update",
    "confirm",
    "kyc",
]


class URLAnalyzeRequest(BaseModel):
    url: str


def calculate_entropy(url: str) -> float:
    counts = Counter(url)
    length = len(url)
    if length == 0:
        return 0.0

    entropy = -sum(
        (count / length) * math.log2(count / length)
        for count in counts.values()
    )
    return round(entropy, 2)


def check_ssl(domain: str) -> bool:
    try:
        context = ssl.create_default_context()
        with socket.create_connection((domain, 443), timeout=5) as sock:
            with context.wrap_socket(sock, server_hostname=domain):
                return True
    except Exception:
        return False


def get_domain_age_days(domain: str) -> int:
    result = [-1]

    def whois_lookup():
        try:
            import whois

            domain_info = whois.whois(domain)
            creation = domain_info.creation_date

            if isinstance(creation, list):
                creation = next((item for item in creation if item), None)

            if creation:
                if hasattr(creation, "replace") and creation.tzinfo is not None:
                    creation = creation.replace(tzinfo=None)
                result[0] = max((datetime.utcnow() - creation).days, 0)
        except Exception:
            result[0] = -1

    thread = threading.Thread(target=whois_lookup)
    thread.daemon = True
    thread.start()
    thread.join(timeout=8)

    return result[0]


def get_redirect_count(url: str) -> int:
    try:
        response = requests.get(url, allow_redirects=True, timeout=6)
        return len(response.history)
    except Exception:
        return 0


def check_virustotal(url: str) -> dict:
    empty_result = {
        "blacklisted": False,
        "blacklist_count": 0,
        "suspicious_count": 0,
        "harmless_count": 0,
        "note": "",
    }

    if url in VIRUSTOTAL_CACHE:
        return VIRUSTOTAL_CACHE[url]

    if not VIRUSTOTAL_API_KEY:
        return {**empty_result, "note": "VirusTotal API key not configured"}

    headers = {"x-apikey": VIRUSTOTAL_API_KEY}

    try:
        submit_response = requests.post(
            VIRUSTOTAL_SUBMIT_URL,
            headers=headers,
            data={"url": url},
            timeout=10,
        )

        if submit_response.status_code == 429:
            return {**empty_result, "note": "VirusTotal rate limit hit, scan skipped"}

        submit_response.raise_for_status()
        analysis_id = submit_response.json()["data"]["id"]

        analysis_response = requests.get(
            VIRUSTOTAL_ANALYSIS_URL.format(analysis_id=analysis_id),
            headers=headers,
            timeout=10,
        )

        if analysis_response.status_code == 429:
            return {**empty_result, "note": "VirusTotal rate limit hit, scan skipped"}

        analysis_response.raise_for_status()
        stats = analysis_response.json().get("data", {}).get("attributes", {}).get("stats", {})

        malicious = int(stats.get("malicious", 0))
        suspicious = int(stats.get("suspicious", 0))
        harmless = int(stats.get("harmless", 0))

        result = {
            "blacklisted": malicious > 0,
            "blacklist_count": malicious,
            "suspicious_count": suspicious,
            "harmless_count": harmless,
            "note": "",
        }
        VIRUSTOTAL_CACHE[url] = result
        return result
    except requests.Timeout:
        return {**empty_result, "note": "VirusTotal timeout, blacklist check skipped"}
    except Exception as exc:
        return {**empty_result, "note": f"VirusTotal check skipped: {exc}"}


def extract_url_keywords(url: str) -> list[str]:
    normalized_url = url.lower()
    return sorted({keyword for keyword in URL_KEYWORDS if keyword in normalized_url})


def calculate_url_risk_score(
    domain_age_days: int,
    blacklisted: bool,
    blacklist_count: int,
    entropy_score: float,
    ssl_valid: bool,
    suspicious_tld: bool,
) -> int:
    score = 0

    if domain_age_days == -1:
        score += 20
    elif domain_age_days < 7:
        score += 35
    elif domain_age_days < 30:
        score += 25
    elif domain_age_days < 90:
        score += 15

    if blacklisted:
        score += 35
    if blacklist_count > 2:
        score += 5

    if entropy_score > 6.0:
        score += 15
    elif entropy_score > 4.5:
        score += 20

    if not ssl_valid:
        score += 15

    if suspicious_tld:
        score += 15

    if suspicious_tld and domain_age_days == -1:
        score = max(score, 60)

    return min(score, 100)


def determine_threat_type(keywords: list[str], blacklisted: bool, suspicious_tld: bool) -> str:
    payment_terms = {"payment", "paytm", "wallet", "bank", "kyc"}
    credential_terms = {"login", "verify", "secure", "account", "password", "confirm"}

    if blacklisted and payment_terms.intersection(keywords):
        return "Fake Payment Gateway"
    if credential_terms.intersection(keywords):
        return "Credential Harvesting"
    if suspicious_tld:
        return "Suspicious Domain"
    if blacklisted:
        return "Blacklisted URL"
    return "Suspicious URL"


def determine_recommended_action(risk_score: int) -> str:
    if risk_score > 65:
        return "Do NOT visit this URL."
    if risk_score >= 35:
        return "Exercise caution. Verify the website before opening."
    return "URL appears low risk. Stay vigilant."


def calculate_confidence(risk_score: int, vt_note: str, domain_age_days: int) -> int:
    confidence = 55 + min(risk_score, 40)
    if vt_note:
        confidence -= 10
    if domain_age_days == -1:
        confidence -= 5
    return max(min(confidence, 98), 45)


def generate_url_explanations(
    domain_age_days: int,
    blacklisted: bool,
    blacklist_count: int,
    entropy_score: float,
    ssl_valid: bool,
    suspicious_tld: bool,
    tld: str,
    vt_note: str,
) -> list[str]:
    if domain_age_days == -1:
        age_explanation = (
            "Domain age could not be verified — some malicious or newly created domains "
            "hide WHOIS records, so unknown age increases risk"
        )
    elif domain_age_days < 30:
        age_explanation = (
            f"Domain registered only {domain_age_days} days ago — legitimate organizations "
            "operate on established domains, not newly created ones"
        )
    else:
        age_explanation = (
            f"Domain age is {domain_age_days} days — older domains are generally less risky "
            "than newly registered phishing infrastructure"
        )

    if blacklisted:
        blacklist_explanation = (
            f"URL flagged by {blacklist_count} independent threat databases — these services "
            "collectively track millions of malicious URLs globally"
        )
    elif vt_note:
        blacklist_explanation = f"Threat database lookup unavailable — {vt_note}"
    else:
        blacklist_explanation = "No VirusTotal malicious detections were returned for this URL"

    if entropy_score > 4.5:
        structure_explanation = (
            f"URL entropy score {entropy_score}/10 — high entropy indicates randomly generated "
            "or deliberately obfuscated domain names typical of phishing"
        )
    else:
        structure_explanation = (
            f"URL entropy score {entropy_score}/10 — the URL structure is not strongly random "
            "or obfuscated"
        )

    if not ssl_valid:
        ssl_tld_explanation = (
            "No valid SSL certificate found — all legitimate payment and banking sites use "
            "verified SSL encryption"
        )
    elif suspicious_tld:
        ssl_tld_explanation = (
            f"Domain uses suspicious TLD '{tld}' — free/cheap TLDs are heavily abused by "
            "attackers due to low cost and anonymity"
        )
    else:
        ssl_tld_explanation = "SSL certificate appears valid and the TLD is not in the suspicious list"

    return [
        age_explanation,
        blacklist_explanation,
        structure_explanation,
        ssl_tld_explanation,
    ]


@router.post("")
async def analyze_url(payload: URLAnalyzeRequest):
    url = payload.url.strip()

    if not validators.url(url):
        raise HTTPException(status_code=400, detail="Invalid URL format")

    try:
        extracted = tldextract.extract(url)
        domain = ".".join(part for part in [extracted.domain, extracted.suffix] if part)
        hostname = ".".join(
            part for part in [extracted.subdomain, extracted.domain, extracted.suffix] if part
        )
        tld = f".{extracted.suffix}" if extracted.suffix else ""

        domain_age_days = get_domain_age_days(domain)
        ssl_valid = check_ssl(hostname or domain)
        vt_result = check_virustotal(url)
        entropy_score = calculate_entropy(url)
        redirect_count = get_redirect_count(url)
        suspicious_tld = tld.lower() in SUSPICIOUS_TLDS
        keywords = extract_url_keywords(url)

        risk_score = calculate_url_risk_score(
            domain_age_days=domain_age_days,
            blacklisted=vt_result["blacklisted"],
            blacklist_count=vt_result["blacklist_count"],
            entropy_score=entropy_score,
            ssl_valid=ssl_valid,
            suspicious_tld=suspicious_tld,
        )
        confidence = calculate_confidence(risk_score, vt_result["note"], domain_age_days)
        threat_type = determine_threat_type(keywords, vt_result["blacklisted"], suspicious_tld)
        scan_id = f"PS-{random.randint(100000, 999999)}"
        timestamp = datetime.utcnow().replace(microsecond=0)

        url_details = {
            "domain": hostname or domain,
            "subdomain": extracted.subdomain,
            "registered_domain": domain,
            "tld": tld,
            "domain_age_days": domain_age_days,
            "ssl_valid": ssl_valid,
            "blacklisted": vt_result["blacklisted"],
            "blacklist_count": vt_result["blacklist_count"],
            "entropy_score": entropy_score,
            "redirect_count": redirect_count,
            "suspicious_tlds": suspicious_tld,
        }

        result = {
            "scan_id": scan_id,
            "type": "url",
            "risk_score": risk_score,
            "threat_type": threat_type,
            "confidence": confidence,
            "keywords": keywords,
            "explanations": generate_url_explanations(
                domain_age_days=domain_age_days,
                blacklisted=vt_result["blacklisted"],
                blacklist_count=vt_result["blacklist_count"],
                entropy_score=entropy_score,
                ssl_valid=ssl_valid,
                suspicious_tld=suspicious_tld,
                tld=tld,
                vt_note=vt_result["note"],
            ),
            "recommended_action": determine_recommended_action(risk_score),
            "url_details": url_details,
            "timestamp": timestamp.isoformat(),
        }

        await save_scan({**result, "input": url, "timestamp": timestamp})
        return result
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Unexpected error: {exc}") from exc
