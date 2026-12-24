(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const coverSection = document.getElementById('cover-section');
    const insideSection = document.getElementById('inside-section');
    const btnOpen = document.getElementById('btn-open-card');
    const btnClose = document.getElementById('btn-close-card');
    const btnHearts = document.getElementById('btn-celebrate');
    const btnSnow = document.getElementById('btn-toggle-snow');
    const snowLabel = document.getElementById('snow-label');
    const snowCanvas = document.getElementById('snow-canvas');
    const confettiCanvas = document.getElementById('confetti-canvas');

    /* ----------------------------------------------------------------
       1. Intro do trenó em pixel art
       ---------------------------------------------------------------- */
    if (typeof window.createSleighIntro === 'function') {
      window.createSleighIntro({
        onFinish: () => {
          // Capa já está visível com animação suave
        },
      });
    }

    /* ----------------------------------------------------------------
       2. Abrir / Fechar cartão
       ---------------------------------------------------------------- */
    function openCard() {
      coverSection.classList.add('is-hidden');
      insideSection.classList.remove('is-hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      revealVisibleItems();
      burstFestiveConfetti();
    }

    function closeCard() {
      insideSection.classList.add('is-hidden');
      coverSection.classList.remove('is-hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    if (btnOpen) btnOpen.addEventListener('click', openCard);
    if (btnClose) btnClose.addEventListener('click', closeCard);
    if (btnHearts) btnHearts.addEventListener('click', burstFestiveConfetti);

    /* ----------------------------------------------------------------
       3. Reveal suave ao rolar
       ---------------------------------------------------------------- */
    const fadeItems = Array.from(document.querySelectorAll('.fade-item'));
    let observer = null;

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14 }
      );
      fadeItems.forEach((el) => observer.observe(el));
    }

    function revealVisibleItems() {
      fadeItems.forEach((el, idx) => {
        if (!observer) {
          el.classList.add('is-visible');
          return;
        }
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.95) {
          setTimeout(() => el.classList.add('is-visible'), idx * 80);
        }
      });
    }

    /* ----------------------------------------------------------------
       4. Neve suave de fundo (ON / OFF)
       ---------------------------------------------------------------- */
    let snowOn = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const sctx = snowCanvas ? snowCanvas.getContext('2d') : null;
    let flakes = [];
    let snowRaf = null;

    function resizeSnow() {
      if (!snowCanvas) return;
      snowCanvas.width = window.innerWidth;
      snowCanvas.height = window.innerHeight;
      const count = Math.min(60, Math.floor(window.innerWidth / 22));
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * snowCanvas.width,
        y: Math.random() * snowCanvas.height,
        r: 1.4 + Math.random() * 2.6,
        vy: 18 + Math.random() * 26,
        vx: -10 + Math.random() * 20,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.3 + Math.random() * 0.5,
      }));
    }

    function drawSnowFrame() {
      if (!sctx || !snowOn) return;
      sctx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
      const t = performance.now() * 0.001;
      for (const f of flakes) {
        f.y += f.vy * 0.016;
        f.x += (f.vx + Math.sin(t + f.phase) * 14) * 0.016;
        if (f.y > snowCanvas.height + 6) {
          f.y = -6;
          f.x = Math.random() * snowCanvas.width;
        }
        if (f.x < -10) f.x = snowCanvas.width + 10;
        if (f.x > snowCanvas.width + 10) f.x = -10;
        sctx.beginPath();
        sctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        sctx.fillStyle = `rgba(250, 243, 229, ${f.alpha})`;
        sctx.fill();
      }
      snowRaf = requestAnimationFrame(drawSnowFrame);
    }

    function updateSnowBtn() {
      if (snowLabel) snowLabel.textContent = snowOn ? 'Neve: ON' : 'Neve: OFF';
    }

    if (snowCanvas) {
      resizeSnow();
      window.addEventListener('resize', resizeSnow);
      updateSnowBtn();
      if (snowOn) drawSnowFrame();
    }

    if (btnSnow) {
      btnSnow.addEventListener('click', () => {
        snowOn = !snowOn;
        updateSnowBtn();
        if (snowOn) {
          drawSnowFrame();
        } else {
          if (snowRaf) cancelAnimationFrame(snowRaf);
          if (sctx) sctx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
        }
      });
    }

    /* ----------------------------------------------------------------
       5. Confete natalino (vermelho, verde, marrom-dourado, creme)
       ---------------------------------------------------------------- */
    const cctx = confettiCanvas ? confettiCanvas.getContext('2d') : null;
    let particles = [];
    let confettiRaf = null;

    function resizeConfetti() {
      if (!confettiCanvas) return;
      confettiCanvas.width = window.innerWidth;
      confettiCanvas.height = window.innerHeight;
    }

    function burstFestiveConfetti() {
      if (!cctx || !confettiCanvas) return;
      resizeConfetti();
      const colors = ['#c63235', '#29563c', '#dfb35d', '#b88c64', '#fbf4e6', '#8d2023'];
      const originX = window.innerWidth * 0.5;
      const originY = window.innerHeight * 0.34;
      for (let i = 0; i < 65; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.8 + Math.random() * 6.2;
        particles.push({
          x: originX + (Math.random() - 0.5) * 120,
          y: originY + (Math.random() - 0.5) * 40,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 3.2,
          size: 4 + Math.random() * 5,
          color: colors[Math.floor(Math.random() * colors.length)],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.25,
          life: 1,
          decay: 0.008 + Math.random() * 0.007,
        });
      }
      if (!confettiRaf) stepConfetti();
    }

    function stepConfetti() {
      if (!cctx || !confettiCanvas) return;
      cctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.13;
        p.vx *= 0.99;
        p.rot += p.vrot;
        p.life -= p.decay;
        if (p.life <= 0 || p.y > confettiCanvas.height + 20) {
          particles.splice(i, 1);
          continue;
        }
        cctx.save();
        cctx.globalAlpha = Math.max(0, p.life);
        cctx.translate(p.x, p.y);
        cctx.rotate(p.rot);
        cctx.fillStyle = p.color;
        cctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.72);
        cctx.restore();
      }
      if (particles.length > 0) {
        confettiRaf = requestAnimationFrame(stepConfetti);
      } else {
        confettiRaf = null;
        cctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      }
    }

    /* ----------------------------------------------------------------
       6. Lightbox das 4 fotos
       ---------------------------------------------------------------- */
    const zoomTargets = Array.from(document.querySelectorAll('.js-zoom'));
    const lightbox = document.getElementById('lightbox');
    const lbImg = document.getElementById('lb-img');
    const lbCaption = document.getElementById('lb-caption');
    const lbClose = document.getElementById('lb-close');
    const lbPrev = document.getElementById('lb-prev');
    const lbNext = document.getElementById('lb-next');
    let lbIndex = 0;

    function showLightbox(index) {
      if (!lightbox || zoomTargets.length === 0) return;
      lbIndex = (index + zoomTargets.length) % zoomTargets.length;
      const el = zoomTargets[lbIndex];
      lbImg.src = el.dataset.src;
      lbImg.alt = el.querySelector('img')?.alt || '';
      lbCaption.textContent = el.dataset.caption || '';
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
    }

    function hideLightbox() {
      if (!lightbox) return;
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
    }

    zoomTargets.forEach((el, idx) => {
      el.addEventListener('click', () => showLightbox(idx));
      el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'button');
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          showLightbox(idx);
        }
      });
    });

    if (lbClose) lbClose.addEventListener('click', hideLightbox);
    if (lbPrev) lbPrev.addEventListener('click', (e) => { e.stopPropagation(); showLightbox(lbIndex - 1); });
    if (lbNext) lbNext.addEventListener('click', (e) => { e.stopPropagation(); showLightbox(lbIndex + 1); });
    if (lightbox) {
      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) hideLightbox();
      });
    }

    window.addEventListener('keydown', (e) => {
      if (!lightbox || !lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') hideLightbox();
      if (e.key === 'ArrowLeft') showLightbox(lbIndex - 1);
      if (e.key === 'ArrowRight') showLightbox(lbIndex + 1);
    });
  });
})();
