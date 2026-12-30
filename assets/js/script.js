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

// Reveal section headings, content panels and cards as they enter the viewport.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduceMotion && 'IntersectionObserver' in window) {
  const revealItems = document.querySelectorAll(
    '.hero-copy, .hero-art, .network-panel, .section-heading, .about-grid, .info-card, .interest-card, .project-card, .learning-panel, .cert-item, .contact-shell'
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
    }, { threshold: 0.12, rootMargin: '0px 0px -38px 0px' });

    revealItems.forEach((item, index) => {
      item.classList.add('reveal-item');
      if (item.classList.contains('interest-card') || item.classList.contains('project-card') || item.classList.contains('cert-item')) {
        item.style.transitionDelay = `${Math.min(index % 4, 3) * 65}ms`;
      }
      revealObserver.observe(item);
    });
  }
}

// Highlight the navigation link for the section currently in view.
if ('IntersectionObserver' in window && navLinks) {
  const pageSections = document.querySelectorAll('main section[id]');
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const currentId = entry.target.id;
      navLinks.querySelectorAll('a').forEach((link) => {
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

// Optional, user-initiated signal crackle. Browsers block autoplay, so sound stays off
// until the visitor explicitly presses the sound button in the intro.
(() => {
  const soundButton = document.querySelector('#signal-sound-button');
  if (!soundButton) return;

  let audioContext = null;
  const playSignalSound = async () => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      soundButton.textContent = 'Sound is not supported in this browser';
      return;
    }

    try {
      if (!audioContext) audioContext = new AudioContextClass();
      if (audioContext.state === 'suspended') await audioContext.resume();
      const ctx = audioContext;
      const start = ctx.currentTime + 0.02;
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, start);
      master.gain.exponentialRampToValueAtTime(0.22, start + 0.025);
      master.gain.exponentialRampToValueAtTime(0.0001, start + 0.58);
      master.connect(ctx.destination);

      // Filtered noise creates a short, soft electrical crackle.
      const noiseLength = Math.floor(ctx.sampleRate * 0.42);
      const noiseBuffer = ctx.createBuffer(1, noiseLength, ctx.sampleRate);
      const noiseData = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseLength; i++) {
        const fade = 1 - (i / noiseLength);
        noiseData[i] = (Math.random() * 2 - 1) * fade * fade;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      const highPass = ctx.createBiquadFilter();
      highPass.type = 'highpass';
      highPass.frequency.setValueAtTime(650, start);
      const bandPass = ctx.createBiquadFilter();
      bandPass.type = 'bandpass';
      bandPass.frequency.setValueAtTime(1850, start);
      bandPass.Q.setValueAtTime(0.75, start);
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.0001, start);
      noiseGain.gain.exponentialRampToValueAtTime(0.22, start + 0.018);
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);
      noise.connect(highPass).connect(bandPass).connect(noiseGain).connect(master);
      noise.start(start);
      noise.stop(start + 0.30);

      // A descending electronic tone gives the crackle a recognisable signal sweep.
      const tone = ctx.createOscillator();
      tone.type = 'triangle';
      tone.frequency.setValueAtTime(1120, start);
      tone.frequency.exponentialRampToValueAtTime(230, start + 0.32);
      const toneGain = ctx.createGain();
      toneGain.gain.setValueAtTime(0.0001, start);
      toneGain.gain.exponentialRampToValueAtTime(0.10, start + 0.018);
      toneGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.36);
      tone.connect(toneGain).connect(master);
      tone.start(start);
      tone.stop(start + 0.38);

      // A restrained low pulse adds a little weight without becoming loud.
      const pulse = ctx.createOscillator();
      pulse.type = 'sine';
      pulse.frequency.setValueAtTime(150, start);
      pulse.frequency.exponentialRampToValueAtTime(72, start + 0.22);
      const pulseGain = ctx.createGain();
      pulseGain.gain.setValueAtTime(0.0001, start);
      pulseGain.gain.exponentialRampToValueAtTime(0.045, start + 0.02);
      pulseGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.25);
      pulse.connect(pulseGain).connect(master);
      pulse.start(start);
      pulse.stop(start + 0.27);

      soundButton.classList.add('is-played');
      soundButton.innerHTML = '<span aria-hidden="true">♫</span> Play signal sound again';
      soundButton.setAttribute('aria-label', 'Play signal sound effect again');
    } catch (error) {
      soundButton.textContent = 'Signal sound unavailable';
    }
  };

  soundButton.addEventListener('click', playSignalSound);
})();

// Cinematic signal intro: show once per tab session, with a skip control.
(() => {
  const intro = document.querySelector('#signal-intro');
  const skip = document.querySelector('#skip-intro');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!intro) return;

  let alreadySeen = false;
  try { alreadySeen = sessionStorage.getItem('andrew-portfolio-signal-intro-v2-seen') === 'yes'; } catch (_) {}
  if (alreadySeen || reducedMotion) {
    document.documentElement.classList.add('intro-seen');
    intro.remove();
    return;
  }

  document.body.classList.add('intro-running');
  let dismissed = false;
  const finishIntro = () => {
    if (dismissed) return;
    dismissed = true;
    try { sessionStorage.setItem('andrew-portfolio-signal-intro-v2-seen', 'yes'); } catch (_) {}
    document.body.classList.remove('intro-running');
    intro.classList.add('is-leaving');
    window.setTimeout(() => {
      document.documentElement.classList.add('intro-seen');
      intro.remove();
    }, 850);
  };
  skip?.addEventListener('click', finishIntro);
  window.setTimeout(finishIntro, 4200);
})();

// Animated starfield: slow drift, twinkling points, faint constellation links and
// occasional blue signal streaks. The fixed canvas remains behind the full page.
(() => {
  const canvas = document.querySelector('#signal-sky');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let stars = [];
  let links = [];
  let streaks = [];
  let frame = 0;
  let lastDraw = 0;
  let animationId = 0;
  let isSmall = window.matchMedia('(max-width: 700px)').matches;

  const random = (min, max) => min + Math.random() * (max - min);

  const resize = () => {
    isSmall = window.matchMedia('(max-width: 700px)').matches;
    dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = isSmall ? 58 : 142;
    stars = Array.from({ length: count }, () => ({
      x: random(0, width),
      y: random(0, height),
      radius: random(0.35, 1.35),
      alpha: random(0.22, 0.82),
      phase: random(0, Math.PI * 2),
      twinkle: random(0.012, 0.035),
      vx: random(-0.075, 0.075),
      vy: random(-0.055, 0.055),
      tint: Math.random() > 0.72 ? '116, 232, 255' : '177, 215, 255'
    }));

    links = [];
    const linkCount = isSmall ? 8 : 18;
    for (let i = 0; i < linkCount; i++) {
      const a = Math.floor(random(0, stars.length));
      let b = Math.floor(random(0, stars.length));
      if (a === b) b = (b + 1) % stars.length;
      links.push({ a, b, phase: random(0, Math.PI * 2) });
    }
    streaks = [];
    frame = 0;
    lastDraw = 0;
    draw(0, true);
  };

  const draw = (timestamp, staticPass = false) => {
    if (document.hidden) return;
    if (!staticPass && timestamp - lastDraw < 30) {
      animationId = window.requestAnimationFrame((time) => draw(time));
      return;
    }
    const delta = lastDraw ? Math.min((timestamp - lastDraw) / 16.67, 2) : 1;
    lastDraw = timestamp;
    ctx.clearRect(0, 0, width, height);

    // Very faint connection lines make the field feel like a quiet network map.
    links.forEach((link) => {
      const a = stars[link.a];
      const b = stars[link.b];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (distance > (isSmall ? 150 : 205)) return;
      const pulse = reducedMotion ? 0.07 : 0.045 + 0.045 * (0.5 + 0.5 * Math.sin(frame * 0.012 + link.phase));
      ctx.strokeStyle = `rgba(78, 163, 255, ${pulse})`;
      ctx.lineWidth = 0.55;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    });

    // Small blue-white stars drift gently and vary in brightness.
    stars.forEach((star) => {
      if (!reducedMotion) {
        star.x += star.vx * delta;
        star.y += star.vy * delta;
        if (star.x < -3) star.x = width + 3;
        if (star.x > width + 3) star.x = -3;
        if (star.y < -3) star.y = height + 3;
        if (star.y > height + 3) star.y = -3;
      }
      const glow = reducedMotion ? star.alpha : star.alpha * (0.62 + 0.38 * Math.sin(frame * star.twinkle + star.phase));
      ctx.beginPath();
      ctx.fillStyle = `rgba(${star.tint}, ${Math.max(0.08, glow)})`;
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      if (star.radius > 1.05) {
        ctx.shadowColor = 'rgba(73, 174, 255, .75)';
        ctx.shadowBlur = 7;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    if (!reducedMotion) {
      const spawnEvery = isSmall ? 320 : 235;
      if (frame % spawnEvery === 0 && streaks.length < (isSmall ? 1 : 2)) {
        const sx = random(width * 0.08, width * 0.82);
        const sy = random(height * 0.06, height * 0.72);
        const length = random(54, isSmall ? 82 : 126);
        const angle = random(-0.32, 0.22);
        streaks.push({ x: sx, y: sy, length, angle, speed: random(2.4, 3.8), life: 0, max: random(26, 42), bend: random(-8, 8) });
      }
      streaks = streaks.filter((streak) => streak.life < streak.max);
      streaks.forEach((streak) => {
        streak.life += delta;
        streak.x += Math.cos(streak.angle) * streak.speed * delta;
        streak.y += Math.sin(streak.angle) * streak.speed * delta;
        const fade = Math.min(1, streak.life / 5) * Math.max(0, 1 - streak.life / streak.max);
        const tailX = streak.x - Math.cos(streak.angle) * streak.length;
        const tailY = streak.y - Math.sin(streak.angle) * streak.length;
        const gradient = ctx.createLinearGradient(tailX, tailY, streak.x, streak.y);
        gradient.addColorStop(0, 'rgba(65, 146, 255, 0)');
        gradient.addColorStop(0.72, `rgba(73, 177, 255, ${fade * 0.34})`);
        gradient.addColorStop(1, `rgba(207, 246, 255, ${fade * 0.88})`);
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 1.2;
        ctx.shadowColor = 'rgba(75, 179, 255, .7)';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.quadraticCurveTo((tailX + streak.x) / 2, (tailY + streak.y) / 2 + streak.bend, streak.x, streak.y);
        ctx.stroke();
        ctx.shadowBlur = 0;
      });
      frame++;
    }

    if (!reducedMotion && !staticPass) animationId = window.requestAnimationFrame((time) => draw(time));
  };

  const start = () => {
    window.cancelAnimationFrame(animationId);
    if (!reducedMotion && !document.hidden) animationId = window.requestAnimationFrame((time) => draw(time));
  };

  resize();
  if (!reducedMotion) start();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) window.cancelAnimationFrame(animationId);
    else start();
  });
})();


// -----------------------------------------------------------------------------
// Portfolio CMS content loader
// The visual layout and animations remain in HTML/CSS/JS. Editable information
// lives in JSON files that Pages CMS can update through its forms.
// -----------------------------------------------------------------------------
(() => {
  const text = (value) => String(value ?? '');
  const escapeHtml = (value) => text(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const assetPath = (value) => {
    const valueText = text(value).trim();
    if (!valueText) return '';
    if (/^(https?:|data:|blob:)/i.test(valueText)) return valueText;
    return valueText.replace(/^\.\//, '').replace(/^\/+/, '');
  };
  const externalLink = (value) => {
    const url = text(value).trim();
    return /^https?:\/\//i.test(url) ? url : '';
  };
  const byOrder = (items) => [...(Array.isArray(items) ? items : [])].sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0));
  const setText = (selector, value) => {
    const element = document.querySelector(selector);
    if (element && value !== undefined && value !== null) element.textContent = text(value);
  };
  const loadJson = async (path, fallback) => {
    try {
      const response = await fetch(path, { cache: 'no-store' });
      if (!response.ok) return fallback;
      return await response.json();
    } catch (error) {
      // Keep the original HTML fallback when opened directly or when offline.
      return fallback;
    }
  };
  const revealNewItems = (container) => {
    if (!container) return;
    const items = container.querySelectorAll('.interest-card, .project-card, .cert-item, .skill-card, .experience-card, .update-card');
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      items.forEach((item) => item.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver((entries, activeObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          activeObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
    items.forEach((item) => {
      item.classList.add('reveal-item');
      observer.observe(item);
    });
  };
  const setOrHideLink = (element, url) => {
    if (!element) return;
    const safe = externalLink(url);
    if (safe) {
      element.href = safe;
      element.hidden = false;
    } else {
      element.hidden = true;
    }
  };

  const renderInterests = (items) => {
    const grid = document.querySelector('#interest-grid');
    if (!grid || !Array.isArray(items)) return;
    const visible = byOrder(items).filter((item) => item.visible !== false);
    grid.innerHTML = visible.map((item) => {
      const planned = text(item.status).toLowerCase() === 'planned';
      return `<article class="interest-card${planned ? ' interest-card-planned' : ''}">
        <span class="card-icon">${escapeHtml(item.icon || '⌁')}</span>
        ${planned ? '<span class="interest-status">PLANNED</span>' : ''}
        <h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description)}</p>
      </article>`;
    }).join('');
    revealNewItems(grid);
  };

  const statusClass = (status) => {
    const value = text(status).toLowerCase();
    if (value === 'planned') return 'status-planned';
    if (value === 'practice') return 'status-practice';
    if (value === 'completed') return 'status-complete';
    return 'status-progress';
  };
  const renderProjects = (items) => {
    const grid = document.querySelector('#project-grid');
    if (!grid || !Array.isArray(items)) return;
    const visible = byOrder(items).filter((item) => item.visible !== false);
    grid.innerHTML = visible.map((item) => {
      const tools = Array.isArray(item.tools) ? item.tools : [];
      const img = assetPath(item.image);
      const imageMarkup = img ? `<img class="project-cover" src="${escapeHtml(img)}" alt="${escapeHtml(item.title || 'Project image')}" loading="lazy">` : '';
      const links = [
        externalLink(item.repositoryUrl) ? `<a class="project-resource-link" href="${escapeHtml(externalLink(item.repositoryUrl))}" target="_blank" rel="noopener noreferrer">Source code ↗</a>` : '',
        externalLink(item.demoUrl) ? `<a class="project-resource-link" href="${escapeHtml(externalLink(item.demoUrl))}" target="_blank" rel="noopener noreferrer">Live demo ↗</a>` : '',
        item.documentation ? `<a class="project-resource-link" href="${escapeHtml(assetPath(item.documentation))}" target="_blank" rel="noopener noreferrer">Project document ↗</a>` : ''
      ].filter(Boolean).join('');
      return `<article class="project-card${item.featured ? ' project-featured' : ''}">
        <div class="project-topline"><span class="project-category">${escapeHtml(item.category)}</span><span class="project-status ${statusClass(item.status)}">${escapeHtml(item.status || 'In Progress')}</span></div>
        ${imageMarkup}<div class="project-icon">${escapeHtml(item.icon || '⌁')}</div>
        <h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description)}</p>
        <div class="project-tags">${tools.map((tool) => `<span>${escapeHtml(tool)}</span>`).join('')}</div>
        ${item.footnote ? `<p class="project-footnote">${escapeHtml(item.footnote)}</p>` : ''}
        ${links ? `<div class="project-resource-links">${links}</div>` : ''}
      </article>`;
    }).join('');
    revealNewItems(grid);
  };

  const renderCertificates = (items) => {
    const list = document.querySelector('#cert-list');
    if (!list || !Array.isArray(items)) return;
    list.innerHTML = byOrder(items).filter((item) => item.visible !== false).map((item) => {
      const file = assetPath(item.certificateFile);
      const image = assetPath(item.certificateImage);
      const proof = file ? `<a class="cert-proof-link" href="${escapeHtml(file)}" target="_blank" rel="noopener noreferrer">View certificate PDF ↗</a>` : (image ? `<a class="cert-proof-link" href="${escapeHtml(image)}" target="_blank" rel="noopener noreferrer">View certificate image ↗</a>` : '');
      const verification = externalLink(item.verificationUrl) ? `<a class="cert-proof-link" href="${escapeHtml(externalLink(item.verificationUrl))}" target="_blank" rel="noopener noreferrer">Verify credential ↗</a>` : '';
      return `<article class="cert-item">
        ${image ? `<a class="cert-thumb" href="${escapeHtml(image)}" target="_blank" rel="noopener noreferrer"><img src="${escapeHtml(image)}" alt="${escapeHtml(item.title || 'Certificate')}" loading="lazy"></a>` : '<div class="cert-symbol">✧</div>'}
        <div><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.issuer)}</p><span>${escapeHtml(item.issueDate)}</span>
        ${item.summary ? `<p class="cert-summary">${escapeHtml(item.summary)}</p>` : ''}
        ${item.credentialId ? `<small class="credential-id">Credential ID: ${escapeHtml(item.credentialId)}</small>` : ''}
        <div class="cert-proof-links">${proof}${verification}</div></div>
      </article>`;
    }).join('');
    revealNewItems(list);
  };

  const renderSkills = (items) => {
    const grid = document.querySelector('#skill-grid');
    if (!grid || !Array.isArray(items)) return;
    grid.innerHTML = byOrder(items).filter((item) => item.visible !== false).map((item) => `
      <article class="skill-card"><span class="skill-category">${escapeHtml(item.category)}</span><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.level || 'Foundational')}</p></article>
    `).join('');
    revealNewItems(grid);
  };

  const renderExperience = (items) => {
    const section = document.querySelector('#experience');
    const grid = document.querySelector('#experience-grid');
    const nav = document.querySelector('[data-dynamic-nav="experience"]');
    const visible = byOrder(items).filter((item) => item.visible !== false);
    if (!section || !grid || !visible.length) return;
    section.hidden = false;
    if (nav) nav.hidden = false;
    grid.innerHTML = visible.map((item) => `
      <article class="experience-card"><span class="skill-category">${escapeHtml(item.location || 'EXPERIENCE')}</span><h3>${escapeHtml(item.role)}</h3><p class="experience-organisation">${escapeHtml(item.organisation)}</p><p class="experience-dates">${escapeHtml(item.startDate)} — ${escapeHtml(item.current ? 'Present' : item.endDate)}</p><p>${escapeHtml(item.description)}</p>
      ${Array.isArray(item.achievements) && item.achievements.length ? `<ul>${item.achievements.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}</ul>` : ''}</article>
    `).join('');
    revealNewItems(grid);
  };

  const renderUpdates = (items) => {
    const section = document.querySelector('#updates');
    const grid = document.querySelector('#updates-grid');
    const nav = document.querySelector('[data-dynamic-nav="updates"]');
    const visible = byOrder(items).filter((item) => item.published === true);
    if (!section || !grid || !visible.length) return;
    section.hidden = false;
    if (nav) nav.hidden = false;
    grid.innerHTML = visible.map((item) => {
      const cover = assetPath(item.cover);
      const url = externalLink(item.externalUrl);
      return `<article class="update-card project-card">${cover ? `<img class="project-cover" src="${escapeHtml(cover)}" alt="${escapeHtml(item.title)}" loading="lazy">` : ''}<div class="project-topline"><span class="project-category">${escapeHtml(item.category || 'LEARNING UPDATE')}</span><span class="project-status status-progress">${escapeHtml(item.date)}</span></div><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.excerpt || '')}</p>${item.body ? `<p class="update-body">${escapeHtml(item.body)}</p>` : ''}${url ? `<a class="project-resource-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">Read more ↗</a>` : ''}</article>`;
    }).join('');
    revealNewItems(grid);
  };

  const hydrate = async () => {
    const [site, profile, contact, interests, projects, certifications, skills, experience, updates] = await Promise.all([
      loadJson('content/site.json', null),
      loadJson('content/profile.json', null),
      loadJson('content/contact.json', null),
      loadJson('content/interests.json', null),
      loadJson('content/projects.json', null),
      loadJson('content/certifications.json', null),
      loadJson('content/skills.json', null),
      loadJson('content/experience.json', null),
      loadJson('content/updates.json', null)
    ]);

    if (site) {
      if (site.siteTitle) { document.title = text(site.siteTitle); setText('#site-title', site.siteTitle); }
      const meta = document.querySelector('#site-description');
      if (meta && site.metaDescription) meta.setAttribute('content', text(site.metaDescription));
      setText('#footer-message', site.footerMessage);
      setText('#projects-intro', site.projectsIntro);
      setText('#projects-note', site.projectsNote);
      setText('#certifications-intro', site.certificationsIntro);
      setText('#certifications-note', site.certificationsNote);
      const saved = (() => { try { return localStorage.getItem('andrew-portfolio-theme'); } catch (_) { return null; } })();
      if (!saved && site.defaultTheme && typeof applyTheme === 'function') applyTheme(site.defaultTheme, false);
    }

    if (profile) {
      setText('#hero-eyebrow-text', profile.heroEyebrow);
      setText('#hero-title-line-one', profile.heroTitleLine1);
      setText('#hero-title-line-two', profile.heroTitleLine2);
      setText('#hero-description', profile.heroDescription);
      setText('#about-lead', profile.aboutLead);
      setText('#profile-programme', profile.programme);
      setText('#profile-institution', profile.institution);
      setText('#profile-approach', profile.currentApproach);
      setText('#learning-kicker', profile.learningKicker);
      setText('#learning-heading', profile.learningHeading);
      setText('#learning-description', profile.learningDescription);
      if (Array.isArray(profile.aboutParagraphs)) {
        const paragraphs = document.querySelector('#about-paragraphs');
        if (paragraphs) paragraphs.innerHTML = profile.aboutParagraphs.map((line) => `<p>${escapeHtml(line)}</p>`).join('');
      }
      const portrait = document.querySelector('#portrait-image');
      if (portrait && assetPath(profile.portraitImage)) portrait.src = assetPath(profile.portraitImage);
    }

    if (contact) {
      setText('#contact-note', contact.contactNote);
      setText('#contact-availability', contact.availabilityText);
      setOrHideLink(document.querySelector('#linkedin-contact'), contact.linkedIn);
      setOrHideLink(document.querySelector('#github-contact'), contact.github);
      const methods = document.querySelector('.contact-methods');
      const oldEmail = document.querySelector('#email-contact');
      if (oldEmail) oldEmail.remove();
      if (contact.email && methods) {
        const emailCard = document.createElement('a');
        emailCard.className = 'contact-method';
        emailCard.id = 'email-contact';
        emailCard.href = `mailto:${text(contact.email).replace(/[\r\n]/g, '')}`;
        emailCard.innerHTML = `<span class="contact-method-icon email-icon" aria-hidden="true">@</span><span class="contact-method-copy"><small>EMAIL</small><strong>${escapeHtml(contact.email)}</strong><em>Send an email enquiry.</em></span><span class="contact-arrow" aria-hidden="true">↗</span>`;
        methods.insertBefore(emailCard, methods.querySelector('.contact-note'));
      }
    }

    if (Array.isArray(interests)) renderInterests(interests);
    if (Array.isArray(projects)) renderProjects(projects);
    if (Array.isArray(certifications)) renderCertificates(certifications);
    if (Array.isArray(skills)) renderSkills(skills);
    if (Array.isArray(experience)) renderExperience(experience);
    if (Array.isArray(updates)) renderUpdates(updates);

    const skillsNav = document.querySelector('[data-dynamic-nav="skills"]');
    if (skillsNav && Array.isArray(skills) && skills.length) skillsNav.hidden = false;
  };

  hydrate().catch((error) => console.warn('Portfolio content could not be loaded; showing the built-in page content.', error));
})();
