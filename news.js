import { $, $$, debounce, formatDate } from './utils.js';

let allNews = [];

export async function initNews() {
  await loadNews();
  bindControls();
}

async function loadNews() {
  const grid = $('#news-grid');
  const status = $('#news-status');
  if (status) status.textContent = 'Жаңалықтар жүктелуде...';
  if (grid) grid.innerHTML = '';
  try {
    const res = await fetch('/api/news');
    const data = await res.json();
    allNews = data.items || [];
    if (status) {
      status.textContent = data.mode === 'live'
        ? `${allNews.length} мақала көрсетілуде (${data.cached ? 'кэш' : 'жаңа'}). Дереккөздерге сілтемелер бар.`
        : `Демонстрациялық мақалалар (${allNews.length}). Тікелей ленталар қолжетімсіз — сілтемелер нақты дереккөздерге бағытталған.`;
    }
    renderNews(allNews);
  } catch (err) {
    if (status) status.textContent = 'Жаңалықтарды жүктеу сәтсіз. Офлайн нұсқа көрсетілуде.';
    allNews = getOfflineFallback();
    renderNews(allNews);
  }
}

function renderNews(items) {
  const grid = $('#news-grid');
  if (!grid) return;
  if (!items.length) {
    grid.innerHTML = '<p style="color:var(--text-muted)">Сүзгілерге сәйкес мақала жоқ.</p>';
    return;
  }
  grid.innerHTML = items.map(item => `
    <article class="news-card glass">
      <span class="news-cat">${item.category || 'Технология'}</span>
      <h3><a href="${item.link}" target="_blank" rel="noopener noreferrer">${item.title}</a></h3>
      <p class="news-summary">${item.summary || ''}</p>
      <div class="news-meta">
        <span>${item.source || 'Дереккөз'}</span>
        <span>${formatDate(item.date)}</span>
      </div>
    </article>
  `).join('');
}

function bindControls() {
  const search = $('#news-search');
  const cat = $('#news-category');
  const refresh = $('#news-refresh');
  const apply = debounce(() => {
    let list = [...allNews];
    const q = (search?.value || '').toLowerCase().trim();
    if (q) list = list.filter(n => (n.title + n.summary).toLowerCase().includes(q));
    if (cat?.value && cat.value !== 'all') list = list.filter(n => n.category === cat.value);
    renderNews(list);
  }, 200);
  search?.addEventListener('input', apply);
  cat?.addEventListener('change', apply);
  refresh?.addEventListener('click', () => loadNews());
}

function getOfflineFallback() {
  return [{
    title: 'Future of Jobs AI және деректер дағдыларына назар аударады',
    summary: 'Ашық есептер AI, деректер және киберқауіпсіздік құзыреттеріне сұраныстың күшті өсуін көрсетуде.',
    link: 'https://www.weforum.org/publications/the-future-of-jobs-report-2023/',
    date: '2023-05-01',
    source: 'World Economic Forum',
    category: 'Labor Market'
  }];
}
