@echo off
REM MY WICCLAW — Launch Script
REM Starts the Python WebSocket bridge then the Electron avatar

echo [MY WICCLAW] Starting avatar bridge...
start "MY WICCLAW Bridge" cmd /k "wsl -e bash -c \"cd /mnt/c/Users/wicfo/Documents/WicClawAI && source /home/wicfo/wicchain-venv/bin/activate 2>/dev/null; python3 09-autonomous-ops/avatar_server.py\""

timeout /t 2 /nobreak >nul

echo [MY WICCLAW] Starting 3D avatar...
cd /d "%~dp0"
npm run dev
