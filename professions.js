import { $, $$, loadJSON, demandClass, debounce } from './utils.js';

let allProfessions = [];
let filtered = [];

export async function initProfessions() {
  try {
    allProfessions = await loadJSON('/data/professions.json');
  } catch (e) {
    console.error(e);
    allProfessions = [];
  }
  renderFeatured();
  renderGrid(allProfessions);
  bindControls();
  bindModal();
}

function renderFeatured() {
  const container = $('#featured-professions');
  if (!container) return;
  const featured = allProfessions.slice(0, 4);
  container.innerHTML = featured.map(p => cardHTML(p)).join('');
  container.querySelectorAll('[data-id]').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.dataset.id));
  });
}

function cardHTML(p) {
  return `
    <article class="profession-card glass">
      <div class="card-icon"><i data-lucide="${p.icon || 'briefcase'}"></i></div>
      <h3>${p.name}</h3>
      <span class="demand-badge ${demandClass(p.demand)}">${p.demand} сұраныс</span>
      <p class="card-desc">${p.shortDesc}</p>
      <div class="card-actions">
        <button class="btn btn-outline btn-sm" data-id="${p.id}">Толығырақ</button>
      </div>
    </article>
  `;
}

function renderGrid(list) {
  const grid = $('#professions-grid');
  const empty = $('#professions-empty');
  if (!grid) return;
  filtered = list;
  if (list.length === 0) {
    grid.innerHTML = '';
    empty?.classList.remove('hidden');
    return;
  }
  empty?.classList.add('hidden');
  grid.innerHTML = list.map(p => cardHTML(p)).join('');
  if (window.lucide) lucide.createIcons();
  grid.querySelectorAll('[data-id]').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.dataset.id));
  });
}

function bindControls() {
  const search = $('#profession-search');
  const cat = $('#filter-category');
  const demand = $('#filter-demand');
  const sort = $('#sort-professions');
  const apply = debounce(() => {
    let list = [...allProfessions];
    const q = (search?.value || '').toLowerCase().trim();
    if (q) list = list.filter(p => p.name.toLowerCase().includes(q) || p.shortDesc.toLowerCase().includes(q));
    if (cat?.value && cat.value !== 'all') list = list.filter(p => p.category === cat.value);
    if (demand?.value && demand.value !== 'all') list = list.filter(p => p.demand === demand.value);
    const s = sort?.value || 'name-asc';
    if (s === 'name-asc') list.sort((a, b) => a.name.localeCompare(b.name, 'kk'));
    else if (s === 'name-desc') list.sort((a, b) => b.name.localeCompare(a.name, 'kk'));
    else if (s === 'demand-desc') {
      const order = { 'Өте жоғары': 3, 'Жоғары': 2, 'Орташа': 1 };
      list.sort((a, b) => (order[b.demand] || 0) - (order[a.demand] || 0));
    }
    renderGrid(list);
  }, 180);
  [search, cat, demand, sort].forEach(el => {
    if (el) el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', apply);
  });
}

function bindModal() {
  const modal = $('#profession-modal');
  const closeBtn = $('#modal-close');
  const backdrop = modal?.querySelector('.modal-backdrop');
  function close() { modal?.classList.remove('open'); }
  closeBtn?.addEventListener('click', close);
  backdrop?.addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}

function openModal(id) {
  const p = allProfessions.find(x => x.id === id);
  if (!p) return;
  const body = $('#modal-body');
  if (!body) return;
  body.innerHTML = `
    <h2>${p.name}</h2>
    <div class="meta-row">
      <span class="demand-badge ${demandClass(p.demand)}">${p.demand} сұраныс</span>
      <span class="demand-badge" style="background:rgba(124,58,237,0.2);color:#a78bfa">${p.category}</span>
      <span class="demand-badge" style="background:rgba(6,182,212,0.15);color:#22d3ee">${p.trend}</span>
    </div>
    <p style="color:var(--text-secondary);margin-bottom:1.25rem">${p.description}</p>
    <section><h4>Негізгі міндеттер</h4><ul>${p.responsibilities.map(r => `<li>${r}</li>`).join('')}</ul></section>
    <section><h4>Қажетті техникалық дағдылар</h4><ul>${p.skills.map(s => `<li>${s}</li>`).join('')}</ul></section>
    <section><h4>Ұсынылатын тілдер мен құралдар</h4><ul>${p.tools.map(t => `<li>${t}</li>`).join('')}</ul></section>
    <section><h4>Білім және оқу</h4><p style="color:var(--text-secondary);font-size:0.9rem">${p.education}</p></section>
    <section><h4>Мансап мүмкіндіктері</h4><p style="color:var(--text-secondary);font-size:0.9rem">${p.opportunities}</p></section>
  `;
  $('#profession-modal')?.classList.add('open');
  if (window.lucide) lucide.createIcons();
}

export function getProfessions() { return allProfessions; }
