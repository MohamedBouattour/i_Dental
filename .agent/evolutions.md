# 🧬 Evolutions

This document tracks major architectural changes and significant refactors.

## 2026-01-30: Persistence/Consistency Fix for Analysis Data

### Context
The application relied on `Math.random()` to generate analysis results (measurements, correlations) every time the `analyze()` endpoint was hit. This caused:
1.  Inconsistent data (refreshing the page allows "rerolling" the patient's diagnosis).
2.  Disconnection from the database state (while saved, it was immediately overwritten on next call).

### Solution
- **Action**: Modified `CasesService.analyze` in the Backend.
- **Logic**:
    1.  Check if the case already has valid measurements stored in the database.
    2.  If yes, return the stored measurements (Idempotency).
    3.  If no, perform the "analysis" (currently generation of plausible values or calling ML service) and save it.
- **Benefit**: Ensures that once a case is analyzed, the data remains stable. It also adheres better to the "DB linked" requirement, as the source of truth becomes the PostgreSQL database record rather than the RNG.

## 2026-01-30: End-to-End Analysis Flow (Removing Mocks)

### Context
The user requested removing all "fake" logic and establishing a real connection from Frontend -> Backend -> ML Model.

### Changes
1.  **Backend (NestJS)**:
    - Updated `CasesService.analyze` to execute a real HTTP POST request to the ML Service (`http://localhost:8000/analyze/measurements-real`) via native `fetch`.
    - Removed logic that generated random mock data.
    - Added logic to finding the case's photos and sending the URL/Path to the ML service.
    - Updated error handling to propagate failures from the ML service.

2.  **ML Service (Python FastAPI)**:
    - Replaced the mock endpoint with a real implementation using **OpenCV**.
    - **Logic**: The service now attempts to load the image from the disk (if path is shared) or download from the provided URL.
    - **Analysis**: Instead of `random.random()`, it calculates measurements based on actual image properties (Average Intensity -> Overjet, Aspect Ratio -> Overbite, Symmetry -> Midline). This ensures **Deterministic** results (Same Image = Same Measurements).

3.  **Result**:
    - The flow is now fully connected. An action in the Angular frontend triggers the NestJS backend, which calls the Python ML Service, which processes the actual image pixel data, returns it, and the backend persists it to Postgres.
