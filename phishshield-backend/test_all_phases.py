import requests
import json
import os
import time
import subprocess
import sys
import base64
from colorama import Fore, Style, init
init(autoreset=True)

BASE_URL = "http://localhost:8000"

results = {
    "phase1": [],
    "phase2": [],
    "phase3": []
}

QR_IMAGE_BASE64 = ""

def load_qr_image():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    qr_path = os.path.join(script_dir, "frame.png")
    if os.path.exists(qr_path):
        with open(qr_path, "rb") as f:
            return f.read(), "frame.png"
    print(Fore.RED + "❌ frame.png not found in backend folder")
    return None, None

def divider():
    print("─" * 60)

def print_result(phase, test_name, passed, details="", skipped=False):
    if skipped:
        print(Fore.YELLOW + f"⏭️  SKIP — {test_name}")
        results[phase].append(("SKIP", test_name))
    elif passed:
        print(Fore.GREEN + f"✅ PASS — {test_name}")
        if details:
            print(Fore.WHITE + f"         {details}")
        results[phase].append(("PASS", test_name))
    else:
        print(Fore.RED + f"❌ FAIL — {test_name}")
        if details:
            print(Fore.RED + f"         {details}")
        results[phase].append(("FAIL", test_name))

def start_backend_server():
    print(Fore.CYAN + "🔄 Starting PhishShield AI backend server...")
    script_dir = os.path.dirname(os.path.abspath(__file__))
    server_process = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "main:app",
         "--host", "0.0.0.0", "--port", "8000"],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        cwd=script_dir
    )
    print(Fore.YELLOW + "⏳ Waiting for server to be ready...")
    max_wait = 30
    for i in range(max_wait):
        time.sleep(1)
        try:
            r = requests.get(f"{BASE_URL}/", timeout=2)
            if r.status_code == 200:
                print(Fore.GREEN + "✅ Backend server is running!")
                return server_process
        except:
            pass
        print(f"   Waiting... ({i+1}/{max_wait}s)")
    print(Fore.RED + "❌ Server failed to start in 30 seconds")
    server_process.terminate()
    sys.exit(1)

def stop_backend_server(process):
    process.terminate()
    process.wait()
    print(Fore.YELLOW + "🛑 Backend server stopped")

# ══════════════════════════════════════════════════════════════
# PHASE 1 — Email / SMS Analyzer (6 original + 4 accuracy tests)
# ══════════════════════════════════════════════════════════════
def run_phase1_tests():
    print()
    print(Fore.CYAN + "═" * 60)
    print(Fore.CYAN + "  PHASE 1 — Email / SMS Analyzer")
    print(Fore.CYAN + "═" * 60)
    print(Fore.YELLOW + "  [Original 4 tests + 4 accuracy tests = 8 total]")

    # ── ORIGINAL TESTS ────────────────────────────────────────

    # TEST 1A — High risk phishing email
    try:
        payload = {
            "content": "URGENT: Your SBI bank account has been suspended due to suspicious activity. Verify immediately at sbi-secure-login.xyz or your account will be permanently blocked within 24 hours. Click here to verify your OTP now.",
            "type": "email"
        }
        r = requests.post(f"{BASE_URL}/api/analyze/text", json=payload, timeout=15)
        d = r.json()
        passed = (
            r.status_code == 200 and
            d.get("risk_score", 0) >= 60 and
            len(d.get("keywords", [])) > 0 and
            len(d.get("explanations", [])) == 4 and
            str(d.get("scan_id", "")).startswith("PS-") and
            d.get("threat_type", "") != "" and
            d.get("recommended_action", "") != ""
        )
        print_result("phase1", "Test 1A — High risk phishing email (SBI)", passed,
                     f"risk_score={d.get('risk_score')} | threat={d.get('threat_type')} | keywords={d.get('keywords', [])[:3]}")
    except Exception as e:
        print_result("phase1", "Test 1A — High risk phishing email (SBI)", False, str(e))

    # TEST 1B — High risk SMS
    try:
        payload = {
            "content": "Congratulations! You won Rs 2,00,000 in PhonePe lucky draw. Claim prize before expiry: phonepe-rewards-claim.net/prize Valid 30 mins only!",
            "type": "sms"
        }
        r = requests.post(f"{BASE_URL}/api/analyze/text", json=payload, timeout=15)
        d = r.json()
        passed = (r.status_code == 200 and d.get("risk_score", 0) >= 55)
        print_result("phase1", "Test 1B — High risk phishing SMS (reward)", passed,
                     f"risk_score={d.get('risk_score')} | confidence={d.get('confidence')}")
    except Exception as e:
        print_result("phase1", "Test 1B — High risk phishing SMS (reward)", False, str(e))

    # TEST 1C — Safe legitimate email
    try:
        payload = {
            "content": "Hi team, please find attached the meeting agenda for tomorrow quarterly review. Meeting starts at 10 AM in conference room B. Let me know if you have any questions.",
            "type": "email"
        }
        r = requests.post(f"{BASE_URL}/api/analyze/text", json=payload, timeout=15)
        d = r.json()
        passed = (r.status_code == 200 and d.get("risk_score", 100) <= 40)
        print_result("phase1", "Test 1C — Safe legitimate email (meeting)", passed,
                     f"risk_score={d.get('risk_score')} (should be <= 40)")
    except Exception as e:
        print_result("phase1", "Test 1C — Safe legitimate email (meeting)", False, str(e))

    # TEST 1D — Empty content validation
    try:
        payload = {"content": "", "type": "email"}
        r = requests.post(f"{BASE_URL}/api/analyze/text", json=payload, timeout=10)
        passed = r.status_code == 400
        print_result("phase1", "Test 1D — Empty content validation", passed,
                     f"status={r.status_code} (should be 400)")
    except Exception as e:
        print_result("phase1", "Test 1D — Empty content validation", False, str(e))

    # ── ACCURACY TESTS ────────────────────────────────────────
    print()
    print(Fore.MAGENTA + "  ── Accuracy Tests (model correctness) ──")

    # TEST 1E — ACCURACY: OTP scam SMS (should be HIGH risk)
    try:
        payload = {
            "content": "Your Aadhaar OTP is 847291. Someone is trying to link your Aadhaar to a new SIM. If not you, click immediately: uidai-block-sim.xyz/emergency-stop",
            "type": "sms"
        }
        r = requests.post(f"{BASE_URL}/api/analyze/text", json=payload, timeout=15)
        d = r.json()
        score = d.get("risk_score", 0)
        passed = r.status_code == 200 and score >= 60
        verdict = "🔴 HIGH RISK" if score >= 65 else ("🟡 MEDIUM" if score >= 35 else "🟢 SAFE")
        print_result("phase1", "Test 1E — ACCURACY: OTP Aadhaar scam SMS", passed,
                     f"risk_score={score} {verdict} (expected >= 60)")
    except Exception as e:
        print_result("phase1", "Test 1E — ACCURACY: OTP Aadhaar scam SMS", False, str(e))

    # TEST 1F — ACCURACY: ICICI fake login email (should be HIGH risk)
    try:
        payload = {
            "content": "Dear Customer, Your ICICI Bank account shows unauthorized transaction of Rs 45,000. To reverse this transaction verify your details at icici-secure-txn.xyz/verify or call 1800-FAKE-NUM. Account will freeze in 2 hours.",
            "type": "email"
        }
        r = requests.post(f"{BASE_URL}/api/analyze/text", json=payload, timeout=15)
        d = r.json()
        score = d.get("risk_score", 0)
        passed = r.status_code == 200 and score >= 60
        verdict = "🔴 HIGH RISK" if score >= 65 else ("🟡 MEDIUM" if score >= 35 else "🟢 SAFE")
        print_result("phase1", "Test 1F — ACCURACY: ICICI fake transaction email", passed,
                     f"risk_score={score} {verdict} (expected >= 60)")
    except Exception as e:
        print_result("phase1", "Test 1F — ACCURACY: ICICI fake transaction email", False, str(e))

    # TEST 1G — ACCURACY: Completely normal personal email (should be SAFE)
    try:
        payload = {
            "content": "Hey Sai, just wanted to check if you are coming to the college fest this Saturday. It starts at 5 PM in the auditorium. Let me know so I can save you a seat. Thanks!",
            "type": "email"
        }
        r = requests.post(f"{BASE_URL}/api/analyze/text", json=payload, timeout=15)
        d = r.json()
        score = d.get("risk_score", 100)
        passed = r.status_code == 200 and score <= 30
        verdict = "🔴 HIGH RISK" if score >= 65 else ("🟡 MEDIUM" if score >= 35 else "🟢 SAFE")
        print_result("phase1", "Test 1G — ACCURACY: Normal personal email (SAFE)", passed,
                     f"risk_score={score} {verdict} (expected <= 30)")
    except Exception as e:
        print_result("phase1", "Test 1G — ACCURACY: Normal personal email (SAFE)", False, str(e))

    # TEST 1H — ACCURACY: Borderline suspicious SMS (should be MEDIUM risk 35-65)
    try:
        payload = {
            "content": "Hi, your order #45821 has been shipped. Track your package at our website. Expected delivery in 3-5 business days. Reply STOP to unsubscribe.",
            "type": "sms"
        }
        r = requests.post(f"{BASE_URL}/api/analyze/text", json=payload, timeout=15)
        d = r.json()
        score = d.get("risk_score", 0)
        # This should be low-medium risk — not flagged as high
        passed = r.status_code == 200 and score <= 55
        verdict = "🔴 HIGH RISK" if score >= 65 else ("🟡 MEDIUM" if score >= 35 else "🟢 SAFE")
        print_result("phase1", "Test 1H — ACCURACY: Order tracking SMS (LOW-MEDIUM)", passed,
                     f"risk_score={score} {verdict} (expected <= 55, model should NOT over-flag)")
    except Exception as e:
        print_result("phase1", "Test 1H — ACCURACY: Order tracking SMS (LOW-MEDIUM)", False, str(e))

    p = sum(1 for s, _ in results["phase1"] if s == "PASS")
    total = len(results["phase1"])
    print()
    print(Fore.CYAN + f"  Phase 1 Result: {p}/{total} passed")
    print(Fore.MAGENTA + f"  Accuracy score: {p}/{total} ({int(p/total*100)}%)")

# ══════════════════════════════════════════════════════════════
# PHASE 2 — URL Scanner (4 original + 4 accuracy tests)
# ══════════════════════════════════════════════════════════════
def run_phase2_tests():
    print()
    print(Fore.CYAN + "═" * 60)
    print(Fore.CYAN + "  PHASE 2 — URL Scanner")
    print(Fore.CYAN + "═" * 60)
    print(Fore.YELLOW + "  [Original 4 tests + 4 accuracy tests = 8 total]")

    # ── ORIGINAL TESTS ────────────────────────────────────────

    # TEST 2A — Suspicious URL
    try:
        payload = {"url": "http://paytm-secure-login-verify.xyz/confirm"}
        r = requests.post(f"{BASE_URL}/api/analyze/url", json=payload, timeout=20)
        d = r.json()
        passed = (
            r.status_code == 200 and
            d.get("risk_score", 0) >= 60 and
            "url_details" in d and
            "domain_age_days" in d.get("url_details", {}) and
            "entropy_score" in d.get("url_details", {}) and
            "ssl_valid" in d.get("url_details", {}) and
            "blacklisted" in d.get("url_details", {})
        )
        print_result("phase2", "Test 2A — Suspicious URL (paytm fake)", passed,
                     f"risk_score={d.get('risk_score')} | blacklisted={d.get('url_details',{}).get('blacklisted')} | domain_age={d.get('url_details',{}).get('domain_age_days')}d")
    except Exception as e:
        print_result("phase2", "Test 2A — Suspicious URL (paytm fake)", False, str(e))
    time.sleep(2)

    # TEST 2B — Suspicious TLD
    try:
        payload = {"url": "http://sbi-alert-otp-verify.tk/login"}
        r = requests.post(f"{BASE_URL}/api/analyze/url", json=payload, timeout=45)
        d = r.json()
        passed = (
            r.status_code == 200 and
            d.get("risk_score", 0) >= 50 and
            d.get("url_details", {}).get("suspicious_tlds") == True
        )
        print_result("phase2", "Test 2B — Suspicious TLD URL (.tk)", passed,
                     f"risk_score={d.get('risk_score')} | suspicious_tld={d.get('url_details',{}).get('suspicious_tlds')}")
    except Exception as e:
        print_result("phase2", "Test 2B — Suspicious TLD URL (.tk)", False, str(e))
    time.sleep(2)

    # TEST 2C — Legitimate URL (google.com)
    try:
        payload = {"url": "https://www.google.com"}
        r = requests.post(f"{BASE_URL}/api/analyze/url", json=payload, timeout=20)
        d = r.json()
        passed = (
            r.status_code == 200 and
            d.get("risk_score", 100) <= 30 and
            d.get("url_details", {}).get("ssl_valid") == True
        )
        print_result("phase2", "Test 2C — Legitimate URL (google.com)", passed,
                     f"risk_score={d.get('risk_score')} (should be <= 30) | ssl={d.get('url_details',{}).get('ssl_valid')}")
    except Exception as e:
        print_result("phase2", "Test 2C — Legitimate URL (google.com)", False, str(e))
    time.sleep(2)

    # TEST 2D — Invalid URL
    try:
        payload = {"url": "not-a-valid-url-at-all"}
        r = requests.post(f"{BASE_URL}/api/analyze/url", json=payload, timeout=10)
        passed = r.status_code == 400
        print_result("phase2", "Test 2D — Invalid URL validation", passed,
                     f"status={r.status_code} (should be 400)")
    except Exception as e:
        print_result("phase2", "Test 2D — Invalid URL validation", False, str(e))
    time.sleep(2)

    # ── ACCURACY TESTS ────────────────────────────────────────
    print()
    print(Fore.MAGENTA + "  ── Accuracy Tests (model correctness) ──")

    # TEST 2E — ACCURACY: HDFC fake URL (HIGH risk expected)
    try:
        payload = {"url": "http://hdfc-netbanking-login-verify.xyz/confirm-otp"}
        r = requests.post(f"{BASE_URL}/api/analyze/url", json=payload, timeout=30)
        d = r.json()
        score = d.get("risk_score", 0)
        passed = r.status_code == 200 and score >= 60
        verdict = "🔴 HIGH" if score >= 65 else ("🟡 MEDIUM" if score >= 35 else "🟢 SAFE")
        print_result("phase2", "Test 2E — ACCURACY: HDFC fake banking URL", passed,
                     f"risk_score={score} {verdict} | ssl={d.get('url_details',{}).get('ssl_valid')} | tld={d.get('url_details',{}).get('tld')} (expected >= 60)")
    except Exception as e:
        print_result("phase2", "Test 2E — ACCURACY: HDFC fake banking URL", False, str(e))
    time.sleep(2)

    # TEST 2F — ACCURACY: GitHub (trusted developer platform, should be SAFE)
    try:
        payload = {"url": "https://github.com/features/copilot"}
        r = requests.post(f"{BASE_URL}/api/analyze/url", json=payload, timeout=20)
        d = r.json()
        score = d.get("risk_score", 100)
        passed = r.status_code == 200 and score <= 25
        verdict = "🔴 HIGH" if score >= 65 else ("🟡 MEDIUM" if score >= 35 else "🟢 SAFE")
        print_result("phase2", "Test 2F — ACCURACY: GitHub legitimate URL (SAFE)", passed,
                     f"risk_score={score} {verdict} | ssl={d.get('url_details',{}).get('ssl_valid')} (expected <= 25, should NOT flag GitHub)")
    except Exception as e:
        print_result("phase2", "Test 2F — ACCURACY: GitHub legitimate URL (SAFE)", False, str(e))
    time.sleep(2)

    # TEST 2G — ACCURACY: Amazon India (legitimate ecommerce, should be SAFE)
    try:
        payload = {"url": "https://www.amazon.in/deals/todays-deals"}
        r = requests.post(f"{BASE_URL}/api/analyze/url", json=payload, timeout=20)
        d = r.json()
        score = d.get("risk_score", 100)
        passed = r.status_code == 200 and score <= 30
        verdict = "🔴 HIGH" if score >= 65 else ("🟡 MEDIUM" if score >= 35 else "🟢 SAFE")
        print_result("phase2", "Test 2G — ACCURACY: Amazon India (SAFE)", passed,
                     f"risk_score={score} {verdict} | ssl={d.get('url_details',{}).get('ssl_valid')} (expected <= 30)")
    except Exception as e:
        print_result("phase2", "Test 2G — ACCURACY: Amazon India (SAFE)", False, str(e))
    time.sleep(2)

    # TEST 2H — ACCURACY: Fake Amazon reward URL (HIGH risk expected)
    try:
        payload = {"url": "http://amazon-india-winner-prize-claim.xyz/gift-card"}
        r = requests.post(f"{BASE_URL}/api/analyze/url", json=payload, timeout=30)
        d = r.json()
        score = d.get("risk_score", 0)
        passed = r.status_code == 200 and score >= 55
        verdict = "🔴 HIGH" if score >= 65 else ("🟡 MEDIUM" if score >= 35 else "🟢 SAFE")
        print_result("phase2", "Test 2H — ACCURACY: Fake Amazon prize URL (HIGH risk)", passed,
                     f"risk_score={score} {verdict} | tld={d.get('url_details',{}).get('tld')} (expected >= 55)")
    except Exception as e:
        print_result("phase2", "Test 2H — ACCURACY: Fake Amazon prize URL (HIGH risk)", False, str(e))

    p = sum(1 for s, _ in results["phase2"] if s == "PASS")
    total = len(results["phase2"])
    print()
    print(Fore.CYAN + f"  Phase 2 Result: {p}/{total} passed")
    print(Fore.MAGENTA + f"  Accuracy score: {p}/{total} ({int(p/total*100)}%)")

# ══════════════════════════════════════════════════════════════
# PHASE 3 — QR Scanner (unchanged)
# ══════════════════════════════════════════════════════════════
def run_phase3_tests():
    print()
    print(Fore.CYAN + "═" * 60)
    print(Fore.CYAN + "  PHASE 3 — QR Scanner")
    print(Fore.CYAN + "═" * 60)
    print(Fore.YELLOW + "  QR code used: frame.png (https://qrco.de/bgpcfh)")

    qr_bytes, qr_filename = load_qr_image()
    if qr_bytes is None:
        print_result("phase3", "Test 3A — Real QR image", False, skipped=False,
                     details="frame.png missing from backend folder")
    else:
        try:
            files = {"file": (qr_filename, qr_bytes, "image/png")}
            r = requests.post(f"{BASE_URL}/api/analyze/qr", files=files, timeout=30)
            d = r.json()
            passed = (
                r.status_code == 200 and
                d.get("qr_decode_success") == True and
                d.get("extracted_url") is not None and
                0 <= d.get("risk_score", -1) <= 100 and
                "url_details" in d
            )
            print_result("phase3", "Test 3A — Real QR image (frame.png)", passed,
                         f"extracted_url={d.get('extracted_url')} | risk_score={d.get('risk_score')}")
        except Exception as e:
            print_result("phase3", "Test 3A — Real QR image", False, str(e))

    try:
        fake_content = b"this is not an image file"
        files = {"file": ("fake.txt", fake_content, "text/plain")}
        r = requests.post(f"{BASE_URL}/api/analyze/qr", files=files, timeout=10)
        passed = r.status_code == 400
        print_result("phase3", "Test 3B — Invalid file type", passed,
                     f"status={r.status_code} (should be 400)")
    except Exception as e:
        print_result("phase3", "Test 3B — Invalid file type", False, str(e))

    try:
        r = requests.get(f"{BASE_URL}/", timeout=5)
        d = r.json()
        passed = r.status_code == 200 and "status" in d
        print_result("phase3", "Test 3C — Health check", passed,
                     f"status={r.status_code} | message={d.get('status','')}")
    except Exception as e:
        print_result("phase3", "Test 3C — Health check", False, str(e))

    p = sum(1 for s, _ in results["phase3"] if s == "PASS")
    print()
    print(Fore.CYAN + f"  Phase 3 Result: {p}/3 passed")

# ══════════════════════════════════════════════════════════════
# FINAL REPORT
# ══════════════════════════════════════════════════════════════
def print_final_report():
    p1 = sum(1 for s, _ in results["phase1"] if s == "PASS")
    p2 = sum(1 for s, _ in results["phase2"] if s == "PASS")
    p3 = sum(1 for s, _ in results["phase3"] if s == "PASS")
    total = p1 + p2 + p3
    max_total = len(results["phase1"]) + len(results["phase2"]) + len(results["phase3"])

    def fmt(phase_results):
        lines = []
        for status, name in phase_results:
            icon = "✅ PASS" if status == "PASS" else ("⏭️ SKIP" if status == "SKIP" else "❌ FAIL")
            lines.append(f"    {icon} — {name}")
        return "\n".join(lines)

    if total == max_total:
        overall = "✅ ALL SYSTEMS GO — Backend ready for frontend connection"
        color = Fore.GREEN
    elif total >= int(max_total * 0.8):
        overall = "⚠️  MOSTLY WORKING — Fix failing tests before connecting frontend"
        color = Fore.YELLOW
    else:
        overall = "❌ CRITICAL ISSUES — Backend needs fixes before proceeding"
        color = Fore.RED

    accuracy_pct = int(total / max_total * 100)

    report = f"""
================================================================
🛡️  PHISHSHIELD AI — BACKEND TEST REPORT (ACCURACY EDITION)
================================================================
Phase 1 — Email/SMS Analyzer  : {p1}/8 passed (4 original + 4 accuracy)
Phase 2 — URL Scanner         : {p2}/8 passed (4 original + 4 accuracy)
Phase 3 — QR Scanner          : {p3}/3 passed
Total                         : {total}/{max_total} passed
Model Accuracy                : {accuracy_pct}%
================================================================

PHASE 1 DETAIL:
{fmt(results["phase1"])}

PHASE 2 DETAIL:
{fmt(results["phase2"])}

PHASE 3 DETAIL:
{fmt(results["phase3"])}

OVERALL STATUS: {overall}
================================================================
📋 COPY THIS ENTIRE REPORT AND PASTE IT TO CLAUDE FOR VERIFICATION
================================================================
"""
    print(color + report)

    if accuracy_pct >= 90:
        print(Fore.GREEN + "🎯 Model accuracy is EXCELLENT — safe to connect frontend")
    elif accuracy_pct >= 75:
        print(Fore.YELLOW + "🎯 Model accuracy is GOOD — acceptable for hackathon demo")
    else:
        print(Fore.RED + "🎯 Model accuracy needs improvement — review failing accuracy tests")

# ══════════════════════════════════════════════════════════════
# MAIN
# ══════════════════════════════════════════════════════════════
if __name__ == "__main__":
    print(Fore.CYAN + "╔══════════════════════════════════════════════════════════╗")
    print(Fore.CYAN + "║   🛡️  PhishShield AI — Accuracy Backend Tester          ║")
    print(Fore.CYAN + "╚══════════════════════════════════════════════════════════╝")
    print()
    print(Fore.YELLOW + "  Phase 1: 8 tests (4 original + 4 accuracy)")
    print(Fore.YELLOW + "  Phase 2: 8 tests (4 original + 4 accuracy)")
    print(Fore.YELLOW + "  Phase 3: 3 tests (QR unchanged)")
    print(Fore.YELLOW + "  Total  : 19 tests")
    print()

    server_process = None
    try:
        server_process = start_backend_server()
        time.sleep(1)
        run_phase1_tests()
        run_phase2_tests()
        run_phase3_tests()
        print_final_report()

    except KeyboardInterrupt:
        print(Fore.YELLOW + "\n⚠️  Tests interrupted by user")
    except Exception as e:
        print(Fore.RED + f"\n❌ Unexpected error: {e}")
    finally:
        if server_process:
            stop_backend_server(server_process)