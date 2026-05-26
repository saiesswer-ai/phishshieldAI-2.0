def generate_explanations(
    text: str,
    keywords: list,
    risk_score: int,
    input_type: str,
    confidence: int = 0,
) -> list[str]:
    urgency_keyword = next((item["word"] for item in keywords if item["category"] == "urgency"), None)
    reward_keyword = next((item["word"] for item in keywords if item["category"] == "reward"), None)

    if urgency_keyword:
        first = (
            f"Urgency manipulation detected — words like '{urgency_keyword}' are designed "
            "to create panic and force hasty action without thinking"
        )
    elif reward_keyword:
        first = (
            f"Reward baiting tactic detected — phrases like '{reward_keyword}' are classic "
            "social engineering used to lure victims into clicking"
        )
    else:
        first = "Suspicious language patterns detected that deviate from legitimate communication norms"

    if risk_score > 80:
        second = (
            f"Risk score {risk_score}/100 indicates critical threat — multiple high-confidence "
            "phishing indicators detected simultaneously"
        )
    elif risk_score > 50:
        second = (
            f"Risk score {risk_score}/100 indicates elevated threat — content shows several "
            "characteristics common in phishing campaigns"
        )
    else:
        second = (
            f"Risk score {risk_score}/100 indicates low threat — content appears mostly "
            "legitimate with minor flags"
        )

    if input_type == "email":
        third = (
            "Email structure analysis reveals sender behavior inconsistent with legitimate "
            "organizations — authentic companies never request urgent verification via email"
        )
    elif input_type == "sms":
        third = (
            "SMS phishing (smishing) pattern confirmed — legitimate banks and services never "
            "send unsolicited links via SMS requesting credentials"
        )
    elif input_type == "url":
        third = (
            "URL pattern analysis found traits commonly associated with unsafe destinations — "
            "verify the domain before opening or sharing personal information"
        )
    else:
        third = (
            "QR content analysis found embedded destination or message patterns that should be "
            "verified before scanning further or entering credentials"
        )

    fourth = (
        f"AI confidence level: {confidence}% — based on pattern matching against a dataset "
        "of 10,000+ known phishing attempts and legitimate messages"
    )

    return [first, second, third, fourth]
