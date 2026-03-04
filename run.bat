@echo off
echo ========================================
echo    CRM Tracker - Starting Server
echo ========================================
echo.
echo Server will start on: http://localhost:8000
echo Login page: http://localhost:8000/login.html
echo.
echo Demo Credentials:
echo   Admin: admin@crm.com / admin123
echo   Manager: manager@crm.com / manager123
echo   Sales: sales@crm.com / sales123
echo.
echo Press Ctrl+C to stop the server
echo ========================================
echo.

REM Open browser after 3 seconds
start "" cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:8000/START_HERE.html"

REM Start Python HTTP Server
python -m http.server 8000

pause
