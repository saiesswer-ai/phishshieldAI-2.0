import random
from datetime import datetime
from typing import Literal

from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from database.mongo_client import save_scan
from ml.predictor import ModelNotLoadedError, predict_phishing
from utils.explanation_engine import generate_explanations
from utils.keyword_extractor import extract_keywords
from utils.risk_calculator import calculate_final_score


router = APIRouter()


class TextAnalyzeRequest(BaseModel):
    content: str
    type: Literal["email", "sms"]


@router.post("")
async def analyze_text(payload: TextAnalyzeRequest):
    try:
        content = payload.content.strip()
        if not content:
            raise HTTPException(status_code=400, detail="Content cannot be empty")

        prediction = predict_phishing(content)
        keyword_matches = extract_keywords(content)

        urgency_count = sum(1 for item in keyword_matches if item["category"] == "urgency")
        reward_count = sum(1 for item in keyword_matches if item["category"] == "reward")
        threat_count = sum(1 for item in keyword_matches if item["category"] == "threat")

        risk = calculate_final_score(
            ml_probability=prediction["phishing_probability"],
            keyword_count=len(keyword_matches),
            urgency_count=urgency_count,
            reward_count=reward_count,
            threat_count=threat_count,
        )

        explanations = generate_explanations(
            text=content,
            keywords=keyword_matches,
            risk_score=risk["risk_score"],
            input_type=payload.type,
            confidence=prediction["confidence"],
        )

        scan_id = f"PS-{random.randint(100000, 999999)}"
        timestamp = datetime.utcnow().replace(microsecond=0)

        result = {
            "scan_id": scan_id,
            "type": payload.type,
            "risk_score": risk["risk_score"],
            "threat_type": risk["threat_type"],
            "confidence": prediction["confidence"],
            "keywords": [item["word"] for item in keyword_matches],
            "explanations": explanations,
            "recommended_action": risk["recommended_action"],
            "timestamp": timestamp.isoformat(),
        }

        document = {
            **result,
            "input": content,
            "keywords": result["keywords"],
            "timestamp": timestamp,
        }

        await save_scan(document)

        return result

    except ModelNotLoadedError as exc:
        return JSONResponse(status_code=503, content={"error": str(exc)})
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Unexpected error: {exc}") from exc
