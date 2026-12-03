'use strict';

/* =========================================================
   Utility: reduced motion check
========================================================= */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================
   Theme Toggle (Dark / Light)
   Note: state is session-only (no persistence) — resets to
   dark on reload. Trivial to persist with localStorage once
   this is hosted on your own domain, if you want that later.
========================================================= */
(function initThemeToggle() {
  const toggle = document.getElementById('themeToggle');
  if (!toggle) return;
  const html = document.documentElement;

  function setTheme(mode) {
    if (mode === 'light') {
      html.setAttribute('data-theme', 'light');
      toggle.setAttribute('aria-pressed', 'true');
      toggle.setAttribute('aria-label', 'Switch to dark mode');
    } else {
      html.removeAttribute('data-theme');
      toggle.setAttribute('aria-pressed', 'false');
      toggle.setAttribute('aria-label', 'Switch to light mode');
    }
  }

  toggle.addEventListener('click', () => {
    const isLight = html.getAttribute('data-theme') === 'light';
    setTheme(isLight ? 'dark' : 'light');
  });
})();

/* =========================================================
   Loading Screen
========================================================= */
window.addEventListener('load', () => {
  const loader = document.getElementById('loader');
  setTimeout(() => {
    loader.classList.add('hidden');
    runScrambleReveal();
    runHeroEntrance();
  }, 600);
});

/* =========================================================
   GSAP Hero Entrance — staggered reveal of hero text block
========================================================= */
function runHeroEntrance() {
  const targets = document.querySelectorAll('.hero-anim');
  if (!targets.length) return;

  if (prefersReducedMotion || !window.gsap) {
    // Fallback: just make everything visible immediately
    targets.forEach(el => { el.style.opacity = '1'; el.style.transform = 'none'; });
    return;
  }

  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .to(targets, {
      opacity: 1,
      y: 0,
      duration: 0.85,
      stagger: 0.12
    }, 0.1);
}

/* =========================================================
   Text Scramble Reveal — hero name
========================================================= */
const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ!<>-_\\/[]{}—=+*^?#________';

class TextScramble {
  constructor(el) {
    this.el = el;
    this.frame = 0;
    this.frameRequest = null;
  }
  setText(newText) {
    const oldText = this.el.dataset.currentText || '';
    const length = Math.max(oldText.length, newText.length);
    const queue = [];
    for (let i = 0; i < length; i++) {
      const from = oldText[i] || '';
      const to = newText[i] || '';
      const start = Math.floor(Math.random() * 20);
      const end = start + Math.floor(Math.random() * 20) + 20;
      queue.push({ from, to, start, end });
    }
    cancelAnimationFrame(this.frameRequest);
    this.frame = 0;
    this.queue = queue;
    this.el.dataset.currentText = newText;
    return new Promise(resolve => { this.resolve = resolve; this.update(); });
  }
  update() {
    let output = '';
    let complete = 0;
    for (let i = 0; i < this.queue.length; i++) {
      let { from, to, start, end, char } = this.queue[i];
      if (this.frame >= end) {
        complete++;
        output += to;
      } else if (this.frame >= start) {
        if (!char || Math.random() < 0.28) {
          char = to === ' ' ? ' ' : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
          this.queue[i].char = char;
        }
        output += `<span class="scramble-char">${char}</span>`;
      } else {
        output += from;
      }
    }
    this.el.innerHTML = output;
    if (complete === this.queue.length) {
      this.resolve();
    } else {
      this.frameRequest = requestAnimationFrame(() => { this.frame++; this.update(); });
    }
  }
}

function runScrambleReveal() {
  const el = document.getElementById('scrambleName');
  if (!el) return;
  if (prefersReducedMotion) return; // keep static text, already correct
  const target = el.dataset.text || el.textContent;
  const fx = new TextScramble(el);
  el.dataset.currentText = '';
  fx.setText(target);
}

/* =========================================================
   AOS Init
========================================================= */
if (window.AOS) {
  AOS.init({
    duration: 800,
    easing: 'ease-out-cubic',
    once: true,
    offset: 60,
    disable: prefersReducedMotion
  });
}

/* =========================================================
   Typed.js — rotating skills text
========================================================= */
if (window.Typed && document.getElementById('typed-text')) {
  new Typed('#typed-text', {
    strings: ['Manual Testing', 'Automation Testing', 'API Testing', 'Selenium', 'Playwright', 'Java'],
    typeSpeed: 55,
    backSpeed: 30,
    backDelay: 1400,
    startDelay: 300,
    loop: true,
    smartBackspace: true
  });
}

/* =========================================================
   Vanilla-Tilt Init
========================================================= */
if (window.VanillaTilt) {
  VanillaTilt.init(document.querySelectorAll('[data-tilt]'), {
    max: 10,
    speed: 400,
    glare: true,
    'max-glare': 0.15,
    scale: 1.03
  });

  const tiltPhoto = document.getElementById('tiltPhoto');
  if (tiltPhoto) {
    VanillaTilt.init(tiltPhoto, { max: 14, speed: 400, glare: true, 'max-glare': 0.2 });
  }
}

/* =========================================================
   Scroll Progress Bar
========================================================= */
const scrollProgress = document.getElementById('scrollProgress');
function updateScrollProgress() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  scrollProgress.style.width = pct + '%';
}

/* =========================================================
   Navbar background on scroll + active link highlighting
========================================================= */
const navbar = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-link');
const dotNavLinks = document.querySelectorAll('.dot-nav-link');
const sections = document.querySelectorAll('section[id], header[id]');
const backToTop = document.getElementById('backToTop');

function onScroll() {
  updateScrollProgress();

  navbar.classList.toggle('scrolled', window.scrollY > 40);

  // back to top visibility
  if (window.scrollY > 500) {
    backToTop.classList.add('show');
  } else {
    backToTop.classList.remove('show');
  }

  // active section highlighting
  let current = sections[0].id;
  const scrollPos = window.scrollY + window.innerHeight * 0.35;
  sections.forEach(sec => {
    if (scrollPos >= sec.offsetTop) current = sec.id;
  });
  navLinks.forEach(link => {
    link.classList.toggle('active', link.dataset.section === current);
  });
  dotNavLinks.forEach(link => {
    link.classList.toggle('active', link.dataset.section === current);
  });
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* =========================================================
   Mobile hamburger menu
========================================================= */
const hamburger = document.getElementById('hamburger');
const navLinksList = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  const isOpen = navLinksList.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', isOpen);
});

navLinksList.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinksList.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  });
});

/* =========================================================
   Back to top
========================================================= */
backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
});

/* =========================================================
   Section Title Mask Reveal
========================================================= */
const revealTargets = document.querySelectorAll('.section-title, .section-divider');
if (!prefersReducedMotion && window.IntersectionObserver) {
  // Opt these elements into the hidden starting state only now that JS is
  // confirmed running — if anything below fails, they're already visible
  // by default from CSS, so nothing ever gets stuck invisible.
  revealTargets.forEach(el => el.classList.add('reveal-init'));

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });
  revealTargets.forEach(el => revealObserver.observe(el));

  // Safety net: force-reveal anything still hidden after 4s
  // (covers edge cases like elements that never intersect).
  setTimeout(() => {
    revealTargets.forEach(el => el.classList.add('in-view'));
  }, 4000);
}

/* =========================================================
   Animated Counters (About stats)
========================================================= */
const counters = document.querySelectorAll('.stat-number');
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 1400;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    counterObserver.unobserve(el);
  });
}, { threshold: 0.5 });

counters.forEach(c => counterObserver.observe(c));

/* =========================================================
   Skill card stagger index (for float animation delay)
========================================================= */
document.querySelectorAll('.skills-grid').forEach(grid => {
  Array.from(grid.children).forEach((card, i) => {
    card.style.setProperty('--i', i % 6);
  });
});

/* =========================================================
   Cursor Glow (desktop only)
========================================================= */
const cursorGlow = document.getElementById('cursorGlow');
const isDesktopHover = window.matchMedia('(hover: hover)').matches && window.innerWidth > 900;

if (cursorGlow && isDesktopHover && !prefersReducedMotion) {
  window.addEventListener('mousemove', (e) => {
    cursorGlow.style.left = e.clientX + 'px';
    cursorGlow.style.top = e.clientY + 'px';
  }, { passive: true });
} else {
  document.body.classList.add('no-cursor');
}

/* =========================================================
   Custom Cursor — dot (instant) + ring (lagging follower)
========================================================= */
if (isDesktopHover && !prefersReducedMotion) {
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  let mouseX = -100, mouseY = -100;
  let ringX = -100, ringY = -100;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX; mouseY = e.clientY;
    dot.style.left = mouseX + 'px';
    dot.style.top = mouseY + 'px';
  }, { passive: true });

  function animateRing() {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    ring.style.left = ringX + 'px';
    ring.style.top = ringY + 'px';
    requestAnimationFrame(animateRing);
  }
  animateRing();

  document.querySelectorAll('a, button, [data-tilt], input, textarea').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('active'));
    el.addEventListener('mouseleave', () => ring.classList.remove('active'));
  });

  document.addEventListener('mouseleave', () => { dot.style.opacity = '0'; ring.style.opacity = '0'; });
  document.addEventListener('mouseenter', () => { dot.style.opacity = '1'; ring.style.opacity = '1'; });
}

/* =========================================================
   Mouse spotlight / parallax on hero blobs
========================================================= */
const heroEl = document.getElementById('hero');
const blobs = document.querySelectorAll('.gradient-blob');
if (heroEl && !prefersReducedMotion) {
  heroEl.addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 30;
    const y = (e.clientY / window.innerHeight - 0.5) * 30;
    blobs.forEach((blob, i) => {
      const factor = i % 2 === 0 ? 1 : -1;
      blob.style.transform = `translate(${x * factor}px, ${y * factor}px)`;
    });
  }, { passive: true });
}

/* =========================================================
   Lightweight Particles (Canvas) — no external particle lib needed
========================================================= */
(function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  let w, h;

  function resize() {
    w = canvas.width = canvas.offsetWidth;
    h = canvas.height = canvas.offsetHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  const count = prefersReducedMotion ? 0 : Math.min(60, Math.floor((w * h) / 22000));
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.6 + 0.6,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      c: Math.random() > 0.5 ? '56,189,248' : '59,110,246',
      a: Math.random() * 0.5 + 0.15
    });
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.c},${p.a})`;
      ctx.fill();
    });
    if (!prefersReducedMotion) requestAnimationFrame(draw);
  }
  draw();
})();

/* =========================================================
   Site-Wide Starfield (fixed, behind everything)
========================================================= */
(function initStarfield() {
  const canvas = document.getElementById('starfield-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let stars = [];
  let w, h;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function buildStars() {
    const area = w * h;
    const count = Math.min(220, Math.floor(area / 9000));
    stars = [];
    for (let i = 0; i < count; i++) {
      const isAccent = Math.random() < 0.12;
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.3 + 0.4,
        baseAlpha: Math.random() * 0.5 + 0.25,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.015 + 0.006,
        c: isAccent ? (Math.random() > 0.5 ? '56,189,248' : '59,110,246') : '255,255,255'
      });
    }
  }

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildStars();
  }

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 200);
  });
  resize();

  if (prefersReducedMotion) {
    // Single static render — no animation loop.
    ctx.clearRect(0, 0, w, h);
    stars.forEach(s => {
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${s.c},${s.baseAlpha})`;
      ctx.fill();
    });
    return;
  }

  let t = 0;
  function draw() {
    t += 1;
    ctx.clearRect(0, 0, w, h);
    stars.forEach(s => {
      const twinkle = Math.sin(t * s.speed + s.phase) * 0.35 + 0.65;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${s.c},${(s.baseAlpha * twinkle).toFixed(3)})`;
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }
  draw();
})();

/* =========================================================
   Magnetic Buttons + Ripple Effect
========================================================= */
document.querySelectorAll('.magnetic').forEach(btn => {
  if (!prefersReducedMotion) {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.18}px, ${y * 0.35}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  }

  btn.addEventListener('click', function (e) {
    const rect = this.getBoundingClientRect();
    const ripple = document.createElement('span');
    const size = Math.max(rect.width, rect.height);
    ripple.className = 'ripple';
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
    ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 650);
  });
});

/* =========================================================
   Contact Form Validation
========================================================= */
const form = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');

function setError(groupId, errorId, message) {
  const group = document.getElementById(groupId).closest('.form-group');
  const errorEl = document.getElementById(errorId);
  if (message) {
    group.classList.add('invalid');
    errorEl.textContent = message;
  } else {
    group.classList.remove('invalid');
    errorEl.textContent = '';
  }
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

const submitBtn = form.querySelector('button[type="submit"]');
const submitBtnDefaultHTML = submitBtn.innerHTML;

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  let valid = true;

  const name = document.getElementById('name');
  const email = document.getElementById('email');
  const message = document.getElementById('message');

  if (name.value.trim().length < 2) {
    setError('name', 'nameError', 'Please enter your name.');
    valid = false;
  } else {
    setError('name', 'nameError', '');
  }

  if (!isValidEmail(email.value.trim())) {
    setError('email', 'emailError', 'Please enter a valid email address.');
    valid = false;
  } else {
    setError('email', 'emailError', '');
  }

  if (message.value.trim().length < 10) {
    setError('message', 'messageError', 'Message should be at least 10 characters.');
    valid = false;
  } else {
    setError('message', 'messageError', '');
  }

  if (!valid) return;

  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';
  formSuccess.classList.remove('show');
  formSuccess.classList.remove('error');

  try {
    const response = await fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { 'Accept': 'application/json' }
    });

    if (response.ok) {
      formSuccess.innerHTML = '<i class="fa-solid fa-circle-check"></i> Message sent successfully. I\'ll get back to you soon!';
      formSuccess.classList.remove('error');
      formSuccess.classList.add('show');
      form.reset();
    } else {
      throw new Error('Submission failed');
    }
  } catch (err) {
    formSuccess.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i> Something went wrong. Please email me directly instead.';
    formSuccess.classList.add('show', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = submitBtnDefaultHTML;
    setTimeout(() => formSuccess.classList.remove('show'), 6000);
  }
});

/* =========================================================
   GitHub Live Stats
========================================================= */
(function loadGitHubStats() {
  const usernameEl = document.getElementById('ghName');
  if (!usernameEl) return;
  const username = 'Sineth57';
  const noteEl = document.getElementById('ghNote');

  fetch(`https://api.github.com/users/${username}`)
    .then(res => {
      if (!res.ok) throw new Error('GitHub API error: ' + res.status);
      return res.json();
    })
    .then(data => {
      document.getElementById('ghRepos').textContent = data.public_repos ?? '—';
      document.getElementById('ghFollowers').textContent = data.followers ?? '—';
      document.getElementById('ghFollowing').textContent = data.following ?? '—';
      document.getElementById('ghGists').textContent = data.public_gists ?? '—';
      if (data.avatar_url) document.getElementById('ghAvatar').src = data.avatar_url;
      noteEl.textContent = 'Live data from the GitHub API — updated on every page load.';
    })
    .catch(() => {
      ['ghRepos', 'ghFollowers', 'ghFollowing', 'ghGists'].forEach(id => {
        document.getElementById(id).textContent = '—';
      });
      noteEl.textContent = "Couldn't reach the GitHub API right now — check the profile directly.";
    });
})();

/* =========================================================
   Project Filtering
========================================================= */
(function initProjectFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');
  if (!filterBtns.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      projectCards.forEach(card => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden-project', !match);
      });
    });
  });
})();

/* =========================================================
   Certifications — "See more" / "Show less" toggle
========================================================= */
(function initCertToggle() {
  const grid = document.getElementById('certGrid');
  const wrap = document.getElementById('certMore');
  const btn = document.getElementById('certToggle');
  if (!grid || !wrap || !btn) return;

  const extras = grid.querySelectorAll('.cert-extra');
  if (!extras.length) return;

  const label = btn.querySelector('.cert-toggle-label');
  const setLabel = (expanded) => {
    label.textContent = expanded ? 'Show less' : `See ${extras.length} more certifications`;
  };

  // Stagger index for the reveal animation
  extras.forEach((card, i) => card.style.setProperty('--ri', i));

  // Collapse only now that JS is confirmed running, then reveal the button
  grid.classList.add('is-collapsed');
  wrap.hidden = false;
  setLabel(false);

  btn.addEventListener('click', () => {
    const expanded = btn.getAttribute('aria-expanded') === 'true';

    if (!expanded) {
      grid.classList.remove('is-collapsed');
      extras.forEach(card => {
        card.classList.add('cert-reveal');
        // Cards were hidden when tilt initialised, so refresh their glare size now that they're visible
        if (card.vanillaTilt && typeof card.vanillaTilt.updateGlareSize === 'function') {
          card.vanillaTilt.updateGlareSize();
        }
      });
    } else {
      grid.classList.add('is-collapsed');
      document.getElementById('certifications').scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start'
      });
    }

    btn.setAttribute('aria-expanded', String(!expanded));
    setLabel(!expanded);

    // Page height changed — let scroll animations below recalculate their trigger positions
    if (window.AOS) AOS.refresh();
  });
})();

/* =========================================================
   Footer year
========================================================= */
document.getElementById('currentYear').textContent = new Date().getFullYear();
