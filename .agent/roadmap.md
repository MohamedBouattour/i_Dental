# IDental Copilot Roadmap

## 🎯 Vision

To build the ultimate AI-powered assistant for dental occlusion analysis, bridging the gap between raw imaging data and actionable clinical insights.

## 🗺️ Phases

### Phase 1: Foundation (Current)
- [x] Monorepo setup (Angular, NestJS, FastAPI).
- [x] Basic case management (CRUD).
- [ ] Reliable Image Upload with validation.
- [ ] Database integration for meaningful persistence.

### Phase 2: Core Analysis Engine
- [ ] **Smart Capture**: AR-guided photo taking in Frontend.
- [ ] **ML Integration**: Connect the backend to the ML service for real inference.
- [ ] **Landmark Detection**: Replace random mocks with actual model outputs (even if simple OpenCV based initially).
- [ ] **Measurement Logic**: Calculate Overjet/Overbite based on detected landmarks.

### Phase 3: Clinical Intelligence
- [ ] **Automated Reporting**: Generate PDF reports for patients.
- [ ] **Symptom Correlation**: Link measurements to symptoms (Bruxism, TMJ).
- [ ] **Historical Tracking**: View patient progress over time.

### Phase 4: Pro Features
- [ ] Cloud Sync & Multiple Devices.
- [ ] 3D Model Integration (STL/PLY support).
- [ ] Practice Management Software (PMS) Integration.

## 🛠️ Technical Debt & Cleanup
- [ ] **Mock Data Fix**: Ensure analysis provides consistent results backed by DB storage, replacing ephemeral random generation.
- [ ] **Type Safety**: Share DTOs between Frontend, Backend, and ML Service better.
- [ ] **Testing**: Add E2E tests for the critical "Upload -> Analyze" flow.
