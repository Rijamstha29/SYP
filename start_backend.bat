@echo off
REM Start Django Backend Server
REM This script starts the backend on http://localhost:5000

cd backend
call venv\Scripts\activate.bat
python manage.py runserver 5000

REM Server will be available at:
REM http://localhost:5000
REM Admin panel: http://localhost:5000/admin/
