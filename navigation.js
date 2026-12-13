import { $$ } from './utils.js';

export function initNavigation() {
  const nav = document.getElementById('main-nav');
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const links = $$('[data-nav]');

  function showSection(id) {
    $$('.page-section').forEach(s => s.classList.remove('active'));
    const target = document.getElementById(id);
    if (target) target.classList.add('active');

    $$('.nav-link').forEach(l => {
      l.classList.toggle('active', l.dataset.nav === id);
    });

    // Close mobile menu
    if (nav) nav.classList.remove('open');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Dispatch event for lazy init
    window.dispatchEvent(new CustomEvent('sectionchange', { detail: { id } }));
  }

  links.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const id = link.dataset.nav;
      if (id) {
        history.pushState(null, '', `#${id}`);
        showSection(id);
      }
    });
  });

  if (mobileBtn) {
    mobileBtn.addEventListener('click', () => {
      nav.classList.toggle('open');
    });
  }

  // Handle initial hash
  const hash = window.location.hash.slice(1) || 'home';
  showSection(hash);

  window.addEventListener('popstate', () => {
    const id = window.location.hash.slice(1) || 'home';
    showSection(id);
  });

  // Back to top
  const backBtn = document.getElementById('back-to-top');
  if (backBtn) {
    window.addEventListener('scroll', () => {
      backBtn.classList.toggle('visible', window.scrollY > 400);
    });
    backBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}
