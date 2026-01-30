from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
from typing import List
import numpy as np
from PIL import Image
import io

router = APIRouter()

class QualityResult(BaseModel):
    passed: bool
    score: int
    sharpness: int
    brightness: int
    issues: List[str]
    suggestions: List[str]

@router.post("/quality", response_model=QualityResult)
async def check_photo_quality(file: UploadFile = File(...)):
    """
    Analyze photo quality for dental imaging.
    Checks sharpness, brightness, and overall suitability.
    """
    try:
        # Read image
        contents = await file.read()
        image = Image.open(io.BytesIO(contents))
        img_array = np.array(image)
        
        # Calculate quality metrics
        sharpness = calculate_sharpness(img_array)
        brightness = calculate_brightness(img_array)
        
        issues = []
        suggestions = []
        
        # Check sharpness (Laplacian variance)
        if sharpness < 100:
            issues.append("Image is blurry")
            suggestions.append("Hold camera steady and ensure focus is on teeth")
        
        # Check brightness
        if brightness < 80:
            issues.append("Image is too dark")
            suggestions.append("Increase lighting or use flash")
        elif brightness > 200:
            issues.append("Image is too bright")
            suggestions.append("Reduce direct lighting or flash intensity")
        
        # Calculate overall score
        score = min(100, int((sharpness / 2) + (50 if 80 <= brightness <= 200 else 20)))
        passed = len(issues) == 0 and score >= 70
        
        return QualityResult(
            passed=passed,
            score=score,
            sharpness=min(100, int(sharpness / 2)),
            brightness=int(brightness / 2.55),
            issues=issues,
            suggestions=suggestions
        )
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error processing image: {str(e)}")

def calculate_sharpness(img_array: np.ndarray) -> float:
    """Calculate image sharpness using Laplacian variance."""
    if len(img_array.shape) == 3:
        gray = np.mean(img_array, axis=2)
    else:
        gray = img_array
    
    # Laplacian kernel
    laplacian = np.array([[0, 1, 0], [1, -4, 1], [0, 1, 0]])
    
    # Simple convolution for edge detection
    from scipy import ndimage
    try:
        edges = ndimage.convolve(gray.astype(float), laplacian)
        return np.var(edges)
    except:
        # Fallback: simple gradient-based sharpness
        gx = np.diff(gray, axis=1)
        gy = np.diff(gray, axis=0)
        return np.mean(np.abs(gx)) + np.mean(np.abs(gy)) * 10

def calculate_brightness(img_array: np.ndarray) -> float:
    """Calculate average brightness."""
    return np.mean(img_array)
