import argparse
import re
from pathlib import Path

import joblib
import nltk
import pandas as pd
from nltk.corpus import stopwords
from nltk.stem import PorterStemmer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.feature_extraction.text import TfidfVectorizer


BASE_DIR = Path(__file__).resolve().parents[1]
MODELS_DIR = BASE_DIR / "models"
MODEL_PATH = MODELS_DIR / "phishing_model.pkl"
VECTORIZER_PATH = MODELS_DIR / "vectorizer.pkl"
LABEL_ENCODER_PATH = MODELS_DIR / "label_encoder.pkl"

stemmer = PorterStemmer()
STOP_WORDS = set()


def ensure_nltk_stopwords() -> None:
    global STOP_WORDS
    try:
        STOP_WORDS = set(stopwords.words("english"))
    except LookupError:
        nltk.download("stopwords")
        STOP_WORDS = set(stopwords.words("english"))


def preprocess_text(text: str) -> str:
    if pd.isna(text):
        return ""

    text = str(text).lower()
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"http\S+|www\.\S+", " ", text)
    text = re.sub(r"[^a-z\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()

    tokens = [
        stemmer.stem(word)
        for word in text.split()
        if word not in STOP_WORDS and len(word) > 1
    ]
    return " ".join(tokens)


def normalize_labels(labels: pd.Series) -> pd.Series:
    label_text = labels.astype(str).str.lower().str.strip()
    mapped = label_text.map({"spam": 1, "ham": 0, "1": 1, "0": 0})

    if mapped.isna().any():
        encoder = LabelEncoder()
        encoded = encoder.fit_transform(label_text)
        joblib.dump(encoder, LABEL_ENCODER_PATH)
        return pd.Series(encoded, index=labels.index)

    return mapped.astype(int)


def train(data_path: Path) -> None:
    ensure_nltk_stopwords()
    MODELS_DIR.mkdir(parents=True, exist_ok=True)

    df = pd.read_csv(data_path)
    if "label" not in df.columns or "text" not in df.columns:
        raise ValueError("CSV must contain 'label' and 'text' columns")

    print(f"Dataset shape: {df.shape}")
    print("Class distribution:")
    print(df["label"].value_counts())

    df = df.dropna(subset=["text", "label"]).copy()
    df["label_normalized"] = normalize_labels(df["label"])
    df["clean_text"] = df["text"].apply(preprocess_text)

    x_train, x_test, y_train, y_test = train_test_split(
        df["clean_text"],
        df["label_normalized"],
        test_size=0.2,
        random_state=42,
        stratify=df["label_normalized"],
    )

    vectorizer = TfidfVectorizer(
        max_features=10000,
        ngram_range=(1, 2),
        min_df=2,
        max_df=0.95,
        sublinear_tf=True,
    )
    x_train_tfidf = vectorizer.fit_transform(x_train)
    x_test_tfidf = vectorizer.transform(x_test)

    model = LogisticRegression(
        C=1.0,
        max_iter=1000,
        class_weight="balanced",
        solver="lbfgs",
    )
    model.fit(x_train_tfidf, y_train)

    y_pred = model.predict(x_test_tfidf)
    print("\nClassification report:")
    print(classification_report(y_test, y_pred))
    print(f"Accuracy: {accuracy_score(y_test, y_pred):.4f}")
    print(f"Precision: {precision_score(y_test, y_pred):.4f}")
    print(f"Recall: {recall_score(y_test, y_pred):.4f}")
    print(f"F1 score: {f1_score(y_test, y_pred):.4f}")
    print("Confusion matrix:")
    print(confusion_matrix(y_test, y_pred))

    joblib.dump(model, MODEL_PATH)
    joblib.dump(vectorizer, VECTORIZER_PATH)
    print("Model saved successfully")

    examples = [
        "URGENT your bank account suspended verify now",
        "Meeting scheduled for tomorrow at 3pm",
        "Congratulations you won Rs 2 lakh claim now",
    ]
    print("\nValidation examples:")
    for example in examples:
        clean = preprocess_text(example)
        features = vectorizer.transform([clean])
        prediction = model.predict(features)[0]
        probability = model.predict_proba(features)[0][1]
        print(f"Text: {example}")
        print(f"Prediction: {'spam' if prediction == 1 else 'ham'}, Confidence: {probability * 100:.2f}%")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train PhishShield AI phishing classifier")
    parser.add_argument("--data", default="emails.csv", help="Path to emails.csv dataset")
    args = parser.parse_args()
    train(Path(args.data))
