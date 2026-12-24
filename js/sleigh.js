(function () {
  'use strict';

  const PALETTE = {
    R: '#c63235', // crimson red
    r: '#871d22', // deep red shadow
    q: '#ff524a', // Rudolph bright red nose
    W: '#fbf4e6', // warm white fur / beard
    w: '#ded1bb', // shaded cream
    S: '#f1c49d', // skin
    P: '#df9180', // cheek blush
    B: '#7a4a2e', // reindeer / wood brown
    b: '#4f2f1c', // dark brown
    t: '#a8744e', // light cinnamon brown
    G: '#35744c', // pine green
    g: '#1e4a2f', // deep green
    Y: '#f0c76e', // warm gold
    y: '#be913c', // muted gold
    K: '#231611', // dark outline / eye
    C: '#d9a476', // warm kraft gift
  };

  // Trenó do Papai Noel (34 x 23 px, virado para a direita)
  const SLEIGH_SPRITE = [
    '............WW....................',
    '...........RRRR...................',
    '..........RRRRRR..................',
    '.........WWrrrrRW.................',
    '.........SSSSSSSS.................',
    '........SSSKSPKSS.................',
    '....YY..WWWWWWWWW.................',
    '...GGY...WWWWWWW..................',
    '..GGGYG...wWWWw...................',
    '..gGGYg.RRRRRRRR..................',
    '..gGGYg.RRRYRRRR..................',
    '..GGYGRRRRRYRRRR..................',
    '.rrrYrrRRRRbRRRRR.................',
    'RRRRrRRRRRRYRRRRRRR..........Y....',
    'RRRRRRRRRRRRRRRRRRRR........YY....',
    'rRRRRRRRRRRRRRRRRRRRRbBBb..YY.....',
    '.rRRRRRRRRRRRRRRRRRRRbBBBBYY......',
    '.rrRRRRRRRRRRRRRRRRRrbBBBYY.......',
    '..bbbbbbbbbbbbbbbbbbbBBBBY........',
    '....Y...Y.........Y...Y...........',
    '...YYY.YYY.......YYY.YYY..........',
    '.YYYYYYYYYYYYYYYYYYYYYYYYYY.......',
    'YYyYYYYYYYYYYYYYYYYYYYYYYyYY......',
  ];

  // Rena - frame A (pernas abertas galopando) - 21 x 16 px
  const REINDEER_A = [
    '...............b...b.',
    '..............b.b.b..',
    '...............bb.bb.',
    '..............b..b...',
    '..............BBBtt..',
    '.............BBBBBBt.',
    '............BBBBKBBB.',
    '............RRRRBBBN.',
    '...........bBBBBBb...',
    '....ttBBBBBBBBBBBb...',
    '..tBBBBBBBBBBBBBBb...',
    '.bBBtBBBBBBBBBBBBb...',
    'b.bBBbbbbbbbbbbbBb...',
    '...bB...........bB...',
    '..bB.............bB..',
    '.bB...............bB.',
  ];

  // Rena - frame B (pernas recolhidas) - 21 x 16 px
  const REINDEER_B = [
    '...............b...b.',
    '..............b.b.b..',
    '...............bb.bb.',
    '..............b..b...',
    '..............BBBtt..',
    '.............BBBBBBt.',
    '............BBBBKBBB.',
    '............RRRRBBBN.',
    '...........bBBBBBb...',
    '....ttBBBBBBBBBBBb...',
    '..tBBBBBBBBBBBBBBb...',
    '.bBBtBBBBBBBBBBBBb...',
    'b..bBbbbbbbbbbbbBb...',
    '....bB.........bB....',
    '.....bB.......bB.....',
    '......bB.....bB......',
  ];

  // Pequena árvore pixelada (9 x 12 px)
  const PINE_SMALL = [
    '....g....',
    '...gGg...',
    '...GGG...',
    '..gGGGg..',
    '..GGGGG..',
    '.gGGGGgg.',
    '.GGGGGGG.',
    'gGGGGGGGg',
    'gGGGGGGgg',
    'GGGGGGGGG',
    '...bBb...',
    '...bBb...',
  ];

  // Árvore maior pixelada (13 x 16 px)
  const PINE_BIG = [
    '......G......',
    '.....gGg.....',
    '.....GGG.....',
    '....gGGGg....',
    '....GGGGG....',
    '...gGGGGGg...',
    '...GGYGGGG...',
    '..gGGGGGGgg..',
    '..GGGGGGGGG..',
    '.gGGGGRGGGGg.',
    '.GGGGGGGGGGG.',
    'gGGGGGGGGGGgg',
    'GGGGGGGGGGGGG',
    'gGGGGGGGGGGGg',
    '.....bBb.....',
    '.....bBb.....',
  ];

  function drawSprite(ctx, sprite, x, y, px, overrides) {
    const startX = Math.round(x);
    const startY = Math.round(y);
    for (let row = 0; row < sprite.length; row++) {
      const line = sprite[row];
      for (let col = 0; col < line.length; col++) {
        const ch = line[col];
        if (ch === '.') continue;
        let color = overrides && overrides[ch] ? overrides[ch] : PALETTE[ch];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(startX + col * px, startY + row * px, px, px);
      }
    }
  }

  function createSleighIntro(options) {
    const overlay = document.getElementById('sleigh-intro');
    const canvas = document.getElementById('sleigh-canvas');
    const skipBtn = document.getElementById('btn-skip-sleigh');
    const replayBtn = document.getElementById('btn-replay-sleigh');
    const replayCoverBtn = document.getElementById('btn-replay-cover');
    const textWrap = document.getElementById('sleigh-text');

    if (!overlay || !canvas) {
      if (options && typeof options.onFinish === 'function') options.onFinish();
      return null;
    }

    const ctx = canvas.getContext('2d');
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = null;
    let running = false;
    let startTime = 0;
    let finished = false;
    let stars = [];
    let snow = [];
    let trail = [];
    let trees = [];
    let width = 0;
    let height = 0;
    let px = 4;

    const DURATION = 5000; // tempo total da passagem do trenó

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;

      if (width < 480) px = 3;
      else if (width < 780) px = 4;
      else if (width < 1200) px = 5;
      else px = 6;

      seedScene();
    }

    function seedScene() {
      // Estrelas pixeladas
      const starCount = Math.min(90, Math.floor((width * height) / 14000));
      stars = [];
      for (let i = 0; i < starCount; i++) {
        stars.push({
          x: Math.floor(Math.random() * width),
          y: Math.floor(Math.random() * height * 0.68),
          size: Math.random() < 0.22 ? 2 : 1,
          phase: Math.random() * Math.PI * 2,
          cross: Math.random() < 0.14,
          color: Math.random() < 0.35 ? '#f0c76e' : '#fbf4e6',
        });
      }

      // Neve pixelada
      const snowCount = Math.min(70, Math.floor(width / 16));
      snow = [];
      for (let i = 0; i < snowCount; i++) {
        snow.push({
          x: Math.random() * width,
          y: Math.random() * height,
          speedY: 18 + Math.random() * 28,
          speedX: -8 - Math.random() * 14,
          size: Math.random() < 0.45 ? 3 : 2,
          alpha: 0.45 + Math.random() * 0.5,
        });
      }

      // Fileira de pinheiros pixelados no horizonte
      trees = [];
      let tx = -12;
      while (tx < width + 40) {
        const big = Math.random() < 0.42;
        trees.push({
          x: tx,
          big,
          scale: big ? Math.max(2, Math.round(px * 0.72)) : Math.max(2, Math.round(px * 0.58)),
          offsetY: Math.floor(Math.random() * 8),
        });
        tx += big ? 38 + Math.random() * 34 : 26 + Math.random() * 26;
      }
    }

    function drawSky() {
      // Bandas retrô em tons de verde pinho escuro, marrom chocolate e vermelho crepúsculo
      const bands = [
        { stop: 0.0, color: '#141c17' },
        { stop: 0.22, color: '#192a21' },
        { stop: 0.44, color: '#213528' },
        { stop: 0.62, color: '#2f2920' },
        { stop: 0.76, color: '#45261e' },
        { stop: 0.88, color: '#5b2b24' },
        { stop: 1.0, color: '#2a1a13' },
      ];
      const stepH = Math.ceil(height / 24);
      for (let i = 0; i < 24; i++) {
        const t = i / 23;
        let color = bands[bands.length - 1].color;
        for (let j = 0; j < bands.length - 1; j++) {
          if (t >= bands[j].stop && t <= bands[j + 1].stop) {
            color = bands[j].color;
            break;
          }
        }
        ctx.fillStyle = color;
        ctx.fillRect(0, i * stepH, width, stepH + 1);
      }
    }

    function drawMoon(elapsed) {
      const mpx = Math.max(3, Math.round(px * 1.15));
      const radius = 7;
      const cx = Math.floor(width * 0.8);
      const cy = Math.floor(height * 0.21);

      // Halo suave pixelado
      const pulse = 0.09 + 0.025 * Math.sin(elapsed * 0.0025);
      ctx.fillStyle = `rgba(240, 199, 110, ${pulse})`;
      for (let dy = -radius - 4; dy <= radius + 4; dy++) {
        for (let dx = -radius - 4; dx <= radius + 4; dx++) {
          const d = dx * dx + dy * dy;
          if (d <= (radius + 3.5) * (radius + 3.5) && d > radius * radius) {
            ctx.fillRect(cx + dx * mpx, cy + dy * mpx, mpx, mpx);
          }
        }
      }

      // Disco da lua
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          if (dx * dx + dy * dy <= radius * radius) {
            const isCrater =
              (dx === -2 && dy === -2) ||
              (dx === -3 && dy === -1) ||
              (dx === 2 && dy === 1) ||
              (dx === 1 && dy === 2) ||
              (dx === 3 && dy === -3);
            ctx.fillStyle = isCrater ? '#e2cb91' : '#f8e6b4';
            ctx.fillRect(cx + dx * mpx, cy + dy * mpx, mpx, mpx);
          }
        }
      }
    }

    function drawStars(elapsed) {
      for (const s of stars) {
        const twinkle = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(elapsed * 0.003 + s.phase));
        ctx.globalAlpha = twinkle;
        ctx.fillStyle = s.color;
        const unit = s.size * Math.max(2, Math.round(px * 0.5));
        if (s.cross && twinkle > 0.72) {
          ctx.fillRect(s.x - unit, s.y, unit * 3, unit);
          ctx.fillRect(s.x, s.y - unit, unit, unit * 3);
        } else {
          ctx.fillRect(s.x, s.y, unit, unit);
        }
      }
      ctx.globalAlpha = 1;
    }

    function drawGroundAndForest(elapsed) {
      const groundY = Math.floor(height * 0.84);

      // Colinas em pixel art (marrom e verde pinho)
      ctx.fillStyle = '#192d22';
      const hillStep = px * 4;
      for (let x = 0; x < width + hillStep; x += hillStep) {
        const offset = Math.round(Math.sin(x * 0.006) * 2 + Math.cos(x * 0.013) * 1.5) * px;
        ctx.fillRect(x, groundY - 24 + offset, hillStep, height - groundY + 40);
      }

      // Pinheiros pixelados
      for (const tr of trees) {
        const sprite = tr.big ? PINE_BIG : PINE_SMALL;
        const ty = groundY - sprite.length * tr.scale + 4 + tr.offsetY;
        drawSprite(ctx, sprite, tr.x, ty, tr.scale);
      }

      // Cabana aconchegante com janelinha acesa
      const cabinPx = Math.max(3, Math.round(px * 0.75));
      const cabinX = Math.floor(width * 0.16);
      const cabinY = groundY - 12 * cabinPx;
      // Paredes marrom
      ctx.fillStyle = '#5f3722';
      ctx.fillRect(cabinX, cabinY + 5 * cabinPx, 12 * cabinPx, 7 * cabinPx);
      // Telhado com neve
      ctx.fillStyle = '#8b2427';
      ctx.fillRect(cabinX - cabinPx, cabinY + 4 * cabinPx, 14 * cabinPx, 2 * cabinPx);
      ctx.fillRect(cabinX + cabinPx, cabinY + 2 * cabinPx, 10 * cabinPx, 2 * cabinPx);
      ctx.fillRect(cabinX + 3 * cabinPx, cabinY + cabinPx, 6 * cabinPx, cabinPx);
      ctx.fillStyle = '#fbf4e6';
      ctx.fillRect(cabinX - cabinPx, cabinY + 3 * cabinPx, 14 * cabinPx, cabinPx);
      ctx.fillRect(cabinX + 2 * cabinPx, cabinY + cabinPx, 8 * cabinPx, cabinPx);
      // Chaminé e fumacinha pixelada
      ctx.fillStyle = '#472818';
      ctx.fillRect(cabinX + 8 * cabinPx, cabinY - cabinPx, 2 * cabinPx, 3 * cabinPx);
      const puffShift = Math.floor((elapsed / 260) % 4);
      ctx.fillStyle = 'rgba(251, 244, 230, 0.45)';
      ctx.fillRect(cabinX + (8 + Math.min(2, puffShift)) * cabinPx, cabinY - (3 + puffShift) * cabinPx, cabinPx, cabinPx);
      ctx.fillRect(cabinX + (9 + Math.min(3, puffShift)) * cabinPx, cabinY - (4 + puffShift) * cabinPx, cabinPx, cabinPx);
      // Janela dourada piscando suave
      const glow = 0.8 + 0.2 * Math.sin(elapsed * 0.008);
      ctx.fillStyle = `rgba(247, 207, 110, ${glow})`;
      ctx.fillRect(cabinX + 2 * cabinPx, cabinY + 7 * cabinPx, 3 * cabinPx, 3 * cabinPx);
      ctx.fillRect(cabinX + 7 * cabinPx, cabinY + 7 * cabinPx, 3 * cabinPx, 3 * cabinPx);
      ctx.fillStyle = '#3b2114';
      ctx.fillRect(cabinX + 3 * cabinPx, cabinY + 7 * cabinPx, Math.max(1, Math.floor(cabinPx * 0.5)), 3 * cabinPx);

      // Neve acumulada no chão
      ctx.fillStyle = '#e7dcc8';
      ctx.fillRect(0, groundY, width, height - groundY);
      ctx.fillStyle = '#fbf4e6';
      ctx.fillRect(0, groundY - px, width, px * 2);
      ctx.fillStyle = '#cbb99d';
      for (let x = 0; x < width; x += px * 6) {
        if ((x / px) % 12 === 0) {
          ctx.fillRect(x, groundY + px * 2, px * 3, px);
        }
      }
    }

    function drawSnow(dt) {
      for (const f of snow) {
        f.y += f.speedY * dt;
        f.x += f.speedX * dt;
        if (f.y > height) {
          f.y = -6;
          f.x = Math.random() * (width + 60);
        }
        if (f.x < -10) f.x = width + 10;
        ctx.globalAlpha = f.alpha;
        ctx.fillStyle = '#fbf4e6';
        ctx.fillRect(Math.round(f.x), Math.round(f.y), f.size, f.size);
      }
      ctx.globalAlpha = 1;
    }

    function drawReins(sleighX, sleighY, r1X, r1Y, r2X, r2Y) {
      // Pontos de conexão (frente do trenó -> coleira rena 1 -> coleira rena 2)
      const p0x = sleighX + 30 * px;
      const p0y = sleighY + 13 * px;
      const p1x = r1X + 12 * px;
      const p1y = r1Y + 8 * px;
      const p2x = r2X + 12 * px;
      const p2y = r2Y + 8 * px;

      function plotCurve(ax, ay, bx, by, sag) {
        const steps = 16;
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const x = ax + (bx - ax) * t;
          const y = ay + (by - ay) * t + Math.sin(t * Math.PI) * sag;
          ctx.fillStyle = i % 3 === 0 ? '#f0c76e' : '#be913c';
          ctx.fillRect(Math.round(x), Math.round(y), Math.max(2, px - 1), Math.max(2, Math.round(px * 0.65)));
        }
      }

      plotCurve(p0x, p0y, p1x, p1y, px * 2);
      plotCurve(p1x + 2 * px, p1y, p2x, p2y, px * 1.6);
    }

    function drawTrail(dt) {
      for (let i = trail.length - 1; i >= 0; i--) {
        const p = trail[i];
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.life <= 0) {
          trail.splice(i, 1);
          continue;
        }
        const a = Math.max(0, p.life / p.maxLife);
        ctx.globalAlpha = a;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      ctx.globalAlpha = 1;
    }

    let lastFrameTime = 0;

    function frame(now) {
      if (!running) return;
      if (!startTime) startTime = now;
      const elapsed = now - startTime;
      const dt = lastFrameTime ? Math.min(0.05, (now - lastFrameTime) / 1000) : 0.016;
      lastFrameTime = now;

      const progress = Math.min(1, elapsed / DURATION);

      // Posição do conjunto (trenó + 2 renas)
      const teamWidth = (34 + 6 + 21 + 5 + 21) * px;
      const startX = -teamWidth - 20;
      const endX = width + 36;
      // Leve curva suave
      const eased = progress < 0.5
        ? 0.5 * (progress * 2) * (progress * 2) * 0.15 + progress * 0.85
        : progress;
      const baseX = startX + (endX - startX) * eased;
      const baseY = height * 0.37 + Math.sin(progress * Math.PI * 2.2) * (height * 0.045) - px * 10;

      const bobSleigh = Math.sin(elapsed * 0.008) * (px * 0.9);
      const bobR1 = Math.sin(elapsed * 0.008 + 1.0) * (px * 1.1);
      const bobR2 = Math.sin(elapsed * 0.008 + 2.0) * (px * 1.15);

      const sleighX = baseX;
      const sleighY = baseY + bobSleigh;
      const r1X = sleighX + 40 * px;
      const r1Y = baseY + px * 2 + bobR1;
      const r2X = r1X + 26 * px;
      const r2Y = baseY + px * 0.5 + bobR2;

      // Rastro mágico dourado atrás do trenó
      if (progress > 0.02 && progress < 0.96) {
        const sparkColors = ['#f0c76e', '#fbf4e6', '#d9534f', '#68a678'];
        for (let k = 0; k < 2; k++) {
          trail.push({
            x: sleighX + Math.random() * 6 * px,
            y: sleighY + (14 + Math.random() * 8) * px,
            vx: -25 - Math.random() * 35,
            vy: (Math.random() - 0.5) * 20,
            size: Math.random() < 0.4 ? px : Math.max(2, px - 1),
            color: sparkColors[Math.floor(Math.random() * sparkColors.length)],
            life: 0.75 + Math.random() * 0.65,
            maxLife: 1.4,
          });
        }
      }

      // Desenho
      drawSky();
      drawMoon(elapsed);
      drawStars(elapsed);
      drawGroundAndForest(elapsed);
      drawSnow(dt);
      drawTrail(dt);

      // Brilho vermelho do nariz do Rudolph
      const noseX = r2X + 20 * px;
      const noseY = r2Y + 7 * px;
      const nosePulse = 0.25 + 0.14 * Math.sin(elapsed * 0.015);
      ctx.fillStyle = `rgba(255, 82, 74, ${nosePulse})`;
      ctx.fillRect(noseX - px * 1.5, noseY - px * 1.5, px * 4, px * 4);
      ctx.fillStyle = `rgba(255, 160, 120, ${nosePulse + 0.12})`;
      ctx.fillRect(noseX - px * 0.5, noseY - px * 0.5, px * 2, px * 2);

      // Rédeas douradas
      drawReins(sleighX, sleighY, r1X, r1Y, r2X, r2Y);

      // Frame do galope
      const gallopA = Math.floor(elapsed / 160) % 2 === 0;
      const r1Sprite = gallopA ? REINDEER_A : REINDEER_B;
      const r2Sprite = gallopA ? REINDEER_B : REINDEER_A;

      // Trenó + Papai Noel
      drawSprite(ctx, SLEIGH_SPRITE, sleighX, sleighY, px);
      // Rena 1 (nariz marrom)
      drawSprite(ctx, r1Sprite, r1X, r1Y, px, { N: '#3a2114' });
      // Rena 2 - Rudolph (nariz vermelho brilhante!)
      drawSprite(ctx, r2Sprite, r2X, r2Y, px, { N: '#ff524a' });

      // Revela o texto suave no meio da animação
      if (textWrap && elapsed > 900 && !textWrap.classList.contains('is-visible')) {
        textWrap.classList.add('is-visible');
      }

      if (elapsed >= DURATION) {
        finish();
        return;
      }

      rafId = requestAnimationFrame(frame);
    }

    function finish() {
      if (finished) return;
      finished = true;
      running = false;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      overlay.classList.add('is-leaving');
      setTimeout(() => {
        overlay.classList.add('is-done');
        overlay.setAttribute('aria-hidden', 'true');
        if (options && typeof options.onFinish === 'function') {
          options.onFinish();
        }
      }, 650);
    }

    function start() {
      if (prefersReduced) {
        overlay.classList.add('is-done');
        overlay.setAttribute('aria-hidden', 'true');
        if (options && typeof options.onFinish === 'function') options.onFinish();
        return;
      }
      finished = false;
      running = true;
      startTime = 0;
      lastFrameTime = 0;
      trail = [];
      if (textWrap) textWrap.classList.remove('is-visible');
      overlay.classList.remove('is-done', 'is-leaving');
      overlay.setAttribute('aria-hidden', 'false');
      resize();
      rafId = requestAnimationFrame(frame);
    }

    window.addEventListener('resize', () => {
      if (running) resize();
    });

    if (skipBtn) skipBtn.addEventListener('click', finish);
    if (replayBtn) replayBtn.addEventListener('click', start);
    if (replayCoverBtn) replayCoverBtn.addEventListener('click', start);

    // Permite pular com Enter ou Escape
    window.addEventListener('keydown', (e) => {
      if (running && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        finish();
      }
    });

    start();
    return { start, finish };
  }

  window.createSleighIntro = createSleighIntro;
})();
