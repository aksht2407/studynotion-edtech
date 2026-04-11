@echo off
echo Starting StudyNotion Development Servers...
echo.

echo Starting Backend Server...
cd SERVER
start "Backend" cmd /k "npm run dev"

echo.
echo Waiting for backend to start...
timeout /t 5 /nobreak > nul

echo.
echo Starting Frontend Server...
cd ../frontend
start "Frontend" cmd /k "npm start"

echo.
echo Both servers started!
echo.
echo Backend logs: Check "Backend" window
echo Frontend logs: Check "Frontend" window
echo.
echo Backend: http://localhost:4000
echo Frontend: http://localhost:3000
echo.
echo Press any key to exit...
pause > nul
