URGENCY_KEYWORDS = [
    "urgent",
    "immediately",
    "suspended",
    "expire",
    "freeze",
    "verify now",
    "act now",
    "limited time",
    "within 24 hours",
    "account blocked",
    "final warning",
]

REWARD_KEYWORDS = [
    "won",
    "winner",
    "prize",
    "claim",
    "reward",
    "congratulations",
    "free",
    "selected",
    "lucky draw",
    "cash prize",
    "gift card",
]

THREAT_KEYWORDS = [
    "OTP",
    "password",
    "click here",
    "unauthorized",
    "suspicious activity",
    "verify immediately",
    "confirm identity",
    "login now",
    "bank details",
]

IMPERSONATION_KEYWORDS = [
    "SBI",
    "HDFC",
    "ICICI",
    "Paytm",
    "PhonePe",
    "Amazon",
    "Flipkart",
    "UIDAI",
    "Aadhaar",
    "Income Tax",
    "TRAI",
    "government",
]

CATEGORY_WEIGHTS = {
    "urgency": 8.5,
    "reward": 7.5,
    "threat": 9.0,
    "impersonation": 6.5,
}


def extract_keywords(text: str) -> list[dict]:
    normalized_text = text.lower()
    matches = {}

    keyword_groups = {
        "urgency": URGENCY_KEYWORDS,
        "reward": REWARD_KEYWORDS,
        "threat": THREAT_KEYWORDS,
        "impersonation": IMPERSONATION_KEYWORDS,
    }

    for category, keywords in keyword_groups.items():
        for keyword in keywords:
            if keyword.lower() in normalized_text:
                key = keyword.lower()
                matches[key] = {
                    "word": keyword,
                    "category": category,
                    "risk_contribution": CATEGORY_WEIGHTS[category],
                }

    return sorted(matches.values(), key=lambda item: item["risk_contribution"], reverse=True)
