def calculate_final_score(
    ml_probability: float,
    keyword_count: int,
    urgency_count: int,
    reward_count: int,
    threat_count: int = 0,
) -> dict:
    base_score = ml_probability * 60
    keyword_score = min(keyword_count * 4, 25)
    urgency_bonus = min(urgency_count * 3, 15)
    final_score = min(int(base_score + keyword_score + urgency_bonus), 100)

    if urgency_count > reward_count and urgency_count >= threat_count:
        threat_type = "Urgency Scam"
    elif reward_count > urgency_count and reward_count >= threat_count:
        threat_type = "Reward Fraud"
    elif threat_count > 0:
        threat_type = "Credential Harvesting"
    else:
        threat_type = "Suspicious Content"

    if final_score > 65:
        recommended_action = "Do NOT click any links. Block sender immediately."
    elif final_score >= 35:
        recommended_action = "Exercise caution. Verify sender before responding."
    else:
        recommended_action = "Content appears safe. Stay vigilant."

    return {
        "risk_score": final_score,
        "threat_type": threat_type,
        "recommended_action": recommended_action,
    }
