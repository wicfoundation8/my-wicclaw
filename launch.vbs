Dim WshShell
Set WshShell = CreateObject("WScript.Shell")

' 1. Start Python WebSocket bridge silently in WSL background (no window)
WshShell.Run "wsl -e bash -c ""source /home/wicfo/wicchain-venv/bin/activate 2>/dev/null; nohup python3 /mnt/c/Users/wicfo/Documents/WicClawAI/09-autonomous-ops/avatar_server.py >> /tmp/wicclaw-bridge.log 2>&1 &""", 0, False

' 2. Brief pause so bridge is ready before Electron connects
WScript.Sleep 2000

' 3. Launch Electron avatar against pre-built bundle (hidden console, avatar window appears)
WshShell.Run "cmd /c ""cd /d C:\Users\wicfo\Documents\WicClawAI\my-wicclaw && node_modules\.bin\electron.cmd out/main/index.js""", 0, False

Set WshShell = Nothing
