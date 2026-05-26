import os
from datetime import datetime

from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
DATABASE_NAME = "phishshield_db"

client = None
db = None
scans_collection = None
analytics_collection = None


def _configure_client():
    global client, db, scans_collection, analytics_collection
    client = AsyncIOMotorClient(MONGO_URI, serverSelectionTimeoutMS=5000)
    db = client[DATABASE_NAME]
    scans_collection = db["scans_collection"]
    analytics_collection = db["analytics_collection"]


try:
    _configure_client()
except Exception as exc:
    print(f"MongoDB connection setup failed: {exc}")


async def connect_to_mongo():
    try:
        if client is None:
            _configure_client()
        await client.admin.command("ping")
        print("MongoDB Connected")
        return True
    except Exception as exc:
        print(f"MongoDB connection error: {exc}")
        return False


async def get_database():
    try:
        if client is None:
            return None
        await client.admin.command("ping")
        return db
    except Exception as exc:
        print(f"MongoDB connection error: {exc}")
        return None


async def save_scan(document: dict) -> bool:
    try:
        if scans_collection is None:
            return False
        await scans_collection.insert_one(document)
        return True
    except Exception as exc:
        print(f"MongoDB scan save failed: {exc}")
        return False


SCAN_SCHEMA_EXAMPLE = {
    "scan_id": "PS-XXXXXX",
    "type": "email | url | qr",
    "input": "original text or url",
    "risk_score": 0,
    "threat_type": "string",
    "confidence": 0,
    "keywords": [],
    "explanations": [],
    "recommended_action": "string",
    "timestamp": datetime.utcnow(),
}
