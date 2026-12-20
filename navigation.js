(function () {
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));

  function initNavigation() {
    const nav = document.getElementById('main-nav');
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const links = $$('[data-nav]');

    function showSection(id) {
      $$('.page-section').forEach((s) => s.classList.remove('active'));
      const target = document.getElementById(id);
      if (target) target.classList.add('active');

      $$('.nav-link').forEach((l) => {
        l.classList.toggle('active', l.dataset.nav === id);
      });

      if (nav) nav.classList.remove('open');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      window.dispatchEvent(new CustomEvent('sectionchange', { detail: { id } }));
    }

    links.forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const id = link.dataset.nav;
        if (id) {
          history.pushState(null, '', `#${id}`);
          showSection(id);
        }
      });
    });

    if (mobileBtn && nav) {
      mobileBtn.addEventListener('click', () => {
        nav.classList.toggle('open');
      });
    }

    const hash = window.location.hash.slice(1) || 'home';
    showSection(hash);

    window.addEventListener('popstate', () => {
      const id = window.location.hash.slice(1) || 'home';
      showSection(id);
    });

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

  window.initNavigation = initNavigation;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNavigation);
  } else {
    initNavigation();
  }
})();
