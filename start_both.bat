@echo off
REM Start both FitTrack servers simultaneously in background windows
REM Backend: Django on http://localhost:8000
REM Frontend: React on http://localhost:3000

start "FitTrack Backend" cmd /k "cd backend && venv\Scripts\activate.bat && python manage.py runserver 8000"
start "FitTrack Frontend" cmd /k "npm start"

echo Both servers are starting in separate command prompt windows...
echo Close the windows to stop the servers.
pause