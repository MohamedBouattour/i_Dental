@echo off
echo ============================================
echo IDental Copilot Environment Setup
echo ============================================

echo.
echo [1/3] Setting up ML Service (Python)...
cd ml-service
python -m venv venv
call venv\Scripts\activate.bat
pip install -r requirements.txt
echo ML Service dependencies installed.
cd ..

echo.
echo [2/3] Checking Node.js Environment...
cd frontend
if not exist "node_modules" (
    echo Installing Frontend dependencies...
    set npm_config_cache=..\.npm-cache
    npm install
) else (
    echo Frontend node_modules found.
)
cd ..

cd backend
if not exist "node_modules" (
    echo Installing Backend dependencies...
    set npm_config_cache=..\.npm-cache
    npm install
) else (
    echo Backend node_modules found.
)
cd ..

echo.
echo [3/3] Creating .env files...
if not exist "backend\.env" (
    echo PORT=3000 > backend\.env
    echo DATABASE_URL=postgres://postgres:postgres@localhost:5432/idental >> backend\.env
    echo Created backend/.env
)

if not exist "ml-service\.env" (
    echo PORT=8000 > ml-service\.env
    echo MODEL_PATH=./models >> ml-service\.env
    echo Created ml-service/.env
)

echo.
echo ============================================
echo Setup Complete!
echo Run 'npm run dev' to start all services.
echo ============================================
pause
