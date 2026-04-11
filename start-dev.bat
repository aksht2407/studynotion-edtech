@echo off
echo Starting StudyNotion Development Servers...
echo.

echo Starting Backend Server...
cd SERVER
start "Backend Server" cmd /k "npm run dev"

echo.
echo Starting Frontend Server...
cd ../frontend
start "Frontend Server" cmd /k "npm start"

echo.
echo Both servers are starting in separate windows...
echo Backend: http://localhost:4000
echo Frontend: http://localhost:3000
echo.
echo Check the "Backend Server" window for console logs
pause
