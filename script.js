'use strict';

/* =========================================================
   Utility: reduced motion check
========================================================= */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================
   Loading Screen
========================================================= */
window.addEventListener('load', () => {
  const loader = document.getElementById('loader');
  setTimeout(() => {
    loader.classList.add('hidden');
  }, 600);
});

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
const sections = document.querySelectorAll('section[id], header[id]');
const backToTop = document.getElementById('backToTop');

function onScroll() {
  updateScrollProgress();

  navbar.style.borderBottomColor = window.scrollY > 40
    ? 'rgba(255,255,255,0.1)'
    : 'rgba(255,255,255,0.06)';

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
if (cursorGlow && window.matchMedia('(hover: hover)').matches && !prefersReducedMotion) {
  window.addEventListener('mousemove', (e) => {
    cursorGlow.style.left = e.clientX + 'px';
    cursorGlow.style.top = e.clientY + 'px';
  }, { passive: true });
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
      c: Math.random() > 0.5 ? '0,229,255' : '139,92,246',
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
   Footer year
========================================================= */
document.getElementById('currentYear').textContent = new Date().getFullYear();
