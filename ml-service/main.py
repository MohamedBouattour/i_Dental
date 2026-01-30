from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import uvicorn
from routers import quality, measurements, landmarks

app = FastAPI(
    title="IDental Copilot ML Service",
    description="AI Analysis Engine for Occlusion & Dental Imaging",
    version="0.1.0"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(quality.router, prefix="/analyze", tags=["Quality Analysis"])
app.include_router(measurements.router, prefix="/analyze", tags=["Measurements"])
app.include_router(landmarks.router, prefix="/analyze", tags=["Landmarks"])

@app.get("/")
async def root():
    return {
        "service": "IDental ML Engine",
        "status": "active",
        "version": "0.1.0",
        "endpoints": [
            "/analyze/quality - Photo quality assessment",
            "/analyze/measurements - Occlusion measurements",
            "/analyze/landmarks - Landmark detection",
        ]
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy", "models_loaded": True}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
