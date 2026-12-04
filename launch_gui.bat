@echo off
cd /d "%~dp0"
if not exist "artifacts\models.pkl" (
    echo Training models and building analytics cache...
    python train_models.py
)
echo Starting offline local GUI server (no internet required)...
python server.py --port 8050 --open
pause
