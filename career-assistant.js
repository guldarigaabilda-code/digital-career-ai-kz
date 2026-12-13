import { $, $$ } from './utils.js';
import { getProfessions } from './professions.js';

const scoring = {
  interests: {
    coding: ['software-developer', 'devops-engineer', 'blockchain-developer'],
    data: ['data-analyst', 'data-scientist'],
    ai: ['ai-engineer', 'data-scientist'],
    security: ['cybersecurity-specialist'],
    design: ['ux-ui-designer'],
    cloud: ['cloud-engineer', 'devops-engineer'],
    marketing: ['digital-marketing-specialist'],
    blockchain: ['blockchain-developer']
  },
  skills: {
    logic: ['software-developer', 'ai-engineer', 'data-scientist', 'devops-engineer'],
    math: ['data-scientist', 'ai-engineer', 'data-analyst'],
    creativity: ['ux-ui-designer', 'digital-marketing-specialist'],
    communication: ['digital-marketing-specialist', 'data-analyst', 'ux-ui-designer'],
    systems: ['cloud-engineer', 'devops-engineer', 'cybersecurity-specialist'],
    learning: ['ai-engineer', 'software-developer', 'blockchain-developer']
  },
  activities: {
    build: ['software-developer', 'devops-engineer', 'blockchain-developer'],
    analyze: ['data-analyst', 'data-scientist', 'ai-engineer'],
    protect: ['cybersecurity-specialist'],
    design: ['ux-ui-designer'],
    automate: ['devops-engineer', 'cloud-engineer', 'ai-engineer'],
    grow: ['digital-marketing-specialist']
  }
};

export function initCareerAssistant() {
  let step = 1;
  const total = 5;
  const answers = { interests: [], skills: [], activity: null, env: null, exp: null };
  const steps = $$('.quiz-step');
  const prevBtn = $('#quiz-prev');
  const nextBtn = $('#quiz-next');
  const progress = $('#quiz-progress');
  const container = $('#quiz-container');
  const results = $('#quiz-results');
  const restart = $('#quiz-restart');

  function showStep(n) {
    steps.forEach(s => s.classList.toggle('hidden', Number(s.dataset.step) !== n));
    progress.textContent = `${n} / ${total} қадам`;
    prevBtn.disabled = n === 1;
    nextBtn.textContent = n === total ? 'Ұсыныстар алу' : 'Келесі';
  }

  function collectStep() {
    if (step === 1) answers.interests = $$('[data-group="interests"] input:checked').map(i => i.value);
    else if (step === 2) answers.skills = $$('[data-group="skills"] input:checked').map(i => i.value);
    else if (step === 3) { const r = $('[data-group="activities"] input:checked'); answers.activity = r ? r.value : null; }
    else if (step === 4) { const r = $('[data-group="environment"] input:checked'); answers.env = r ? r.value : null; }
    else if (step === 5) { const r = $('[data-group="experience"] input:checked'); answers.exp = r ? r.value : null; }
  }

  prevBtn?.addEventListener('click', () => { if (step > 1) { step--; showStep(step); } });
  nextBtn?.addEventListener('click', () => {
    collectStep();
    if (step < total) { step++; showStep(step); }
    else {
      const recs = computeRecommendations(answers);
      displayResults(recs);
      container.classList.add('hidden');
      results.classList.remove('hidden');
    }
  });
  restart?.addEventListener('click', () => {
    step = 1;
    answers.interests = []; answers.skills = []; answers.activity = null; answers.env = null; answers.exp = null;
    $$('#quiz-container input').forEach(i => { i.checked = false; });
    results.classList.add('hidden');
    container.classList.remove('hidden');
    showStep(1);
  });
  showStep(1);
}

function computeRecommendations(answers) {
  const scores = {};
  const professions = getProfessions();
  professions.forEach(p => { scores[p.id] = 0; });
  answers.interests.forEach(i => { (scoring.interests[i] || []).forEach(id => { scores[id] = (scores[id] || 0) + 25; }); });
  answers.skills.forEach(s => { (scoring.skills[s] || []).forEach(id => { scores[id] = (scores[id] || 0) + 15; }); });
  if (answers.activity) (scoring.activities[answers.activity] || []).forEach(id => { scores[id] = (scores[id] || 0) + 30; });
  if (answers.env === 'startup') ['software-developer', 'ai-engineer', 'blockchain-developer'].forEach(id => scores[id] += 5);
  if (answers.exp === 'beginner') ['software-developer', 'data-analyst', 'ux-ui-designer', 'digital-marketing-specialist'].forEach(id => scores[id] += 5);
  const ranked = Object.entries(scores)
    .map(([id, score]) => ({ profession: professions.find(x => x.id === id), score: Math.min(98, score) }))
    .filter(x => x.profession && x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
  if (ranked.length === 0 && professions.length) ranked.push({ profession: professions[0], score: 55 });
  return ranked;
}

function displayResults(recs) {
  const list = $('#recommendations-list');
  if (!list) return;
  list.innerHTML = recs.map(({ profession: p, score }) => `
    <div class="recommendation-card">
      <h4>${p.name} <span class="match-score">~${score}% сәйкестік</span></h4>
      <p><strong>Неге сәйкес:</strong> Таңдаған қызығушылықтарыңыз бен қалаулы әрекеттеріңізге негізделген.</p>
      <p><strong>Дамыту керек дағдылар:</strong> ${p.skills.slice(0, 4).join(', ')}</p>
      <p><strong>Ұсынылатын құралдар:</strong> ${p.tools.slice(0, 4).join(', ')}</p>
      <p><strong>Оқу жолы:</strong> ${p.education}</p>
      <p><strong>Мүмкіндіктер:</strong> ${p.opportunities}</p>
    </div>
  `).join('');
}
