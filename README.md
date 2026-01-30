# 🦷 IDental Copilot

**AI-Powered Dental Assistant for Occlusion Analysis**

> IDental Copilot transforms fragmented dental occlusion data into organized, measured, and visualized case files that help dentists make faster, better-documented clinical decisions.

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        IDental Copilot                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐   ┌──────────────┐   ┌──────────────────────┐│
│  │   Frontend   │   │   Backend    │   │     ML Service       ││
│  │   Angular    │◄─►│   NestJS     │◄─►│   Python FastAPI     ││
│  │   Port 4200  │   │   Port 3000  │   │   Port 8000          ││
│  └──────────────┘   └──────────────┘   └──────────────────────┘│
│                             │                    │              │
│                             ▼                    ▼              │
│                      ┌──────────┐         ┌──────────┐         │
│                      │ PostgreSQL│         │  Models  │         │
│                      │ Database │         │ Storage  │         │
│                      └──────────┘         └──────────┘         │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## 📁 Project Structure

```
IDental/
├── frontend/          # Angular 17+ application
├── backend/           # NestJS REST API
├── ml-service/        # Python FastAPI for ML models
├── shared/            # Shared types and utilities
└── docs/              # Documentation
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.10+
- PostgreSQL 14+

### Development

```bash
# Install all dependencies
npm run install:all

# Start all services
npm run dev

# Or start individually:
npm run dev:frontend    # Angular on :4200
npm run dev:backend     # NestJS on :3000
npm run dev:ml          # FastAPI on :8000
```

## 📋 MVP Features

### Phase 1: Smart Capture
- [ ] AR-guided photo capture UI
- [ ] Image quality assessment
- [ ] Photo upload and storage

### Phase 2: Measurement Engine
- [ ] Landmark detection model
- [ ] Automated measurements (overjet, overbite, midline)
- [ ] Visual annotations

### Phase 3: Case Management
- [ ] Patient case creation
- [ ] Symptom checklist
- [ ] Report generation

## 🔧 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Angular 17, TailwindCSS, RxJS |
| Backend | NestJS, TypeORM, PostgreSQL |
| ML Service | Python, FastAPI, TensorFlow/PyTorch |
| Infrastructure | Docker, nginx |

## 📄 License

Proprietary - All rights reserved

## ⚠️ Disclaimer

IDental Copilot is a clinical assistant tool that provides measurements and observations only. All clinical decisions must be made by qualified dental professionals. This software is not intended to diagnose, treat, or replace professional medical judgment.
