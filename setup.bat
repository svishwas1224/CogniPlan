@echo off
echo Running Setup for CogniPlan Local...

echo Installing Python Backend requirements...
pip install fastapi uvicorn sqlalchemy pydantic

echo Installing Frontend requirements...
cd frontend
call npm install
call npm install tailwindcss postcss autoprefixer lucide-react recharts
call npx tailwindcss init -p

echo Setup Complete! Run "python run.py" to start both servers.
pause
