@echo off
color 0A
title CRM Tracker v2.0 - Server Starting...

echo.
echo  ╔════════════════════════════════════════════════════════╗
echo  ║                                                        ║
echo  ║          🚀 CRM TRACKER v2.0 - STARTING 🚀            ║
echo  ║                                                        ║
echo  ╚════════════════════════════════════════════════════════╝
echo.
echo  ⏳ Initializing server...
timeout /t 2 /nobreak >nul

REM Check for Python
python --version >nul 2>&1
if %errorlevel% == 0 (
    echo  ✅ Python found!
    echo.
    echo  🌐 Starting web server on port 8000...
    echo.
    echo  📱 Your CRM will open at: http://localhost:8000
    echo.
    echo  ⚠️  IMPORTANT: Keep this window open while using CRM
    echo  ⚠️  Press Ctrl+C to stop the server
    echo.
    echo  ╔════════════════════════════════════════════════════════╗
    echo  ║  Server is running... Opening browser...               ║
    echo  ╚════════════════════════════════════════════════════════╝
    echo.
    
    REM Wait a moment then open browser
    timeout /t 2 /nobreak >nul
    start http://localhost:8000/START_HERE.html
    
    REM Start server
    python -m http.server 8000
    goto :end
)

REM Python not found
cls
color 0C
echo.
echo  ╔════════════════════════════════════════════════════════╗
echo  ║                                                        ║
echo  ║          ❌ PYTHON NOT FOUND ❌                        ║
echo  ║                                                        ║
echo  ╚════════════════════════════════════════════════════════╝
echo.
echo  Python is required to run the CRM server.
echo.
echo  📥 DOWNLOAD PYTHON:
echo  👉 https://www.python.org/downloads/
echo.
echo  📋 INSTALLATION STEPS:
echo  1. Download Python from the link above
echo  2. Run the installer
echo  3. ✅ CHECK "Add Python to PATH" during installation
echo  4. Complete the installation
echo  5. Run this file again
echo.
echo  💡 TIP: After installing, restart your computer
echo.
pause
goto :end

:end
