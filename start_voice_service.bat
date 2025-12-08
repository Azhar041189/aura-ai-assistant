@echo off
echo ============================================================
echo F5-TTS Voice Service Startup
echo ============================================================
echo.

cd /d "%~dp0voice_backend"

if not exist "venv\Scripts\activate.bat" (
    echo Error: Virtual environment not found!
    echo Please run setup.py first:
    echo   cd voice_backend
    echo   python setup.py
    echo.
    pause
    exit /b 1
)

echo Activating virtual environment...
call venv\Scripts\activate.bat

echo.
echo Starting F5-TTS voice service...
echo Service will be available at http://localhost:5001
echo.
echo Press Ctrl+C to stop the service
echo.

python voice_service.py

pause
