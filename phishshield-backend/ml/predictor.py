import re
from pathlib import Path

import joblib


BASE_DIR = Path(__file__).resolve().parents[1]
MODEL_PATH = BASE_DIR / "models" / "phishing_model.pkl"
VECTORIZER_PATH = BASE_DIR / "models" / "vectorizer.pkl"

model = None
vectorizer = None
load_error = None


class ModelNotLoadedError(Exception):
    pass


def _load_artifacts() -> None:
    global model, vectorizer, load_error
    if model is not None and vectorizer is not None:
        return

    if not MODEL_PATH.exists() or not VECTORIZER_PATH.exists():
        load_error = "Model not trained yet"
        raise ModelNotLoadedError("Model not trained yet")

    try:
        model = joblib.load(MODEL_PATH)
        vectorizer = joblib.load(VECTORIZER_PATH)
        load_error = None
    except Exception as exc:
        load_error = "Model not trained yet"
        raise ModelNotLoadedError("Model not trained yet") from exc


def _basic_preprocess(text: str) -> str:
    text = str(text).lower()
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"http\S+|www\.\S+", " ", text)
    text = re.sub(r"[^a-z\s]", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def predict_phishing(text: str) -> dict:
    _load_artifacts()
    processed_text = _basic_preprocess(text)
    features = vectorizer.transform([processed_text])
    probabilities = model.predict_proba(features)[0]
    phishing_probability = float(probabilities[1])
    raw_prediction = int(model.predict(features)[0])

    return {
        "is_phishing": bool(raw_prediction == 1),
        "phishing_probability": phishing_probability,
        "confidence": int(round(max(probabilities) * 100)),
        "raw_score": phishing_probability,
    }


try:
    _load_artifacts()
except ModelNotLoadedError:
    pass
