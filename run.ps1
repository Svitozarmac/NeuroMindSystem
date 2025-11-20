Write-Host "Starting Clinical Study Dashboard..." -ForegroundColor Green
Write-Host ""
Write-Host "Installing dependencies..." -ForegroundColor Yellow
npm install
Write-Host ""
Write-Host "Starting development server..." -ForegroundColor Yellow
npm run dev
Write-Host ""
Write-Host "If the server started successfully, open your browser to:" -ForegroundColor Cyan
Write-Host "http://localhost:5173/" -ForegroundColor Cyan
Write-Host ""
Read-Host "Press Enter to continue"
