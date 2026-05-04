#!/bin/bash
echo "============================================"
echo "  AI Assistant - Local PC Edition"
echo "============================================"
echo ""

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "[ERROR] Python 3 not found. Please install Python 3.10+"
    exit 1
fi

echo "[*] Installing/checking dependencies..."
pip3 install -r requirements.txt --quiet

echo "[*] Checking Ollama..."
if ! curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
    echo "[!] Starting Ollama..."
    ollama serve &
    sleep 3
fi

echo "[*] Pulling gemma3 if needed..."
ollama pull gemma3

echo ""
echo "[*] Starting AI Assistant at http://127.0.0.1:5000"
python3 app.py
