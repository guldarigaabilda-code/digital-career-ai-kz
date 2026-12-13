import { $, loadJSON } from './utils.js';

let knowledge = null;
let mode = 'demo';
const history = [];

export async function initChatbot() {
  try {
    knowledge = await loadJSON('/data/chatbot-knowledge.json');
  } catch {
    knowledge = { default: 'Білім базасы қолжетімсіз.', responses: [] };
  }
  try {
    const res = await fetch('/api/health');
    const data = await res.json();
    if (data.mode === 'real-ai') {
      mode = 'real';
      const badge = $('#chat-mode-badge');
      if (badge) { badge.textContent = 'Нақты AI режимі'; badge.classList.add('real'); }
    }
  } catch {}
  const input = $('#chat-input');
  const sendBtn = $('#chat-send');
  function send() {
    const text = (input?.value || '').trim();
    if (!text) return;
    input.value = '';
    appendMessage('user', text);
    history.push({ role: 'user', content: text });
    processMessage(text);
  }
  sendBtn?.addEventListener('click', send);
  input?.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
  document.querySelectorAll('.quick-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const q = btn.dataset.q;
      if (q) { appendMessage('user', q); history.push({ role: 'user', content: q }); processMessage(q); }
    });
  });
}

function appendMessage(role, text) {
  const container = $('#chat-messages');
  if (!container) return;
  const div = document.createElement('div');
  div.className = `chat-msg ${role}`;
  div.innerHTML = `<div class="msg-avatar">${role === 'user' ? 'Сіз' : 'AI'}</div><div class="msg-content">${formatText(text)}</div>`;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function formatText(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');
}

function showLoading() {
  const container = $('#chat-messages');
  const div = document.createElement('div');
  div.className = 'chat-msg assistant';
  div.id = 'chat-loading-msg';
  div.innerHTML = `<div class="msg-avatar">AI</div><div class="msg-content"><div class="chat-loading"><span></span><span></span><span></span></div></div>`;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function removeLoading() { document.getElementById('chat-loading-msg')?.remove(); }

async function processMessage(text) {
  const status = $('#chat-status');
  showLoading();
  if (status) status.textContent = 'Ойлануда...';
  try {
    if (mode === 'real') {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history.slice(-10) })
      });
      const data = await res.json();
      removeLoading();
      if (data.reply) {
        appendMessage('assistant', data.reply);
        history.push({ role: 'assistant', content: data.reply });
      } else if (data.demo) {
        mode = 'demo';
        const badge = $('#chat-mode-badge');
        if (badge) { badge.textContent = 'Демо режим'; badge.classList.remove('real'); }
        const answer = getDemoAnswer(text);
        appendMessage('assistant', answer);
        history.push({ role: 'assistant', content: answer });
      } else {
        appendMessage('assistant', data.error || 'Кешіріңіз, қате орын алды. Қайта көріңіз.');
      }
    } else {
      await new Promise(r => setTimeout(r, 400 + Math.random() * 600));
      removeLoading();
      const answer = getDemoAnswer(text);
      appendMessage('assistant', answer);
      history.push({ role: 'assistant', content: answer });
    }
  } catch (err) {
    removeLoading();
    appendMessage('assistant', 'Байланыс қатесі. Желіні тексеріп, қайта көріңіз.');
  }
  if (status) status.textContent = '';
}

function getDemoAnswer(text) {
  const lower = text.toLowerCase();
  if (!knowledge?.responses) return knowledge?.default || 'Цифрлық мансап туралы сұрақтарға көмектесе аламын.';
  for (const item of knowledge.responses) {
    if (item.keywords.some(k => lower.includes(k))) return item.answer;
  }
  return knowledge.default;
}
