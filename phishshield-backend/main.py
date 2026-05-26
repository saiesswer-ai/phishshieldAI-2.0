import os

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

from routes.qr_scanner import router as qr_scanner_router
from routes.text_analyzer import router as text_analyzer_router
from routes.url_scanner import router as url_scanner_router
from database.mongo_client import connect_to_mongo


app = FastAPI(title="PhishShield AI Backend", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(text_analyzer_router, prefix="/api/analyze/text", tags=["Text Analyzer"])
app.include_router(url_scanner_router, prefix="/api/analyze/url", tags=["URL Scanner"])
app.include_router(qr_scanner_router, prefix="/api/analyze/qr", tags=["QR Scanner"])


@app.on_event("startup")
async def startup_event():
    await connect_to_mongo()


@app.get("/")
async def health_check():
    return {
        "status": "PhishShield AI Backend Running",
        "version": os.getenv("APP_VERSION", "1.0.0"),
    }
