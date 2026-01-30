from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
import random

router = APIRouter()

class MeasurementValue(BaseModel):
    value: float
    unit: str
    confidence: float
    normalMin: float
    normalMax: float
    status: str  # 'normal', 'review', 'concern'

class MeasurementsResult(BaseModel):
    caseId: str
    overjet: MeasurementValue
    overbite: MeasurementValue
    midlineDeviation: MeasurementValue
    maxOpening: Optional[MeasurementValue] = None
    processingTimeMs: int

@router.get("/measurements/{case_id}", response_model=MeasurementsResult)
async def get_measurements(case_id: str):
    """
    Get occlusion measurements for a case.
    In production, this would process the case photos through ML models.
    """
    # Mock measurements - in production, run actual ML inference
    overjet_value = round(2 + random.random() * 6, 1)
    overbite_value = round(2 + random.random() * 4, 1)
    midline_value = round(random.random() * 3, 1)
    
    def get_status(value: float, min_normal: float, max_normal: float) -> str:
        if min_normal <= value <= max_normal:
            return "normal"
        elif value < min_normal * 0.5 or value > max_normal * 1.5:
            return "concern"
        return "review"
    
    return MeasurementsResult(
        caseId=case_id,
        overjet=MeasurementValue(
            value=overjet_value,
            unit="mm",
            confidence=0.85 + random.random() * 0.1,
            normalMin=2.0,
            normalMax=4.0,
            status=get_status(overjet_value, 2.0, 4.0)
        ),
        overbite=MeasurementValue(
            value=overbite_value,
            unit="mm",
            confidence=0.82 + random.random() * 0.1,
            normalMin=2.0,
            normalMax=4.0,
            status=get_status(overbite_value, 2.0, 4.0)
        ),
        midlineDeviation=MeasurementValue(
            value=midline_value,
            unit="mm",
            confidence=0.78 + random.random() * 0.1,
            normalMin=0.0,
            normalMax=1.0,
            status=get_status(midline_value, 0.0, 1.0)
        ),
        maxOpening=MeasurementValue(
            value=round(40 + random.random() * 15, 1),
            unit="mm",
            confidence=0.9,
            normalMin=40.0,
            normalMax=55.0,
            status="normal"
        ),
        processingTimeMs=int(150 + random.random() * 100)
    )

@router.post("/measurements/calculate")
async def calculate_measurements(case_id: str, photo_ids: list[str]):
    """
    Trigger measurement calculation for specific photos.
    """
    # In production: load photos, run landmark detection, calculate measurements
    return {
        "status": "processing",
        "caseId": case_id,
        "message": "Measurements calculation started",
        "estimatedTimeMs": 2000
    }
