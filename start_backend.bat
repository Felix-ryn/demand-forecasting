@echo off
echo ============================================
echo  Demand Forecasting - Backend (Flask)
echo  Menggunakan Python 3.12
echo ============================================
cd /d "%~dp0backend"

:: Buat virtual environment dengan Python 3.12 jika belum ada
if not exist "venv" (
    echo [1/3] Membuat virtual environment Python 3.12...
    py -3.12 -m venv venv
    if errorlevel 1 (
        echo ERROR: Python 3.12 tidak ditemukan. Install dari https://python.org
        pause
        exit /b 1
    )
)

:: Aktifkan virtual environment
echo [2/3] Mengaktifkan virtual environment...
call venv\Scripts\activate.bat

:: Install dependencies
echo [3/3] Menginstall dependencies...
pip install --upgrade pip -q
pip install -r requirements.txt

echo.
echo ============================================
echo  Server berjalan di http://localhost:5000
echo  Tekan Ctrl+C untuk berhenti
echo ============================================
echo.
python app.py
pause
