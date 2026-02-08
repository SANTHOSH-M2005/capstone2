@echo off
echo Starting Jewelry Search System...

echo Starting Backend...
start cmd /k "cd backend && python -m venv venv && venv\Scripts\activate && pip install -r requirements.txt && python app.py"

echo Starting Frontend...
start cmd /k "cd frontend && npm run dev"

echo System started! Access Frontend at http://localhost:3000
