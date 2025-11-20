@echo off
echo Starting Clinical Study Dashboard...
echo.
echo Installing dependencies...
call npm install
echo.
echo Starting development server...
call npm run dev
echo.
echo If the server started successfully, open your browser to:
echo http://localhost:5173/
echo.
pause
