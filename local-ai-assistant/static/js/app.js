'use strict';

// ── State ─────────────────────────────────────────────────────────────────
let chatHistory = [];
let pendingImageB64 = null;
let pendingImageName = null;
let isStreaming = false;
let currentCamStream = null;
let termHistory = [];
let termHistoryIdx = -1;
let currentFilePath = null;
let currentDir = '';
let logCount = 0;

// ── Helpers ───────────────────────────────────────────────────────────────
const $ = id => document.getElementById(id);
const qs = sel => document.querySelector(sel);

function fmtSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}
function escapeHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
function autoGrow(ta) {
  ta.style.height = 'auto';
  ta.style.height = Math.min(ta.scrollHeight, 180) + 'px';
}

// ── Panel navigation ──────────────────────────────────────────────────────
function showPanel(name) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const panel = $('panel-' + name);
  if (panel) panel.classList.add('active');
  const btn = qs('[data-panel="' + name + '"]');
  if (btn) btn.classList.add('active');
  if (name === 'files' && !currentDir) loadDrives();
  if (name === 'log') refreshLogPanel();
}
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => showPanel(btn.dataset.panel));
});

// ── Status ────────────────────────────────────────────────────────────────
async function checkStatus() {
  try {
    const r = await fetch('/api/status');
    const d = await r.json();
    const ollamaDot = $('sd-ollama'), modelDot = $('sd-model'), label = $('sd-label');
    if (d.ollama) {
      ollamaDot.className = 'sdot ok';
      modelDot.className = d.model ? 'sdot ok' : 'sdot err';
      label.textContent = d.model ? d.model_name : 'Model not loaded';
    } else {
      ollamaDot.className = 'sdot err';
      modelDot.className = 'sdot err';
      label.textContent = 'Ollama offline';
    }
    const chip = $('chat-model-chip');
    if (chip) chip.textContent = d.model_name;
    $('model-badge').textContent = d.model_name;
  } catch (e) { $('sd-label').textContent = 'error'; }
}
checkStatus();
setInterval(checkStatus, 15000);

// ── Chat ──────────────────────────────────────────────────────────────────
const messagesDiv = $('messages');
const userInput = $('user-input');
const sendBtn = $('send-btn');

function scrollToBottom() { messagesDiv.scrollTop = messagesDiv.scrollHeight; }

function addMessage(role, content, imageB64) {
  const welcome = messagesDiv.querySelector('.welcome');
  if (welcome) welcome.remove();
  const msg = document.createElement('div');
  msg.className = 'msg ' + role;
  const avatar = document.createElement('div');
  avatar.className = 'msg-avatar';
  avatar.textContent = role === 'user' ? 'U' : 'AI';
  const inner = document.createElement('div');
  inner.className = 'msg-content';
  const roleEl = document.createElement('div');
  roleEl.className = 'msg-role';
  roleEl.textContent = role === 'user' ? 'You' : 'Assistant';
  const text = document.createElement('div');
  text.className = 'msg-text';
  if (imageB64) {
    const img = document.createElement('img');
    img.src = 'data:image/jpeg;base64,' + imageB64;
    img.className = 'msg-img';
    text.appendChild(img);
  }
  if (content) {
    if (role === 'assistant') {
      text.innerHTML += (typeof marked !== 'undefined')
        ? marked.parse(content)
        : escapeHtml(content).replace(/\n/g, '<br>');
    } else {
      const p = document.createElement('p');
      p.textContent = content;
      text.appendChild(p);
    }
  }
  inner.appendChild(roleEl);
  inner.appendChild(text);
  msg.appendChild(avatar);
  msg.appendChild(inner);
  messagesDiv.appendChild(msg);
  scrollToBottom();
  return { msg, text };
}

function addThinking() {
  const welcome = messagesDiv.querySelector('.welcome');
  if (welcome) welcome.remove();
  const msg = document.createElement('div');
  msg.className = 'msg assistant';
  msg.innerHTML =
    '<div class="msg-avatar">AI</div>' +
    '<div class="msg-content"><div class="msg-role">Assistant</div>' +
    '<div class="msg-text thinking"><div class="thinking-dots"><span></span><span></span><span></span></div></div></div>';
  messagesDiv.appendChild(msg);
  scrollToBottom();
  return msg;
}

function setReqIndicator(show, label) {
  const ind = $('req-indicator');
  if (show) { ind.classList.remove('hidden'); $('req-label').textContent = label || 'Sending to Gemma3...'; }
  else { ind.classList.add('hidden'); }
}

async function sendMessage() {
  if (isStreaming) return;
  const text = userInput.value.trim();
  if (!text && !pendingImageB64) return;
  const imgB64 = pendingImageB64;
  userInput.value = '';
  userInput.style.height = 'auto';
  clearImagePreview();
  isStreaming = true;
  sendBtn.disabled = true;
  if (text) {
    chatHistory.push({ role: 'user', content: text });
    addMessage('user', text, imgB64 ? imgB64.split(',')[1] || imgB64 : null);
  }
  const thinking = addThinking();
  const modelName = $('model-badge').textContent || 'Gemma3';
  setReqIndicator(true, 'Sending to ' + modelName + '...');
  let fullResponse = '';

  try {
    const endpoint = imgB64 ? '/api/analyze-image' : '/api/chat';
    const body = imgB64
      ? { image: imgB64, prompt: text || 'Describe this image.', messages: chatHistory.slice(-10) }
      : { messages: chatHistory.slice(-20) };
    const res = await fetch(endpoint, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    setReqIndicator(true, 'Receiving response...');
    thinking.remove();
    const { text: textEl } = addMessage('assistant', '', null);
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buf = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      const lines = buf.split('\n'); buf = lines.pop();
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        try {
          const chunk = JSON.parse(line.slice(6));
          if (chunk.error) { textEl.innerHTML = '<span style="color:#f87171">Error: ' + escapeHtml(chunk.error) + '</span>'; break; }
          if (chunk.content) {
            fullResponse += chunk.content;
            textEl.innerHTML = (typeof marked !== 'undefined')
              ? marked.parse(fullResponse)
              : escapeHtml(fullResponse).replace(/\n/g, '<br>');
            scrollToBottom();
          }
        } catch (_) {}
      }
    }
    chatHistory.push({ role: 'assistant', content: fullResponse });
    logCount++;
    const badge = $('log-count');
    if (badge) badge.textContent = logCount;
  } catch (err) {
    if (thinking.parentNode) thinking.remove();
    addMessage('assistant', 'Error: ' + err.message, null);
  } finally {
    isStreaming = false;
    sendBtn.disabled = false;
    setReqIndicator(false);
    scrollToBottom();
  }
}

sendBtn.addEventListener('click', sendMessage);
userInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
});
userInput.addEventListener('input', () => autoGrow(userInput));

$('new-chat-btn').addEventListener('click', () => {
  chatHistory = [];
  messagesDiv.innerHTML = `
    <div class="welcome">
      <div class="welcome-icon"><svg width="52" height="52" viewBox="0 0 52 52"><circle cx="26" cy="26" r="26" fill="#6c63ff"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-size="22" fill="white" font-family="monospace" font-weight="bold">AI</text></svg></div>
      <h3>Ready to help</h3>
      <p>Ask me anything. I can read files, analyze images, run terminal commands and fix bugs.</p>
      <div class="quick-btns">
        <button class="quick-btn" data-q="What can you do?">What can you do?</button>
        <button class="quick-btn" data-q="Write a Python script to list all files in a folder">Python: list files</button>
        <button class="quick-btn" data-q="Explain this code for me">Explain code</button>
        <button class="quick-btn" data-q="Fix the bug in my code">Fix a bug</button>
      </div>
    </div>`;
  bindQuickBtns();
});

function bindQuickBtns() {
  messagesDiv.querySelectorAll('.quick-btn').forEach(btn => {
    btn.addEventListener('click', () => { userInput.value = btn.dataset.q || btn.textContent; sendMessage(); });
  });
}
bindQuickBtns();

// ── Image attachment ──────────────────────────────────────────────────────
const imgInput = $('img-input');
const imgPreviewBar = $('img-preview-bar');
const imgPreviewThumb = $('img-preview-thumb');
const imgPreviewName = $('img-preview-name');

$('attach-btn').addEventListener('click', () => imgInput.click());
imgInput.addEventListener('change', () => {
  const file = imgInput.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    pendingImageB64 = e.target.result;
    pendingImageName = file.name;
    imgPreviewThumb.src = e.target.result;
    imgPreviewName.textContent = file.name;
    imgPreviewBar.classList.remove('hidden');
  };
  reader.readAsDataURL(file);
  imgInput.value = '';
});
$('img-remove-btn').addEventListener('click', clearImagePreview);
function clearImagePreview() {
  pendingImageB64 = null; pendingImageName = null;
  imgPreviewBar.classList.add('hidden');
  imgPreviewThumb.src = ''; imgPreviewName.textContent = '';
}

// ── Mic / Speech ──────────────────────────────────────────────────────────
const micBtn = $('mic-btn');
let recognition = null, micActive = false;
if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SR();
  recognition.continuous = false; recognition.interimResults = false;
  recognition.onresult = e => { userInput.value += e.results[0][0].transcript; autoGrow(userInput); };
  recognition.onend = () => { micActive = false; micBtn.style.color = ''; };
  micBtn.addEventListener('click', () => {
    if (micActive) recognition.stop();
    else { recognition.start(); micActive = true; micBtn.style.color = '#f87171'; }
  });
} else { micBtn.style.opacity = '.3'; }

// ── API Log Panel ─────────────────────────────────────────────────────────
async function refreshLogPanel() {
  try {
    const r = await fetch('/api/log');
    const d = await r.json();
    const list = $('api-log-list');
    if (!d.entries || d.entries.length === 0) {
      list.innerHTML = '<div class="log-empty">No requests yet. Start chatting to see API calls here.</div>';
      return;
    }
    logCount = d.entries.length;
    const badge = $('log-count');
    if (badge) badge.textContent = logCount;
    list.innerHTML = '';
    const reversed = [...d.entries].reverse();
    reversed.forEach(entry => {
      const el = document.createElement('div');
      el.className = 'log-entry' + (entry.status === 'error' ? ' error' : '');
      el.innerHTML =
        '<div class="log-entry-hdr">' +
          '<span class="log-type ' + (entry.type || 'chat') + '">' + escapeHtml(entry.type || 'chat') + '</span>' +
          '<span class="log-ts">' + escapeHtml(entry.ts || '') + '</span>' +
          '<span class="log-ms">' + (entry.ms || 0) + 'ms</span>' +
          '<span class="log-model">' + escapeHtml(entry.model || '') + '</span>' +
        '</div>' +
        '<div class="log-preview">' + escapeHtml((entry.request || '').slice(0, 120)) + '</div>' +
        '<div class="log-detail">' +
          '<div class="log-section">Request</div><div class="log-text">' + escapeHtml(entry.request || '') + '</div>' +
          '<div class="log-section">Response</div><div class="log-text">' + escapeHtml(entry.response || '') + '</div>' +
        '</div>';
      el.addEventListener('click', () => el.classList.toggle('expanded'));
      list.appendChild(el);
    });
  } catch (e) { $('api-log-list').innerHTML = '<div class="log-empty">Failed to load log.</div>'; }
}

$('clear-log-btn').addEventListener('click', () => {
  $('api-log-list').innerHTML = '<div class="log-empty">No requests yet. Start chatting to see API calls here.</div>';
  logCount = 0;
  const badge = $('log-count');
  if (badge) badge.textContent = 0;
});

setInterval(() => {
  if ($('panel-log').classList.contains('active')) refreshLogPanel();
}, 3000);

// ── Terminal ──────────────────────────────────────────────────────────────
const termOut = $('term-out');
const termInput = $('term-input');

function termPrint(text, cls) {
  const span = document.createElement('span');
  span.className = 'term-line' + (cls ? ' ' + cls : '');
  span.textContent = text;
  termOut.appendChild(span);
  termOut.appendChild(document.createTextNode('\n'));
  termOut.scrollTop = termOut.scrollHeight;
}

async function runCommand() {
  const cmd = termInput.value.trim();
  if (!cmd) return;
  termHistory.unshift(cmd); termHistoryIdx = -1;
  termInput.value = '';
  const cwd = $('term-cwd').value.trim() || '';
  termPrint('$ ' + cmd, 'cmd');
  const res = await fetch('/api/terminal/run', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ command: cmd, cwd })
  });
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const lines = buf.split('\n'); buf = lines.pop();
    for (const line of lines) {
      if (!line.startsWith('data: ')) continue;
      try {
        const chunk = JSON.parse(line.slice(6));
        if (chunk.line) {
          const text = chunk.line.trimEnd();
          const cls = text.startsWith('[Exit code:') ? (text.includes('0]') ? 'exit-ok' : 'exit-err') : '';
          termPrint(text, cls);
        }
      } catch (_) {}
    }
  }
}

$('term-run-btn').addEventListener('click', runCommand);
termInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') { runCommand(); return; }
  if (e.key === 'ArrowUp') { termHistoryIdx = Math.min(termHistoryIdx+1, termHistory.length-1); if (termHistory[termHistoryIdx] !== undefined) termInput.value = termHistory[termHistoryIdx]; }
  if (e.key === 'ArrowDown') { termHistoryIdx = Math.max(termHistoryIdx-1, -1); termInput.value = termHistoryIdx >= 0 ? (termHistory[termHistoryIdx]||'') : ''; }
});
$('clear-term-btn').addEventListener('click', () => { termOut.innerHTML = ''; });

$('analyze-btn').addEventListener('click', async () => {
  const logs = termOut.innerText;
  if (!logs.trim()) { termPrint('[No output to analyze]', 'exit-err'); return; }
  termPrint('[AI Analysis started]', 'cmd');
  const span = document.createElement('span');
  span.className = 'term-line ai';
  termOut.appendChild(span);
  const res = await fetch('/api/analyze-logs', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ logs, messages: chatHistory.slice(-6) })
  });
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = '', full = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const lines = buf.split('\n'); buf = lines.pop();
    for (const line of lines) {
      if (!line.startsWith('data: ')) continue;
      try {
        const chunk = JSON.parse(line.slice(6));
        if (chunk.content) { full += chunk.content; span.textContent = full; termOut.scrollTop = termOut.scrollHeight; }
      } catch (_) {}
    }
  }
  termOut.appendChild(document.createTextNode('\n'));
  logCount++;
  const badge = $('log-count');
  if (badge) badge.textContent = logCount;
});

// ── File Explorer ─────────────────────────────────────────────────────────
async function loadDrives() {
  const res = await fetch('/api/fs/drives');
  const d = await res.json();
  const bar = $('drives-bar');
  bar.innerHTML = '';
  (d.drives || []).forEach(drive => {
    const btn = document.createElement('button');
    btn.className = 'drive-btn';
    btn.textContent = drive.label;
    btn.addEventListener('click', () => loadDir(drive.path));
    bar.appendChild(btn);
  });
  if (d.drives && d.drives.length > 0) loadDir(d.drives[0].path);
}

async function loadDir(path) {
  currentDir = path;
  $('file-to-chat-btn').disabled = true;
  $('file-save-btn').disabled = true;
  const editor = $('file-editor');
  if (editor) { editor.classList.add('hidden'); $('file-list').style.display = ''; }
  const res = await fetch('/api/fs/list?path=' + encodeURIComponent(path));
  const d = await res.json();
  if (d.error) { alert(d.error); return; }
  const bc = $('breadcrumb');
  bc.innerHTML = '';
  const sep = path.includes('/') ? '/' : '\\';
  const parts = path.replace(/\\/g, '/').split('/').filter(Boolean);
  let accum = path.startsWith('/') ? '/' : (parts[0] ? parts[0] + '\\' : '');
  parts.forEach((part, i) => {
    if (i > 0) {
      const s = document.createElement('span'); s.className = 'breadcrumb-sep'; s.textContent = sep; bc.appendChild(s);
      accum += sep + part;
    }
    const span = document.createElement('span');
    span.className = 'breadcrumb-part';
    span.textContent = part || '/';
    const cap = accum;
    span.addEventListener('click', () => loadDir(cap));
    bc.appendChild(span);
  });
  const list = $('file-list');
  list.innerHTML = '';
  if (d.parent) {
    const up = document.createElement('div');
    up.className = 'file-entry dir';
    up.innerHTML = '<svg class="file-icon" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" stroke-width="2"><path d="M3 7a2 2 0 0 1 2-2h3.17a2 2 0 0 1 1.41.59L11 7h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg><span class="file-name">..</span>';
    up.addEventListener('click', () => loadDir(d.parent));
    list.appendChild(up);
  }
  (d.entries || []).forEach(entry => {
    const el = document.createElement('div');
    el.className = 'file-entry' + (entry.is_dir ? ' dir' : '');
    const ic = entry.is_dir
      ? '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>'
      : '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>';
    el.innerHTML =
      '<svg class="file-icon" viewBox="0 0 24 24" fill="none" stroke="' + (entry.is_dir ? '#a78bfa' : '#6060a0') + '" stroke-width="2">' + ic + '</svg>' +
      '<span class="file-name">' + escapeHtml(entry.name) + '</span>' +
      (entry.is_dir ? '' : '<span class="file-size">' + fmtSize(entry.size) + '</span>');
    el.addEventListener('click', () => {
      if (entry.is_dir) { loadDir(entry.path); return; }
      list.querySelectorAll('.file-entry').forEach(e => e.classList.remove('selected'));
      el.classList.add('selected');
      $('file-to-chat-btn').disabled = false;
      openFile(entry.path);
    });
    list.appendChild(el);
  });
}

async function openFile(path) {
  const res = await fetch('/api/fs/read?path=' + encodeURIComponent(path));
  const d = await res.json();
  if (d.error) { alert(d.error); return; }
  $('editor-fname').textContent = path.split(/[\\/]/).pop();
  $('editor-body').value = d.content;
  currentFilePath = path;
  $('file-editor').classList.remove('hidden');
  $('file-list').style.display = 'none';
  $('file-save-btn').disabled = false;
}

$('close-editor-btn').addEventListener('click', () => {
  $('file-editor').classList.add('hidden');
  $('file-list').style.display = '';
  currentFilePath = null;
  $('file-save-btn').disabled = true;
});

$('file-save-btn').addEventListener('click', async () => {
  if (!currentFilePath) return;
  const res = await fetch('/api/fs/write', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: currentFilePath, content: $('editor-body').value })
  });
  const d = await res.json();
  if (d.success) { $('file-save-btn').textContent = 'Saved!'; setTimeout(() => { $('file-save-btn').textContent = 'Save'; }, 1500); }
  else alert('Save failed: ' + d.error);
});

$('file-to-chat-btn').addEventListener('click', async () => {
  if (!currentFilePath) return;
  showPanel('chat');
  const res = await fetch('/api/fs/read?path=' + encodeURIComponent(currentFilePath));
  const d = await res.json();
  if (d.error) { alert(d.error); return; }
  const fname = currentFilePath.split(/[\\/]/).pop();
  userInput.value = 'Here is the file "' + fname + '":\n```\n' + d.content.slice(0, 8000) + '\n```\nPlease analyze it.';
  autoGrow(userInput);
  userInput.focus();
});

// ── Camera ────────────────────────────────────────────────────────────────
function startCamera() {
  navigator.mediaDevices.getUserMedia({ video: true }).then(stream => {
    currentCamStream = stream;
    $('cam-video').srcObject = stream;
    $('cam-capture-btn').disabled = false;
    $('cam-start-btn').textContent = 'Stop Camera';
    $('cam-start-btn').onclick = stopCamera;
  }).catch(e => alert('Camera error: ' + e.message));
}
function stopCamera() {
  if (currentCamStream) { currentCamStream.getTracks().forEach(t => t.stop()); currentCamStream = null; }
  $('cam-video').srcObject = null;
  $('cam-capture-btn').disabled = true;
  $('cam-send-btn').disabled = true;
  $('cam-start-btn').textContent = 'Start Camera';
  $('cam-start-btn').onclick = startCamera;
}
$('cam-start-btn').addEventListener('click', startCamera);
$('cam-capture-btn').addEventListener('click', () => {
  const video = $('cam-video'), canvas = $('cam-canvas');
  canvas.width = video.videoWidth; canvas.height = video.videoHeight;
  canvas.getContext('2d').drawImage(video, 0, 0);
  $('cam-img').src = canvas.toDataURL('image/jpeg', 0.85);
  $('cam-preview').classList.remove('hidden');
  $('cam-send-btn').disabled = false;
});
$('cam-send-btn').addEventListener('click', () => {
  const dataUrl = $('cam-img').src;
  const prompt = $('cam-prompt').value.trim() || 'Describe this image in detail.';
  if (!dataUrl || dataUrl === window.location.href) return;
  pendingImageB64 = dataUrl;
  pendingImageName = 'camera-capture.jpg';
  imgPreviewThumb.src = dataUrl;
  imgPreviewName.textContent = 'Camera capture';
  imgPreviewBar.classList.remove('hidden');
  userInput.value = prompt;
  autoGrow(userInput);
  showPanel('chat');
  $('cam-preview').classList.add('hidden');
  stopCamera();
});

// ── OpenClaw Extensions ───────────────────────────────────────────────────
let activeCat = 'All';
let extSearch = '';

function renderExtCategories() {
  const container = $('ext-cats');
  container.innerHTML = '';
  ALL_CATS.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'cat-btn' + (cat === activeCat ? ' active' : '');
    const count = cat === 'All' ? EXTENSIONS.length : EXTENSIONS.filter(e => e.cat === cat).length;
    btn.textContent = cat + ' (' + count + ')';
    btn.addEventListener('click', () => { activeCat = cat; renderExtCategories(); renderExtGrid(); });
    container.appendChild(btn);
  });
}

function renderExtGrid() {
  const grid = $('ext-grid');
  const installed = getInstalled();
  const q = extSearch.toLowerCase();
  const visible = EXTENSIONS.filter(e =>
    (activeCat === 'All' || e.cat === activeCat) &&
    (!q || e.name.toLowerCase().includes(q) || e.desc.toLowerCase().includes(q) || e.cat.toLowerCase().includes(q))
  );
  grid.innerHTML = '';
  visible.forEach(ext => {
    const isInst = !!installed[ext.id];
    const card = document.createElement('div');
    card.className = 'ext-card' + (isInst ? ' installed' : '');
    card.innerHTML =
      '<div class="ext-card-top">' +
        '<span class="ext-card-name">' + escapeHtml(ext.name) + '</span>' +
        '<span class="ext-cat-tag">' + escapeHtml(ext.cat) + '</span>' +
      '</div>' +
      '<div class="ext-desc">' + escapeHtml(ext.desc) + '</div>' +
      '<div class="ext-card-actions">' +
        (ext.install
          ? '<button class="ext-install-btn' + (isInst ? ' installed' : '') + '">' + (isInst ? 'Installed' : 'Install') + '</button>'
          : '<span class="ext-no-cmd">Manual install</span>') +
        (ext.link ? '<a class="ext-link-btn" href="' + escapeHtml(ext.link) + '" target="_blank">Docs</a>' : '') +
      '</div>';
    if (ext.install) {
      card.querySelector('.ext-install-btn').addEventListener('click', e => {
        e.stopPropagation();
        extInstall(ext.id, ext.install);
      });
    }
    grid.appendChild(card);
  });
  if (visible.length === 0) {
    grid.innerHTML = '<div style="color:#555;padding:24px;text-align:center">No extensions match your search.</div>';
  }
}

function extInstall(id, cmd) {
  setInstalled(id, true);
  showPanel('terminal');
  termInput.value = cmd;
  runCommand();
  setTimeout(() => { if ($('panel-openclaw').classList.contains('active')) renderExtGrid(); }, 500);
}
window.extInstall = extInstall;

$('ext-search').addEventListener('input', e => { extSearch = e.target.value; renderExtGrid(); });

renderExtCategories();
renderExtGrid();

// ── Model Switcher ────────────────────────────────────────────────────────
const modelSelect = $('model-select');
const modelSwStatus = $('model-sw-status');

async function initModelSwitcher() {
  try {
    const r = await fetch('/api/models');
    const d = await r.json();
    // Set the dropdown to current active model
    if (d.active) {
      // Try exact match first
      let found = false;
      for (const opt of modelSelect.options) {
        if (opt.value === d.active) { opt.selected = true; found = true; break; }
      }
      // If not in list, add it
      if (!found && d.active) {
        const opt = document.createElement('option');
        opt.value = d.active;
        opt.textContent = d.active;
        opt.selected = true;
        modelSelect.insertBefore(opt, modelSelect.firstChild);
      }
      updateModelChips(d.active);
    }
    // Add any installed models not already in list
    if (d.models && d.models.length > 0) {
      const existing = new Set([...modelSelect.options].map(o => o.value));
      d.models.forEach(m => {
        if (!existing.has(m)) {
          const opt = document.createElement('option');
          opt.value = m; opt.textContent = m;
          modelSelect.appendChild(opt);
        }
      });
    }
  } catch (e) {}
}

function updateModelChips(name) {
  const chip = $('chat-model-chip');
  if (chip) chip.textContent = name;
  const badge = $('model-badge');
  if (badge) badge.textContent = name;
}

modelSelect.addEventListener('change', async () => {
  const model = modelSelect.value;
  modelSwStatus.style.color = '#fbbf24';
  modelSwStatus.textContent = 'Switching...';
  try {
    const r = await fetch('/api/set-model', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model })
    });
    const d = await r.json();
    if (d.ok) {
      modelSwStatus.style.color = '#34d399';
      modelSwStatus.textContent = 'Switched to ' + d.model;
      updateModelChips(d.model);
      setTimeout(() => { modelSwStatus.textContent = ''; }, 2500);
    } else {
      modelSwStatus.style.color = '#f87171';
      modelSwStatus.textContent = d.error || 'Error';
    }
  } catch (e) {
    modelSwStatus.style.color = '#f87171';
    modelSwStatus.textContent = 'Request failed';
  }
});

initModelSwitcher();

// ── Init log badge ────────────────────────────────────────────────────────
fetch('/api/log').then(r => r.json()).then(d => {
  logCount = (d.entries || []).length;
  const badge = $('log-count');
  if (badge) badge.textContent = logCount;
}).catch(() => {});
