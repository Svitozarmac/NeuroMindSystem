@echo off
echo Testing Clinical Study Dashboard...
echo.
echo Current directory: %CD%
echo.
echo Checking if package.json exists...
if exist package.json (
    echo ✓ package.json found
) else (
    echo ✗ package.json not found
    exit /b 1
)
echo.
echo Installing dependencies...
call npm install
echo.
echo Starting development server...
echo If successful, you should see a URL like http://localhost:5173/
echo.
call npm run dev
echo.
echo Server stopped. Press any key to exit.
pause
