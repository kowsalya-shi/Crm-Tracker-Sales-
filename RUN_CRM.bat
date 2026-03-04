@echo off
echo ========================================
echo    CRM Tracker v2.0 - Starting Server
echo ========================================
echo.
echo Starting local web server...
echo.
echo Your CRM will open in your browser at:
echo http://localhost:8000
echo.
echo Press Ctrl+C to stop the server
echo ========================================
echo.

REM Try Python 3 first
python --version >nul 2>&1
if %errorlevel% == 0 (
    echo Using Python 3...
    start http://localhost:8000/START_HERE.html
    python -m http.server 8000
    goto :end
)

REM Try Python 2
python2 --version >nul 2>&1
if %errorlevel% == 0 (
    echo Using Python 2...
    start http://localhost:8000/START_HERE.html
    python2 -m SimpleHTTPServer 8000
    goto :end
)

REM If no Python found
echo ERROR: Python is not installed!
echo.
echo Please install Python from: https://www.python.org/downloads/
echo.
echo After installing Python, run this file again.
echo.
pause
goto :end

:end
