import os
import json
import subprocess
import threading
import base64
import shutil
import platform
import time
import requests
import webbrowser
from pathlib import Path
from flask import Flask, render_template, request, jsonify, Response, stream_with_context
from werkzeug.utils import secure_filename

app = Flask(__name__)
app.config['SECRET_KEY'] = 'local-ai-secret'
app.config['UPLOAD_FOLDER'] = os.path.join(os.path.dirname(__file__), 'static', 'uploads')
app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

OLLAMA_URL = "http://localhost:11434"

# In-memory API log (last 200 entries)
api_log = []
LOG_MAX = 200

def load_model():
    cfg = os.path.join(os.path.dirname(__file__), "model.cfg")
    if os.path.isfile(cfg):
        m = open(cfg).read().strip()
        if m:
            return m
    return "gemma3:12b"

MODEL_NAME = load_model()

def add_log(entry):
    api_log.append(entry)
    if len(api_log) > LOG_MAX:
        api_log.pop(0)


# ── Routes ─────────────────────────────────────────────────────────────────

@app.route('/')
def index():
    return render_template('index.html', model=MODEL_NAME)


@app.route('/api/status')
def status():
    try:
        r = requests.get(f"{OLLAMA_URL}/api/tags", timeout=3)
        if r.ok:
            models = [m['name'] for m in r.json().get('models', [])]
            model_ok = any(MODEL_NAME.split(':')[0] in m for m in models)
            return jsonify({'ollama': True, 'model': model_ok,
                            'model_name': MODEL_NAME, 'available': models})
    except Exception:
        pass
    return jsonify({'ollama': False, 'model': False,
                    'model_name': MODEL_NAME, 'available': []})


@app.route('/api/set-model', methods=['POST'])
def set_model():
    global MODEL_NAME
    new_model = request.json.get('model', '').strip()
    if not new_model:
        return jsonify({'error': 'No model specified'}), 400
    MODEL_NAME = new_model
    cfg = os.path.join(os.path.dirname(__file__), 'model.cfg')
    with open(cfg, 'w') as f:
        f.write(new_model)
    return jsonify({'ok': True, 'model': MODEL_NAME})


@app.route('/api/models')
def list_models():
    try:
        r = requests.get(f"{OLLAMA_URL}/api/tags", timeout=3)
        if r.ok:
            models = [m['name'] for m in r.json().get('models', [])]
            return jsonify({'models': models, 'active': MODEL_NAME})
    except Exception:
        pass
    return jsonify({'models': [], 'active': MODEL_NAME})


@app.route('/api/log')
def get_log():
    return jsonify({'entries': api_log})


@app.route('/api/chat', methods=['POST'])
def chat():
    messages = request.json.get('messages', [])
    t_start = time.time()
    log_entry = {
        'id': len(api_log),
        'ts': time.strftime('%H:%M:%S'),
        'model': MODEL_NAME,
        'type': 'chat',
        'request': messages[-1]['content'][:300] if messages else '',
        'response': '',
        'ms': 0,
        'status': 'ok'
    }

    def generate():
        nonlocal log_entry
        full = ''
        try:
            resp = requests.post(
                f"{OLLAMA_URL}/api/chat",
                json={"model": MODEL_NAME, "messages": messages, "stream": True},
                stream=True, timeout=120)
            resp.raise_for_status()
            for line in resp.iter_lines():
                if line:
                    try:
                        chunk = json.loads(line)
                        content = chunk.get('message', {}).get('content', '')
                        if content:
                            full += content
                            yield "data: " + json.dumps({'content': content, 'done': chunk.get('done', False)}) + "\n\n"
                        if chunk.get('done'):
                            break
                    except json.JSONDecodeError:
                        pass
        except Exception as e:
            log_entry['status'] = 'error'
            yield "data: " + json.dumps({'error': str(e), 'done': True}) + "\n\n"
        finally:
            log_entry['response'] = full[:400]
            log_entry['ms'] = int((time.time() - t_start) * 1000)
            add_log(log_entry)

    return Response(stream_with_context(generate()), mimetype='text/event-stream',
                    headers={'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no'})


@app.route('/api/analyze-image', methods=['POST'])
def analyze_image():
    data = request.json
    image_b64 = data.get('image', '')
    prompt = data.get('prompt', 'Describe this image in detail.')
    messages = data.get('messages', [])
    if image_b64.startswith('data:'):
        image_b64 = image_b64.split(',', 1)[1]
    msgs = messages + [{"role": "user", "content": prompt, "images": [image_b64]}]
    t_start = time.time()
    log_entry = {
        'id': len(api_log), 'ts': time.strftime('%H:%M:%S'),
        'model': MODEL_NAME, 'type': 'vision',
        'request': '[IMAGE] ' + prompt[:200],
        'response': '', 'ms': 0, 'status': 'ok'
    }

    def generate():
        nonlocal log_entry
        full = ''
        try:
            resp = requests.post(
                f"{OLLAMA_URL}/api/chat",
                json={"model": MODEL_NAME, "messages": msgs, "stream": True},
                stream=True, timeout=120)
            resp.raise_for_status()
            for line in resp.iter_lines():
                if line:
                    try:
                        chunk = json.loads(line)
                        content = chunk.get('message', {}).get('content', '')
                        if content:
                            full += content
                            yield "data: " + json.dumps({'content': content, 'done': chunk.get('done', False)}) + "\n\n"
                        if chunk.get('done'):
                            break
                    except json.JSONDecodeError:
                        pass
        except Exception as e:
            log_entry['status'] = 'error'
            yield "data: " + json.dumps({'error': str(e), 'done': True}) + "\n\n"
        finally:
            log_entry['response'] = full[:400]
            log_entry['ms'] = int((time.time() - t_start) * 1000)
            add_log(log_entry)

    return Response(stream_with_context(generate()), mimetype='text/event-stream',
                    headers={'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no'})


@app.route('/api/upload-image', methods=['POST'])
def upload_image():
    if 'file' not in request.files:
        return jsonify({'error': 'No file'}), 400
    f = request.files['file']
    filename = secure_filename(f.filename)
    path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    f.save(path)
    with open(path, 'rb') as img:
        b64 = base64.b64encode(img.read()).decode()
    return jsonify({'base64': b64, 'filename': filename})


@app.route('/api/analyze-logs', methods=['POST'])
def analyze_logs():
    data = request.json
    logs = data.get('logs', '')
    messages = data.get('messages', [])
    prompt = ("Analyze these console logs. Identify all errors and bugs, "
              "explain what each means, and suggest specific fixes with code:\n```\n"
              + logs[:3000] + "\n```")
    msgs = messages[-8:] + [{"role": "user", "content": prompt}]
    t_start = time.time()
    log_entry = {
        'id': len(api_log), 'ts': time.strftime('%H:%M:%S'),
        'model': MODEL_NAME, 'type': 'log-analysis',
        'request': '[LOG ANALYSIS] ' + logs[:100],
        'response': '', 'ms': 0, 'status': 'ok'
    }

    def generate():
        nonlocal log_entry
        full = ''
        try:
            resp = requests.post(
                f"{OLLAMA_URL}/api/chat",
                json={"model": MODEL_NAME, "messages": msgs, "stream": True},
                stream=True, timeout=120)
            resp.raise_for_status()
            for line in resp.iter_lines():
                if line:
                    try:
                        chunk = json.loads(line)
                        content = chunk.get('message', {}).get('content', '')
                        if content:
                            full += content
                            yield "data: " + json.dumps({'content': content, 'done': chunk.get('done', False)}) + "\n\n"
                        if chunk.get('done'):
                            break
                    except json.JSONDecodeError:
                        pass
        except Exception as e:
            log_entry['status'] = 'error'
            yield "data: " + json.dumps({'error': str(e), 'done': True}) + "\n\n"
        finally:
            log_entry['response'] = full[:400]
            log_entry['ms'] = int((time.time() - t_start) * 1000)
            add_log(log_entry)

    return Response(stream_with_context(generate()), mimetype='text/event-stream',
                    headers={'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no'})


@app.route('/api/fs/drives')
def fs_drives():
    drives = []
    if platform.system() == 'Windows':
        import string
        for letter in string.ascii_uppercase:
            drive = letter + ":\\"
            if os.path.exists(drive):
                try:
                    t, u, f2 = shutil.disk_usage(drive)
                    drives.append({'path': drive, 'label': drive, 'free': f2, 'total': t})
                except Exception:
                    drives.append({'path': drive, 'label': drive, 'free': 0, 'total': 0})
    else:
        drives.append({'path': '/', 'label': 'Root /'})
    drives.append({'path': os.path.expanduser('~'), 'label': 'Home'})
    drives.append({'path': os.path.abspath(os.path.dirname(__file__)), 'label': 'App Folder'})
    return jsonify({'drives': drives})


@app.route('/api/fs/list')
def fs_list():
    path = request.args.get('path', os.path.expanduser('~'))
    path = os.path.normpath(path)
    try:
        entries = []
        for name in sorted(os.listdir(path)):
            full = os.path.join(path, name)
            try:
                stat = os.stat(full)
                is_dir = os.path.isdir(full)
                entries.append({'name': name, 'path': full, 'is_dir': is_dir,
                                'size': 0 if is_dir else stat.st_size})
            except (PermissionError, OSError):
                entries.append({'name': name, 'path': full,
                                'is_dir': os.path.isdir(full), 'size': 0})
        parent = str(Path(path).parent) if Path(path).parent != Path(path) else None
        return jsonify({'path': path, 'entries': entries, 'parent': parent})
    except PermissionError:
        return jsonify({'error': 'Permission denied'}), 403
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/fs/read')
def fs_read():
    path = request.args.get('path', '')
    if not path:
        return jsonify({'error': 'No path'}), 400
    try:
        if os.path.getsize(path) > 2 * 1024 * 1024:
            return jsonify({'error': 'File too large (> 2 MB)'}), 400
        with open(path, 'r', encoding='utf-8', errors='replace') as f:
            return jsonify({'content': f.read(), 'path': path})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/fs/write', methods=['POST'])
def fs_write():
    data = request.json
    path, content = data.get('path', ''), data.get('content', '')
    if not path:
        return jsonify({'error': 'No path'}), 400
    try:
        with open(path, 'w', encoding='utf-8') as f:
            f.write(content)
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/terminal/run', methods=['POST'])
def terminal_run():
    data = request.json
    command = data.get('command', '')
    cwd = data.get('cwd', os.path.expanduser('~'))
    if not command:
        return jsonify({'error': 'No command'}), 400

    def generate():
        try:
            proc = subprocess.Popen(
                command, shell=True,
                stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                cwd=cwd if os.path.exists(cwd) else os.path.expanduser('~'),
                text=True, encoding='utf-8', errors='replace')
            for line in iter(proc.stdout.readline, ''):
                yield "data: " + json.dumps({'line': line, 'done': False}) + "\n\n"
            proc.wait()
            exit_msg = "[Exit code: " + str(proc.returncode) + "]\n"
            yield "data: " + json.dumps({'line': exit_msg, 'done': True}) + "\n\n"
        except Exception as e:
            err_msg = "Error: " + str(e) + "\n"
            yield "data: " + json.dumps({'line': err_msg, 'done': True}) + "\n\n"

    return Response(stream_with_context(generate()), mimetype='text/event-stream',
                    headers={'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no'})


def _open_browser():
    time.sleep(1.2)
    webbrowser.open('http://127.0.0.1:5000')


if __name__ == '__main__':
    threading.Thread(target=_open_browser, daemon=True).start()
    print("=" * 50)
    print("  AI Assistant  ->  http://127.0.0.1:5000")
    print("  Model: " + MODEL_NAME)
    print("  Press Ctrl+C to stop")
    print("=" * 50)
    app.run(host='127.0.0.1', port=5000, debug=False, threaded=True)
