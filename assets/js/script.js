// Mobile navigation
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');

if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.textContent = isOpen ? '×' : '☰';
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.textContent = '☰';
    });
  });
}

// Keep the footer year current.
const yearElement = document.querySelector('#year');
if (yearElement) yearElement.textContent = new Date().getFullYear();

// Reveal sections and cards gently as they enter the viewport.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduceMotion && 'IntersectionObserver' in window) {
  const revealItems = document.querySelectorAll(
    '.about-grid, .info-card, .network-panel, .interest-card, .project-card, .learning-panel, .cert-item, .contact-box'
  );

  if (revealItems.length) {
    document.documentElement.classList.add('motion-ready');
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });

    revealItems.forEach((item) => {
      item.classList.add('reveal-item');
      revealObserver.observe(item);
    });
  }
}

// Highlight the navigation link for the section currently in view.
if ('IntersectionObserver' in window) {
  const pageSections = document.querySelectorAll('main section[id]');
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const currentId = entry.target.id;
      navLinks?.querySelectorAll('a').forEach((link) => {
        const isCurrent = link.getAttribute('href') === `#${currentId}`;
        link.classList.toggle('active', isCurrent);
        if (isCurrent) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-30% 0px -60% 0px', threshold: 0 });

  pageSections.forEach((section) => sectionObserver.observe(section));
}


// Theme switching: blue is the default; the selected theme is remembered on this device.
const themeRoot = document.documentElement;
const themeOptions = document.querySelectorAll('[data-theme-choice]');
const availableThemes = new Set(['blue', 'dark', 'light']);

function applyTheme(theme, persist = true) {
  const nextTheme = availableThemes.has(theme) ? theme : 'blue';
  themeRoot.dataset.theme = nextTheme;
  themeOptions.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.themeChoice === nextTheme));
  });
  if (persist) {
    try { localStorage.setItem('andrew-portfolio-theme', nextTheme); } catch (_) { /* Storage may be disabled. */ }
  }
}

let savedTheme = 'blue';
try {
  const storedTheme = localStorage.getItem('andrew-portfolio-theme');
  if (storedTheme && availableThemes.has(storedTheme)) savedTheme = storedTheme;
} catch (_) { /* The default blue theme remains available without storage. */ }
applyTheme(savedTheme, false);
themeOptions.forEach((button) => {
  button.addEventListener('click', () => applyTheme(button.dataset.themeChoice));
});

// A slim reading-progress indicator adds orientation while scrolling through the page.
const progressFill = document.querySelector('.scroll-progress span');
function updateScrollProgress() {
  if (!progressFill) return;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
  progressFill.style.transform = `scaleX(${progress})`;
}
window.addEventListener('scroll', updateScrollProgress, { passive: true });
window.addEventListener('resize', updateScrollProgress);
updateScrollProgress();
