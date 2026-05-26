import random
from datetime import datetime

import cv2
import numpy as np
import tldextract
import validators
from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.responses import JSONResponse

from database.mongo_client import save_scan
from routes.url_scanner import (
    SUSPICIOUS_TLDS,
    calculate_confidence,
    calculate_entropy,
    calculate_url_risk_score,
    check_ssl,
    check_virustotal,
    determine_recommended_action,
    extract_url_keywords,
    generate_url_explanations,
    get_domain_age_days as check_domain_age,
    get_redirect_count,
)


router = APIRouter()

ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024
UPI_PAYMENT_TERMS = ("paytm", "phonepe", "gpay", "bhim", "upi", "payment", "pay")


def preprocess_qr_image(image):
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    gray = cv2.equalizeHist(gray)
    kernel = np.array(
        [
            [-1, -1, -1],
            [-1, 9, -1],
            [-1, -1, -1],
        ]
    )
    sharpened = cv2.filter2D(gray, -1, kernel)
    _, thresh = cv2.threshold(
        sharpened,
        0,
        255,
        cv2.THRESH_BINARY + cv2.THRESH_OTSU,
    )
    return thresh


def decode_with_pyzbar(image) -> str | None:
    try:
        from pyzbar.pyzbar import decode

        decoded = decode(image)
        if decoded:
            data = decoded[0].data.decode("utf-8")
            return data.strip()
    except Exception:
        return None
    return None


def decode_with_opencv(image) -> str | None:
    detector = cv2.QRCodeDetector()
    data, _, _ = detector.detectAndDecode(image)
    return data.strip() if data else None


def decode_qr(image) -> str | None:
    preprocessed = preprocess_qr_image(image)
    candidates = [image, preprocessed]

    for candidate in candidates:
        decoded = decode_with_pyzbar(candidate)
        if decoded:
            return decoded

    for candidate in candidates:
        decoded = decode_with_opencv(candidate)
        if decoded:
            return decoded

    return None


def extract_domain_info(url: str) -> dict:
    extracted = tldextract.extract(url)
    registered_domain = ".".join(part for part in [extracted.domain, extracted.suffix] if part)
    hostname = ".".join(
        part for part in [extracted.subdomain, extracted.domain, extracted.suffix] if part
    )
    tld = f".{extracted.suffix}" if extracted.suffix else ""

    return {
        "subdomain": extracted.subdomain,
        "domain": hostname or registered_domain,
        "registered_domain": registered_domain,
        "tld": tld,
    }


def normalize_scannable_url(extracted_data: str) -> str | None:
    decoded_url = extracted_data.strip()

    if validators.url(decoded_url):
        return decoded_url

    if " " in decoded_url or "." not in decoded_url:
        return None

    with_scheme = f"https://{decoded_url}"
    if validators.url(with_scheme):
        return with_scheme

    return None


def is_upi_payment_scam(domain: str, keywords: list[str]) -> bool:
    haystack = f"{domain} {' '.join(keywords)}".lower()
    return any(term in haystack for term in UPI_PAYMENT_TERMS)


def build_qr_url_scan(extracted_url: str) -> dict:
    domain_info = extract_domain_info(extracted_url)
    domain_age_days = check_domain_age(domain_info["registered_domain"])
    ssl_valid = check_ssl(domain_info["domain"])
    vt_result = check_virustotal(extracted_url)
    entropy_score = calculate_entropy(extracted_url)
    redirect_count = get_redirect_count(extracted_url)
    suspicious_tld = domain_info["tld"].lower() in SUSPICIOUS_TLDS
    keywords = extract_url_keywords(extracted_url)

    risk_score = calculate_url_risk_score(
        domain_age_days=domain_age_days,
        blacklisted=vt_result["blacklisted"],
        blacklist_count=vt_result["blacklist_count"],
        entropy_score=entropy_score,
        ssl_valid=ssl_valid,
        suspicious_tld=suspicious_tld,
    )
    confidence = calculate_confidence(risk_score, vt_result["note"], domain_age_days)
    threat_type = "Suspicious URL"
    if vt_result["blacklisted"]:
        threat_type = "Blacklisted URL"
    if any(term in keywords for term in ["login", "verify", "secure", "account", "password", "confirm"]):
        threat_type = "Credential Harvesting"
    if is_upi_payment_scam(domain_info["domain"], keywords):
        threat_type = "UPI Payment Scam"
        risk_score = min(risk_score + 10, 100)
        confidence = min(confidence + 5, 99)

    explanations = generate_url_explanations(
        domain_age_days=domain_age_days,
        blacklisted=vt_result["blacklisted"],
        blacklist_count=vt_result["blacklist_count"],
        entropy_score=entropy_score,
        ssl_valid=ssl_valid,
        suspicious_tld=suspicious_tld,
        tld=domain_info["tld"],
        vt_note=vt_result["note"],
    )

    if threat_type == "UPI Payment Scam":
        explanations[0] = (
            "QR code impersonates a UPI payment platform — extremely common scam in India "
            "targeting mobile payment users"
        )

    url_details = {
        "domain": domain_info["domain"],
        "subdomain": domain_info["subdomain"],
        "registered_domain": domain_info["registered_domain"],
        "tld": domain_info["tld"],
        "domain_age_days": domain_age_days,
        "ssl_valid": ssl_valid,
        "blacklisted": vt_result["blacklisted"],
        "blacklist_count": vt_result["blacklist_count"],
        "entropy_score": entropy_score,
        "redirect_count": redirect_count,
        "suspicious_tlds": suspicious_tld,
    }

    recommended_action = determine_recommended_action(risk_score)
    if threat_type == "UPI Payment Scam":
        recommended_action = "DO NOT scan this QR in any payment app. Report to cybercrime.gov.in"

    return {
        "risk_score": risk_score,
        "threat_type": threat_type,
        "confidence": confidence,
        "keywords": keywords,
        "explanations": explanations,
        "recommended_action": recommended_action,
        "url_details": url_details,
    }


@router.post("")
async def analyze_qr(file: UploadFile | None = File(None)):
    if file is None or file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Invalid file type. Only JPG, PNG, WEBP accepted.",
        )

    file_bytes = await file.read()
    if len(file_bytes) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(status_code=400, detail="File too large. Maximum size is 10MB.")

    np_buffer = np.frombuffer(file_bytes, np.uint8)
    image = cv2.imdecode(np_buffer, cv2.IMREAD_COLOR)
    if image is None:
        raise HTTPException(status_code=400, detail="Invalid image file")

    decoded_data = decode_qr(image)
    if not decoded_data:
        return JSONResponse(
            status_code=422,
            content={
                "qr_decode_success": False,
                "error": (
                    "Could not decode QR code from image. Ensure the image is clear and "
                    "contains a valid QR code."
                ),
                "risk_score": 0,
                "threat_type": "Unknown",
                "confidence": 0,
            },
        )

    decoded_data = decoded_data.strip()
    timestamp = datetime.utcnow().replace(microsecond=0)

    scannable_url = normalize_scannable_url(decoded_data)
    if scannable_url is None:
        result = {
            "qr_decode_success": True,
            "extracted_url": None,
            "extracted_data": decoded_data,
            "is_url": False,
            "risk_score": 20,
            "threat_type": "Non-URL QR Content",
            "confidence": 60,
            "explanations": [
                "QR code contains plain text, not a URL. Low risk but verify the content source."
            ],
            "timestamp": timestamp.isoformat(),
        }
        await save_scan(
            {
                **result,
                "scan_id": f"PS-{random.randint(100000, 999999)}",
                "type": "qr",
                "input": decoded_data,
                "timestamp": timestamp,
            }
        )
        return result

    try:
        url_scan = build_qr_url_scan(scannable_url)
        scan_id = f"PS-{random.randint(100000, 999999)}"
        result = {
            "scan_id": scan_id,
            "type": "qr",
            "qr_decode_success": True,
            "extracted_url": decoded_data,
            **url_scan,
            "timestamp": timestamp.isoformat(),
        }

        await save_scan(
            {
                **result,
                "input": decoded_data,
                "extracted_url": decoded_data,
                "scanned_url": scannable_url,
                "timestamp": timestamp,
            }
        )
        return result
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Unexpected error: {exc}") from exc
