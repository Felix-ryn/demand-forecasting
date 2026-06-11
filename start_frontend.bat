@echo off
echo ============================================
echo  Demand Forecasting - Frontend (React/Vite)
echo ============================================
cd /d "%~dp0frontend"
echo Menginstall dependencies Node.js...
npm install
echo.
echo Menjalankan dashboard di http://localhost:3000
npm run dev
pause
