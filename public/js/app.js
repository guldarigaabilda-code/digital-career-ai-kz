import { initTheme } from './theme.js';
import { initNavigation } from './navigation.js';
import { initProfessions } from './professions.js';
import { initAnalytics } from './analytics.js';
import { initCareerAssistant } from './career-assistant.js';
import { initChatbot } from './chatbot.js';
import { initNews } from './news.js';
import { initMultimedia } from './multimedia.js';

let analyticsLoaded = false;
let newsLoaded = false;

async function boot() {
  initTheme();
  initNavigation();

  // Icons
  if (window.lucide) lucide.createIcons();

  // Always needed
  await initProfessions();
  initCareerAssistant();
  initChatbot();
  initMultimedia();

  // Lazy section inits
  window.addEventListener('sectionchange', (e) => {
    const id = e.detail?.id;
    if (id === 'analytics' && !analyticsLoaded) {
      analyticsLoaded = true;
      initAnalytics();
    }
    if (id === 'news' && !newsLoaded) {
      newsLoaded = true;
      initNews();
    }
  });

  // If starting on analytics or news
  const hash = window.location.hash.slice(1);
  if (hash === 'analytics') {
    analyticsLoaded = true;
    initAnalytics();
  }
  if (hash === 'news') {
    newsLoaded = true;
    initNews();
  }
}

document.addEventListener('DOMContentLoaded', boot);
