(() => {
  'use strict';

  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  const header = document.querySelector('.site-header');
  const progressBar = document.getElementById('progressBar');
  const year = document.getElementById('year');

  // Navigation: safe if an optional element is absent.
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const opened = navLinks.classList.toggle('open');
      menuToggle.classList.toggle('active', opened);
      menuToggle.setAttribute('aria-expanded', String(opened));
      menuToggle.setAttribute('aria-label', opened ? 'Fechar menu' : 'Abrir menu');
    });
    navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      menuToggle.classList.remove('active');
      menuToggle.setAttribute('aria-expanded', 'false');
    }));
  }

  if (year) year.textContent = new Date().getFullYear();

  // WhatsApp links.
  const phone = '5565984172653';
  document.querySelectorAll('[data-service]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      const service = link.dataset.service || 'atendimento';
      const message = `Olá! Gostaria de solicitar um orçamento para: ${service}.`;
      window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
    });
  });

  // Reversible reveals: the class is removed when an element leaves the viewport.
  const revealTargets = document.querySelectorAll(
    '.reveal, .hero-image-wrap, .feature-image, .service-card, .benefit, .process-step, .trust-inner > *'
  );
  revealTargets.forEach((element, index) => {
    element.classList.add('scroll-reveal');
    if (element.matches('.hero-image-wrap,.feature-image,.trust-inner > *')) {
      element.classList.add('from-left', 'image-reveal');
    }
    element.style.transitionDelay = `${(index % 4) * 65}ms`;
  });

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) {
    revealTargets.forEach(element => element.classList.add('in-view', 'is-visible'));
  } else if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        // Sincroniza os dois estados CSS; elementos aparecem ao entrar e recolhem ao sair.
        entry.target.classList.toggle('in-view', entry.isIntersecting);
        entry.target.classList.toggle('is-visible', entry.isIntersecting);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
    revealTargets.forEach(element => revealObserver.observe(element));
  } else {
    revealTargets.forEach(element => element.classList.add('in-view', 'is-visible'));
  }

  // Progress bar and sticky header are updated on every scroll frame.
  let ticking = false;
  function updateScrollUI() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    if (progressBar) progressBar.style.width = `${progress}%`;
    if (header) header.classList.toggle('scrolled', window.scrollY > 20);
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateScrollUI);
      ticking = true;
    }
  }, { passive: true });
  window.addEventListener('resize', updateScrollUI, { passive: true });
  updateScrollUI();

  // Soft ambient particle field. The canvas is decorative and never blocks clicks.
  (() => {
    const canvas = document.getElementById('particleCanvas');
    if (!canvas || reduceMotion) return;
    const ctx = canvas.getContext && canvas.getContext('2d', { alpha: true });
    if (!ctx) return;
    const points = [];
    const pointer = { x: -1000, y: -1000, active: false };
    let width = 0, height = 0, dpr = 1;
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth; height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(65, Math.max(24, Math.floor(width * height / 26000)));
      points.length = 0;
      for (let i = 0; i < count; i++) points.push({
        x: Math.random() * width, y: Math.random() * height,
        vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25,
        r: Math.random() * 1.35 + .45, phase: Math.random() * 6.28
      });
    }
    function draw() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        p.x += p.vx; p.y += p.vy; p.phase += .015;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
        if (pointer.active) {
          const dx = p.x - pointer.x, dy = p.y - pointer.y, distance = Math.hypot(dx, dy);
          if (distance < 125 && distance > 0) {
            const force = (125 - distance) / 125 * .025;
            p.vx += dx / distance * force; p.vy += dy / distance * force;
          }
        }
        p.vx *= .999; p.vy *= .999;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(64,205,255,${.25 + .2 * Math.sin(p.phase)})`;
        ctx.fill();
        for (let j = i + 1; j < points.length; j++) {
          const q = points[j], dx = p.x - q.x, dy = p.y - q.y, distance = Math.hypot(dx, dy);
          if (distance < 95) {
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(36,155,255,${(1 - distance / 95) * .10})`;
            ctx.lineWidth = .65; ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    }
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', event => {
      pointer.x = event.clientX; pointer.y = event.clientY; pointer.active = true;
    }, { passive: true });
    window.addEventListener('pointerleave', () => { pointer.active = false; });
    resize(); draw();
  })();
})();
