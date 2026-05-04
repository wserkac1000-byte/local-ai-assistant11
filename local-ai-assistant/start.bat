@echo off
title AI Assistant Launcher
color 0A

echo.
echo  Checking Python...
python --version >nul 2>&1
if errorlevel 1 (
    echo.
    echo  [ERROR] Python not found.
    echo  Install from: https://www.python.org/downloads/
    echo  IMPORTANT: Check "Add Python to PATH" during install!
    echo.
    pause
    exit /b 1
)

echo  Python OK. Starting GUI launcher...
echo.
python launcher.py

if errorlevel 1 (
    echo.
    echo  [ERROR] Launcher failed to start.
    echo  Try running this in a new window:
    echo    python launcher.py
    echo.
    pause
)
