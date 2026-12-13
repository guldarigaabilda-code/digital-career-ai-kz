import { $, $$, loadJSON, debounce } from './utils.js';

let tableData = [];
let charts = {};

export async function initAnalytics() {
  let data;
  try {
    data = await loadJSON('/data/analytics-demo.json');
  } catch (e) {
    console.error(e);
    return;
  }

  // Stats
  const s = data.stats;
  if ($('#stat-professions')) $('#stat-professions').textContent = s.professionsAnalyzed;
  if ($('#stat-top')) $('#stat-top').textContent = s.mostDemanded;
  if ($('#stat-skill')) $('#stat-skill').textContent = s.topSkill;
  if ($('#stat-trend')) $('#stat-trend').textContent = '↑ ' + s.overallTrend;

  // Charts
  createCharts(data);

  // Table
  tableData = data.table || [];
  renderTable(tableData);
  bindTableControls();
}

function createCharts(data) {
  const isDark = !document.documentElement.getAttribute('data-theme');
  const textColor = isDark ? '#94a3b8' : '#475569';
  const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';

  Chart.defaults.color = textColor;
  Chart.defaults.borderColor = gridColor;
  Chart.defaults.font.family = "'Inter', system-ui, sans-serif";

  // Bar
  const barCtx = $('#chart-bar');
  if (barCtx) {
    charts.bar = new Chart(barCtx, {
      type: 'bar',
      data: {
        labels: data.demandByProfession.labels,
        datasets: [{
          label: 'Салыстырмалы сұраныс',
          data: data.demandByProfession.values,
          backgroundColor: 'rgba(124, 58, 237, 0.7)',
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, max: 100 },
          x: { ticks: { maxRotation: 45, minRotation: 45, font: { size: 10 } } }
        }
      }
    });
  }

  // Line
  const lineCtx = $('#chart-line');
  if (lineCtx) {
    const colors = ['#7c3aed', '#06b6d4', '#10b981'];
    charts.line = new Chart(lineCtx, {
      type: 'line',
      data: {
        labels: data.trendOverTime.labels,
        datasets: data.trendOverTime.datasets.map((ds, i) => ({
          label: ds.label,
          data: ds.data,
          borderColor: colors[i],
          backgroundColor: colors[i] + '33',
          tension: 0.3,
          fill: false
        }))
      },
      options: {
        responsive: true,
        plugins: { legend: { position: 'bottom' } },
        scales: { y: { beginAtZero: true, max: 100 } }
      }
    });
  }

  // Doughnut
  const doughCtx = $('#chart-doughnut');
  if (doughCtx) {
    charts.doughnut = new Chart(doughCtx, {
      type: 'doughnut',
      data: {
        labels: data.categories.labels,
        datasets: [{
          data: data.categories.values,
          backgroundColor: ['#7c3aed', '#06b6d4', '#ef4444', '#10b981', '#f59e0b', '#ec4899']
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { position: 'bottom' } }
      }
    });
  }

  // Skills
  const skillsCtx = $('#chart-skills');
  if (skillsCtx) {
    charts.skills = new Chart(skillsCtx, {
      type: 'bar',
      data: {
        labels: data.skillsImportance.labels,
        datasets: [{
          label: 'Importance',
          data: data.skillsImportance.values,
          backgroundColor: 'rgba(6, 182, 212, 0.7)',
          borderRadius: 6
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        plugins: { legend: { display: false } },
        scales: { x: { beginAtZero: true, max: 100 } }
      }
    });
  }
}

function renderTable(rows) {
  const tbody = $('#analytics-tbody');
  if (!tbody) return;
  tbody.innerHTML = rows.map(r => `
    <tr>
      <td>${r.profession}</td>
      <td>${r.industry}</td>
      <td>${r.skills}</td>
      <td><span class="demand-badge ${r.demand.toLowerCase().replace(' ', '-')}">${r.demand}</span></td>
      <td>${r.trend}</td>
      <td>${r.region}</td>
    </tr>
  `).join('');
}

function bindTableControls() {
  const search = $('#table-search');
  const headers = $$('#analytics-table th[data-sort]');

  const applySearch = debounce(() => {
    const q = (search?.value || '').toLowerCase();
    const filtered = tableData.filter(r =>
      Object.values(r).some(v => String(v).toLowerCase().includes(q))
    );
    renderTable(filtered);
  }, 180);

  search?.addEventListener('input', applySearch);

  let sortKey = null;
  let sortAsc = true;

  headers.forEach(th => {
    th.addEventListener('click', () => {
      const key = th.dataset.sort;
      if (sortKey === key) sortAsc = !sortAsc;
      else { sortKey = key; sortAsc = true; }

      const sorted = [...tableData].sort((a, b) => {
        const va = a[key] || '';
        const vb = b[key] || '';
        return sortAsc ? String(va).localeCompare(String(vb)) : String(vb).localeCompare(String(va));
      });
      renderTable(sorted);
    });
  });
}
