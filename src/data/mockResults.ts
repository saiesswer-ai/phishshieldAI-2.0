export const emailResult = {
  riskScore: 87,
  threatType: "Urgency Scam / Credential Harvesting",
  confidence: 94,
  attackLabel: "HIGH RISK",
  suspiciousKeywords: ["urgent", "verify immediately", "account suspended", 
                       "click here", "OTP", "claim reward"],
  explanations: [
    "Message contains urgency manipulation — 'account suspended' forces panic",
    "Suspicious sender pattern — domain not matching claimed organization",
    "Contains phishing link structure with redirect chain",
    "Grammar anomalies consistent with automated scam generation"
  ],
  recommendedAction: "Do NOT click any links. Block sender. Report to cyber cell."
}

export const urlResult = {
  riskScore: 85,
  domain: "paytm-secure-login-verify.xyz",
  domainAge: "4 days",
  ssl: "Not verified",
  blacklists: ["PhishTank", "OpenPhish", "Google SafeBrowsing"],
  entropy: "7.8/10",
  redirects: 2,
  threatType: "Fake Payment Gateway"
}

export const qrResult = {
  riskScore: 91,
  extractedURL: "paytm-secure-login-verify.xyz/confirm-payment",
  threatType: "UPI Payment Scam",
  indicators: [
    "Fake domain impersonating Paytm",
    "URL contains login + verify — classic phishing pattern",
    "Domain registered 3 days ago",
    "Not SSL verified"
  ],
  action: "DO NOT scan in any UPI app. Report to cybercrime.gov.in immediately."
}
