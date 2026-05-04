# AI Assistant — Local PC Edition

A fully local AI assistant powered by **Gemma3** via **Ollama**. Runs at `http://127.0.0.1:5000`.

---

## Quick Start (Windows) — One Click

Double-click **`start.bat`**

It automatically:
- Installs Python (if missing)
- Downloads and installs **Ollama** (if missing)
- Downloads **Gemma3** model (~3-5 GB, one-time only)
- Starts the server and opens your browser

**First run may take 5–10 minutes** due to model download. After that, startup is instant.

---

## Quick Start (Linux / Mac)

```bash
chmod +x start_linux.sh
./start_linux.sh
```

---

## What Gets Installed Automatically

| Component | What it is | Size |
|-----------|-----------|------|
| **Python 3.12** | Runs the Flask server | ~90 MB |
| **Flask + deps** | Python web framework | ~5 MB |
| **Ollama** | Local AI runtime | ~90 MB |
| **Gemma3** | Google's free AI model | ~3–5 GB |

All free. No API keys. No subscriptions. Runs 100% offline after setup.

---

## Features

| Feature | Description |
|--------|-------------|
| **Chat** | Streaming chat with Gemma3 AI |
| **Voice input** | Click mic button and speak |
| **Camera** | Capture from webcam → ask AI about it |
| **Images** | Upload or paste (Ctrl+V) images |
| **File Explorer** | Browse, read, and edit any file on your PC |
| **Terminal** | Run commands, see live output |
| **Log Analysis** | Send terminal output to AI to fix bugs |

---

## Tips

- **Paste images** directly into the chat (Ctrl+V)
- **File → Chat**: open any file in Files tab, click the chat icon to analyze it
- **Analyze logs**: run a command in Terminal, click "Analyze" to have AI explain errors
- Use **↑/↓** in terminal to cycle command history

---

## Changing the AI Model

Edit `app.py`:
```python
MODEL_NAME = "gemma3"
```

Other free Ollama models:
```
ollama pull llama3.2
ollama pull mistral
ollama pull phi4
ollama pull deepseek-r1
ollama pull gemma3:1b   ← smaller/faster version
```

---

## Manual Setup (if start.bat fails)

```bash
# 1. Install Ollama from https://ollama.com/download
# 2. Pull model
ollama pull gemma3
# 3. Install Python deps
pip install -r requirements.txt
# 4. Run
python app.py
```
