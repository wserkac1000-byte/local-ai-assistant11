"""
AI Assistant Launcher — uses only Python built-in libraries.
"""
import tkinter as tk
from tkinter import scrolledtext, messagebox
import threading
import subprocess
import sys
import os
import shutil
import webbrowser
import time
import json
import urllib.request
import urllib.error

APP_DIR = os.path.dirname(os.path.abspath(__file__))

MODELS = [
    "gemma3:12b",
    "gemma3",
    "gemma3:1b",
    "qwen3:6b",
    "qwen3:1.7b",
    "qwen3:0.6b",
    "llama3.2",
    "mistral",
    "phi4",
    "deepseek-r1",
]

MODEL_DESCRIPTIONS = {
    "gemma3:12b":  "Gemma 3 12B   — best quality    (~8 GB)  [Google]",
    "gemma3":      "Gemma 3 4B    — balanced         (~3 GB)  [Google]",
    "gemma3:1b":   "Gemma 3 1B    — fastest          (~1 GB)  [Google]",
    "qwen3:6b":    "Qwen 3 6B     — smart & fast     (~4 GB)  [Alibaba]",
    "qwen3:1.7b":  "Qwen 3 1.7B   — very fast        (~1 GB)  [Alibaba]",
    "qwen3:0.6b":  "Qwen 3 0.6B   — ultra-light      (~0.5GB) [Alibaba]",
    "llama3.2":    "Llama 3.2     — versatile        (~2 GB)  [Meta]",
    "mistral":     "Mistral 7B    — strong           (~4 GB)",
    "phi4":        "Phi-4         — smart            (~9 GB)  [Microsoft]",
    "deepseek-r1": "DeepSeek R1   — reasoning        (~5 GB)",
}

BG     = "#0f0f13"
BG2    = "#17171f"
BG3    = "#252535"
ACCENT = "#6c63ff"
GREEN  = "#4ade80"
RED    = "#f87171"
YELLOW = "#fbbf24"
TEXT   = "#e8e8f0"
TEXT2  = "#9898b0"
WIN    = os.name == "nt"


def find_ollama():
    exe = shutil.which("ollama")
    if exe:
        return exe
    for c in [
        os.path.join(os.environ.get("LOCALAPPDATA", ""), "Programs", "Ollama", "ollama.exe"),
        r"C:\Program Files\Ollama\ollama.exe",
        "/usr/local/bin/ollama", "/usr/bin/ollama",
    ]:
        if os.path.isfile(c):
            return c
    return None


def ollama_running():
    try:
        urllib.request.urlopen("http://localhost:11434/", timeout=2)
        return True
    except Exception:
        return False


def ollama_models():
    try:
        with urllib.request.urlopen("http://localhost:11434/api/tags", timeout=3) as r:
            return [m["name"] for m in json.loads(r.read()).get("models", [])]
    except Exception:
        return []


class Launcher(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title("AI Assistant Launcher")
        self.geometry("580x640")
        self.minsize(580, 640)
        self.configure(bg=BG)

        self._ollama = find_ollama()
        self._app_proc = None
        self._pull_running = False

        self._build()
        self.after(400, lambda: threading.Thread(target=self._check_all, daemon=True).start())

    # ── UI ─────────────────────────────────────────────────────────────────

    def _build(self):
        # ── Header ────────────────────────────────────────────────────────
        hdr = tk.Frame(self, bg=ACCENT, height=52)
        hdr.pack(fill="x")
        hdr.pack_propagate(False)
        tk.Label(hdr, text="  AI Assistant Launcher",
                 font=("Segoe UI", 15, "bold"), bg=ACCENT, fg="white").pack(side="left", padx=16)
        tk.Label(hdr, text="Ollama + Gemma  |  100% Free  |  Local AI",
                 font=("Segoe UI", 8), bg=ACCENT, fg="#c8c4ff").pack(side="right", padx=14)

        # ── START BUTTON — always at top, always visible ───────────────────
        sbf = tk.Frame(self, bg=BG, padx=16, pady=10)
        sbf.pack(fill="x")
        self._start_btn = tk.Button(
            sbf,
            text="▶   Start AI Assistant  →  opens in your browser",
            font=("Segoe UI", 12, "bold"),
            bg="#2d2b4e", fg="#9898b0",
            activebackground=ACCENT, activeforeground="white",
            relief="flat", bd=0, height=2, cursor="hand2",
            command=self._start_app, state="disabled"
        )
        self._start_btn.pack(fill="x")

        # ── Status ────────────────────────────────────────────────────────
        sf = self._section("Status")
        self._dots  = {}
        self._slbls = {}
        for key, label in [("python","Python"), ("packages","Python packages"),
                            ("ollama","Ollama"), ("model","AI Model")]:
            row = tk.Frame(sf, bg=BG2)
            row.pack(fill="x", padx=8, pady=3)
            dot = tk.Label(row, text="●", fg=YELLOW, bg=BG2, font=("Segoe UI", 13), width=2)
            dot.pack(side="left")
            tk.Label(row, text=label, fg=TEXT2, bg=BG2, font=("Segoe UI", 9),
                     width=18, anchor="w").pack(side="left")
            sl = tk.Label(row, text="…", fg=YELLOW, bg=BG2, font=("Segoe UI", 9), anchor="w")
            sl.pack(side="left", fill="x")
            self._dots[key]  = dot
            self._slbls[key] = sl

        # ── Ollama install ─────────────────────────────────────────────────
        of = self._section("Ollama Installation")
        tk.Label(of, text="Required to run AI models locally (free desktop app).",
                 bg=BG2, fg=TEXT2, font=("Segoe UI", 9)).pack(anchor="w", padx=8, pady=(4, 6))
        br = tk.Frame(of, bg=BG2)
        br.pack(fill="x", padx=8, pady=(0, 8))
        self._mkbtn(br, "Open Ollama Download Page", self._open_ollama_page, ACCENT).pack(side="left", padx=(0,8))
        self._mkbtn(br, "Refresh status",
                    lambda: threading.Thread(target=self._check_all, daemon=True).start(),
                    BG3).pack(side="left")

        # ── Model download ─────────────────────────────────────────────────
        mf = self._section("Download AI Model")
        tk.Label(mf, text="Quick download — pick Gemma 3 or Qwen 3:",
                 bg=BG2, fg=TEXT2, font=("Segoe UI", 9)).pack(anchor="w", padx=8, pady=(4, 4))

        # Quick-pick row: Gemma vs Qwen
        qq = tk.Frame(mf, bg=BG2)
        qq.pack(fill="x", padx=8, pady=(0, 6))

        # Gemma quick buttons
        gf = tk.LabelFrame(qq, text=" Gemma 3 (Google) ", bg=BG2, fg="#a78bfa",
                           font=("Segoe UI", 8, "bold"), bd=1, relief="groove")
        gf.pack(side="left", fill="y", padx=(0, 8))
        for m in ("gemma3:12b", "gemma3", "gemma3:1b"):
            lbl = m.replace("gemma3", "").replace(":", "") or "4B"
            lbl = {"12b": "12B (~8GB)", "": "4B (~3GB)", "1b": "1B (~1GB)"}.get(lbl.lower(), m)
            b = tk.Button(gf, text=lbl,
                          command=lambda mv=m: self._quick_pick(mv),
                          bg=BG3, fg=TEXT, activebackground="#4f46e5",
                          activeforeground="white", font=("Segoe UI", 9),
                          relief="flat", bd=0, padx=10, pady=3, cursor="hand2")
            b.pack(side="left", padx=4, pady=4)

        # Qwen quick buttons
        qf = tk.LabelFrame(qq, text=" Qwen 3 (Alibaba) ", bg=BG2, fg="#34d399",
                           font=("Segoe UI", 8, "bold"), bd=1, relief="groove")
        qf.pack(side="left", fill="y")
        for m, lbl in [("qwen3:6b", "6B (~4GB)"), ("qwen3:1.7b", "1.7B (~1GB)"), ("qwen3:0.6b", "0.6B (~0.5GB)")]:
            b = tk.Button(qf, text=lbl,
                          command=lambda mv=m: self._quick_pick(mv),
                          bg=BG3, fg=TEXT, activebackground="#059669",
                          activeforeground="white", font=("Segoe UI", 9),
                          relief="flat", bd=0, padx=10, pady=3, cursor="hand2")
            b.pack(side="left", padx=4, pady=4)

        tk.Label(mf, text="Or choose from all models:",
                 bg=BG2, fg=TEXT2, font=("Segoe UI", 9)).pack(anchor="w", padx=8, pady=(2, 2))

        self._model_var = tk.StringVar(value=MODELS[0])
        cb_row = tk.Frame(mf, bg=BG2)
        cb_row.pack(fill="x", padx=8, pady=(0, 4))

        om = tk.OptionMenu(cb_row, self._model_var, *MODELS, command=self._on_model_change)
        om.configure(bg=BG3, fg=TEXT, activebackground=ACCENT, activeforeground="white",
                     highlightthickness=0, font=("Segoe UI", 10), width=26, relief="flat", bd=0)
        om["menu"].configure(bg=BG3, fg=TEXT, activebackground=ACCENT,
                             activeforeground="white", font=("Segoe UI", 9))
        om.pack(side="left")

        self._desc_lbl = tk.Label(mf, text=MODEL_DESCRIPTIONS.get(MODELS[0], ""),
                                  bg=BG2, fg=TEXT2, font=("Segoe UI", 8))
        self._desc_lbl.pack(anchor="w", padx=8, pady=(0, 4))

        self._pull_btn = self._mkbtn(mf, "⬇  Download selected model", self._pull_model, ACCENT)
        self._pull_btn.pack(anchor="w", padx=8, pady=(0, 8))

        # ── Log ───────────────────────────────────────────────────────────
        lf = self._section("Log")
        self._log = scrolledtext.ScrolledText(
            lf, height=6, bg="#0a0a0e", fg="#a0ffb0",
            font=("Consolas", 9), relief="flat", wrap="word",
            state="disabled", bd=0, insertbackground=TEXT)
        self._log.pack(fill="x", padx=6, pady=6)

    def _section(self, title):
        outer = tk.Frame(self, bg=BG, pady=2)
        outer.pack(fill="x", padx=14, pady=2)
        tk.Label(outer, text=f" {title} ", bg=BG, fg=TEXT2,
                 font=("Segoe UI", 8, "bold")).pack(anchor="w")
        inner = tk.Frame(outer, bg=BG2, pady=4)
        inner.pack(fill="x")
        return inner

    def _mkbtn(self, parent, text, cmd, color):
        return tk.Button(parent, text=text, command=cmd,
                         bg=color, fg="white", activebackground=ACCENT,
                         activeforeground="white", font=("Segoe UI", 9),
                         relief="flat", bd=0, padx=12, pady=5, cursor="hand2")

    # ── Status helpers ─────────────────────────────────────────────────────

    def _ok(self, key, msg):
        self.after(0, lambda k=key, m=msg: [
            self._dots[k].configure(fg=GREEN),
            self._slbls[k].configure(text=m, fg=GREEN)])

    def _fail(self, key, msg):
        self.after(0, lambda k=key, m=msg: [
            self._dots[k].configure(fg=RED),
            self._slbls[k].configure(text=m, fg=RED)])

    def _pending(self, key, msg="checking…"):
        self.after(0, lambda k=key, m=msg: [
            self._dots[k].configure(fg=YELLOW),
            self._slbls[k].configure(text=m, fg=YELLOW)])

    def _log_write(self, msg):
        def _do():
            self._log.configure(state="normal")
            self._log.insert("end", msg + "\n")
            self._log.see("end")
            self._log.configure(state="disabled")
        self.after(0, _do)

    def _on_model_change(self, val):
        self._desc_lbl.configure(text=MODEL_DESCRIPTIONS.get(val, ""))

    def _quick_pick(self, model):
        """Select a model in the dropdown and start downloading it."""
        self._model_var.set(model)
        self._desc_lbl.configure(text=MODEL_DESCRIPTIONS.get(model, ""))
        self._pull_model()

    # ── Checks ────────────────────────────────────────────────────────────

    def _check_all(self):
        for k in self._dots:
            self._pending(k)

        # Python
        v = sys.version.split()[0]
        self._ok("python", f"Python {v}")
        self._log_write(f"Python {v} ✓")

        # Packages
        missing = [p for p in ("flask", "requests", "werkzeug")
                   if not self._can_import(p)]
        if missing:
            self._pending("packages", "installing…")
            self._log_write(f"Installing: {', '.join(missing)}")
            subprocess.run(
                [sys.executable, "-m", "pip", "install",
                 "flask", "requests", "werkzeug",
                 "--quiet", "--disable-pip-version-check"],
                capture_output=True)
        self._ok("packages", "All installed")
        self._log_write("Flask packages ✓")

        # Ollama
        self._ollama = find_ollama()
        if self._ollama:
            self._ok("ollama", f"Found: {os.path.basename(self._ollama)}")
            self._log_write(f"Ollama ✓ ({self._ollama})")
        else:
            self._fail("ollama", "Not installed — click Download button above")
            self._fail("model",  "Waiting for Ollama")
            self._log_write("Ollama not found. Click 'Open Ollama Download Page'.")
            return

        # Start server
        if not ollama_running():
            self._log_write("Starting Ollama server…")
            kwargs = {"creationflags": subprocess.CREATE_NO_WINDOW} if WIN else {}
            subprocess.Popen([self._ollama, "serve"],
                             stdout=subprocess.DEVNULL,
                             stderr=subprocess.DEVNULL, **kwargs)
            for _ in range(14):
                time.sleep(1.5)
                if ollama_running():
                    break

        # Models
        models = ollama_models()
        if models:
            self._ok("model", ", ".join(models[:3]) + ("…" if len(models) > 3 else ""))
            self._log_write("Models: " + ", ".join(models))
            self._enable_start()
        else:
            self._fail("model", "No model — use Download below")
            self._log_write("No models found. Pull one using the section above.")

    def _can_import(self, name):
        try:
            __import__(name)
            return True
        except ImportError:
            return False

    def _enable_start(self):
        def _do():
            self._start_btn.configure(
                state="normal",
                bg=ACCENT, fg="white",
                text="▶   Start AI Assistant  →  opens in your browser")
        self.after(0, _do)

    # ── Actions ───────────────────────────────────────────────────────────

    def _open_ollama_page(self):
        webbrowser.open("https://ollama.com/download")
        self._log_write("Opened https://ollama.com/download — install then click Refresh.")

    def _pull_model(self):
        if self._pull_running:
            return
        if not self._ollama:
            messagebox.showerror("Ollama missing",
                                 "Install Ollama first, then click 'Refresh status'.")
            return
        model = self._model_var.get()
        self._pull_running = True
        self._pull_btn.configure(state="disabled", text="Downloading…")
        self._log_write(f"Pulling {model} — may take several minutes…")
        threading.Thread(target=self._pull_thread, args=(model,), daemon=True).start()

    def _pull_thread(self, model):
        if not ollama_running():
            kwargs = {"creationflags": subprocess.CREATE_NO_WINDOW} if WIN else {}
            subprocess.Popen([self._ollama, "serve"],
                             stdout=subprocess.DEVNULL,
                             stderr=subprocess.DEVNULL, **kwargs)
            time.sleep(4)
        try:
            proc = subprocess.Popen(
                [self._ollama, "pull", model],
                stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                text=True, encoding="utf-8", errors="replace")
            for line in iter(proc.stdout.readline, ""):
                line = line.strip()
                if line:
                    self._log_write(line)
            proc.wait()
            if proc.returncode == 0:
                self._log_write(f"✓ {model} downloaded!")
                threading.Thread(target=self._check_all, daemon=True).start()
            else:
                self._log_write(f"✗ Pull failed (code {proc.returncode})")
        except Exception as e:
            self._log_write(f"Error: {e}")
        finally:
            self._pull_running = False
            self.after(0, lambda: self._pull_btn.configure(
                state="normal", text="⬇  Download selected model"))

    def _start_app(self):
        if self._app_proc and self._app_proc.poll() is None:
            webbrowser.open("http://127.0.0.1:5000")
            return

        model = self._model_var.get()
        with open(os.path.join(APP_DIR, "model.cfg"), "w") as f:
            f.write(model)

        self._log_write(f"Starting Flask server with model: {model} …")
        self._start_btn.configure(state="disabled", text="Starting server…")

        self._app_proc = subprocess.Popen(
            [sys.executable, os.path.join(APP_DIR, "app.py")],
            cwd=APP_DIR,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True, encoding="utf-8", errors="replace"
        )
        # Stream app output into log
        threading.Thread(target=self._stream_app_output, daemon=True).start()
        # Poll until server responds, then open browser
        threading.Thread(target=self._wait_and_open, daemon=True).start()

    def _stream_app_output(self):
        """Read app.py stdout/stderr and write to log."""
        try:
            for line in iter(self._app_proc.stdout.readline, ""):
                line = line.rstrip()
                if line:
                    self._log_write(line)
        except Exception:
            pass

    def _wait_and_open(self):
        """Poll http://127.0.0.1:5000 until Flask answers, then open browser."""
        for _ in range(30):           # wait up to 30 seconds
            time.sleep(1)
            if self._app_proc.poll() is not None:
                # process exited — show error
                self._log_write("✗ Server crashed. See errors above.")
                self.after(0, lambda: self._start_btn.configure(
                    state="normal",
                    bg=RED, fg="white",
                    text="✗ Server crashed — check log above, then retry"))
                return
            try:
                urllib.request.urlopen("http://127.0.0.1:5000/", timeout=1)
                # success!
                self._log_write("✓ Server is up — opening http://127.0.0.1:5000")
                webbrowser.open("http://127.0.0.1:5000")
                self.after(0, lambda: self._start_btn.configure(
                    state="normal",
                    bg="#1a5c1a", fg="white",
                    text="▶   Open browser again  (server running)",
                    command=lambda: webbrowser.open("http://127.0.0.1:5000")))
                return
            except Exception:
                pass
        self._log_write("⚠ Server did not respond after 30s — try opening manually.")
        self.after(0, lambda: self._start_btn.configure(
            state="normal",
            text="▶   Open http://127.0.0.1:5000 manually",
            command=lambda: webbrowser.open("http://127.0.0.1:5000")))

    def on_close(self):
        if self._app_proc and self._app_proc.poll() is None:
            if messagebox.askyesno("Quit", "Stop the AI Assistant server and exit?"):
                self._app_proc.terminate()
                self.destroy()
        else:
            self.destroy()


if __name__ == "__main__":
    root = Launcher()
    root.protocol("WM_DELETE_WINDOW", root.on_close)
    root.mainloop()
