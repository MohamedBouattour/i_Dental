from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
from typing import List
import random

router = APIRouter()

class Landmark(BaseModel):
    type: str
    x: float  # Normalized 0-1
    y: float  # Normalized 0-1
    confidence: float

class LandmarksResult(BaseModel):
    landmarks: List[Landmark]
    processingTimeMs: int

# Landmark types for dental imaging
LANDMARK_TYPES = [
    "upper_midline",
    "lower_midline",
    "upper_incisal_edge",
    "lower_incisal_edge",
    "right_canine_tip",
    "left_canine_tip",
    "right_molar_cusp",
    "left_molar_cusp",
    "gumline_upper",
    "gumline_lower",
]

@router.post("/landmarks", response_model=LandmarksResult)
async def detect_landmarks(file: UploadFile = File(...)):
    """
    Detect dental landmarks in an intraoral photo.
    Returns normalized coordinates for key anatomical points.
    """
    try:
        # In production: run actual landmark detection model
        # For MVP: return mock landmarks
        
        landmarks = []
        for landmark_type in LANDMARK_TYPES:
            # Generate plausible positions based on landmark type
            if "upper" in landmark_type:
                y_base = 0.3
            elif "lower" in landmark_type:
                y_base = 0.7
            else:
                y_base = 0.5
            
            if "right" in landmark_type:
                x_base = 0.7
            elif "left" in landmark_type:
                x_base = 0.3
            else:
                x_base = 0.5
            
            landmarks.append(Landmark(
                type=landmark_type,
                x=x_base + (random.random() - 0.5) * 0.1,
                y=y_base + (random.random() - 0.5) * 0.1,
                confidence=0.75 + random.random() * 0.2
            ))
        
        return LandmarksResult(
            landmarks=landmarks,
            processingTimeMs=int(50 + random.random() * 50)
        )
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error processing image: {str(e)}")

@router.post("/landmarks/batch")
async def detect_landmarks_batch(files: List[UploadFile] = File(...)):
    """
    Detect landmarks in multiple photos at once.
    """
    results = []
    for file in files:
        result = await detect_landmarks(file)
        results.append({
            "filename": file.filename,
            "landmarks": result.landmarks,
            "processingTimeMs": result.processingTimeMs
        })
    
    return {"results": results, "totalFiles": len(files)}
