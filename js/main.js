/* Nevada breve de bienvenida, adaptada al tamaño de pantalla */
(() => {
  const canvas = document.querySelector('.snow-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const audio = document.getElementById('bg-music');
  const flakes = [];
  let width = 0;
  let height = 0;
  let running = true;
  let finishTimer = null;
  const mobile = matchMedia('(max-width: 650px)').matches;
  const target = mobile ? 270 : 470;

  const resize = () => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    width = innerWidth;
    height = innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  const addFlake = (fromTop = false) => flakes.push({
    x: Math.random() * width,
    y: fromTop ? -8 : Math.random() * height,
    r: 1 + Math.random() * (mobile ? 2 : 2.8),
    speed: 1.4 + Math.random() * 3.2,
    drift: (Math.random() - 0.5) * 0.8,
    sway: Math.random() * Math.PI * 2,
    alpha: 0.42 + Math.random() * 0.52
  });

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    if (running && flakes.length < target && Math.random() < 0.9) addFlake(true);
    for (let i = flakes.length - 1; i >= 0; i -= 1) {
      const flake = flakes[i];
      flake.sway += 0.018;
      if (!running) { flake.speed += 0.06; flake.alpha *= 0.995; }
      flake.x += flake.drift + Math.sin(flake.sway) * 0.38;
      flake.y += flake.speed;
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${flake.alpha})`;
      ctx.shadowColor = 'rgba(255,255,255,.55)';
      ctx.shadowBlur = 5;
      ctx.fill();
      if (flake.y > height + 10) flakes.splice(i, 1);
    }
    ctx.shadowBlur = 0;
    if (running || flakes.length) requestAnimationFrame(draw);
    else finishNow();
  };

  function finishNow() {
    if (finishTimer) { clearTimeout(finishTimer); finishTimer = null; }
    flakes.length = 0;
    canvas.classList.remove('visible');
    canvas.classList.remove('fading');
  }

  /* La nevada termina cuando termina la canción */
  function stopSnow() {
    if (!running) return;
    running = false;
    canvas.classList.add('fading');
    if (finishTimer) clearTimeout(finishTimer);
    finishTimer = window.setTimeout(finishNow, 6000);
  }

  /* Música de fondo: intenta sonar sola, se desbloquea al primer gesto */
  let musicStarted = false;
  const playMusic = () => {
    if (!audio) return;
    const p = audio.play();
    if (p && p.catch) p.catch(() => {});
  };
  const unlock = () => {
    if (!musicStarted) playMusic();
  };

  if (audio) {
    audio.addEventListener('ended', stopSnow);
    audio.addEventListener('playing', () => { musicStarted = true; });
    audio.load();
    playMusic();
    ['pointerdown', 'touchstart', 'keydown', 'wheel', 'scroll'].forEach(ev =>
      window.addEventListener(ev, unlock, { passive: true })
    );
  }

  /* Red de seguridad: la nieve nunca queda infinita */
  window.setTimeout(() => { if (running) stopSnow(); }, 45000);

  resize();
  for (let i = 0; i < target; i += 1) addFlake();
  requestAnimationFrame(draw);
  requestAnimationFrame(() => canvas.classList.add('visible'));
  window.addEventListener('resize', resize);
})();

/* ============================================
   LEVEL — NEON BRUTAL
   Sliders por fundido (sin movimiento: imposible que
   se asome la foto vecina)
   ============================================ */

/* ===== EQUIPO (con descripción por foto) ===== */
const eqIdx = {};

function eqPaint(id) {
  const view = document.getElementById(id);
  if (!view) return;
  const slides = Array.from(view.querySelectorAll('.eq-slide'));
  const n = slides.length;
  if (!n) return;
  if (eqIdx[id] == null) eqIdx[id] = 0;
  const i = ((eqIdx[id] % n) + n) % n;
  eqIdx[id] = i;
  slides.forEach((s, k) => s.classList.toggle('is-on', k === i));
  const card = view.closest('.eq-card');
  if (!card) return;
  const cur = slides[i];
  const t = card.querySelector('.eq-body h3');
  const d = card.querySelector('.eq-body p');
  const g = card.querySelector('.eq-tag');
  if (t && cur.dataset.title) t.textContent = cur.dataset.title;
  if (d && cur.dataset.desc) d.innerHTML = cur.dataset.desc;
  if (g && cur.dataset.tag) g.textContent = cur.dataset.tag;
}

function eqPrev(id) {
  const view = document.getElementById(id);
  if (!view) return;
  const n = view.querySelectorAll('.eq-slide').length;
  if (!n) return;
  if (eqIdx[id] == null) eqIdx[id] = 0;
  eqIdx[id] = (eqIdx[id] - 1 + n) % n;
  eqPaint(id);
}
function eqNext(id) {
  const view = document.getElementById(id);
  if (!view) return;
  const n = view.querySelectorAll('.eq-slide').length;
  if (!n) return;
  if (eqIdx[id] == null) eqIdx[id] = 0;
  eqIdx[id] = (eqIdx[id] + 1) % n;
  eqPaint(id);
}

/* ===== PAQUETES (solo fotos) ===== */
const pkIdx = {};

function pkPaint(id) {
  const view = document.getElementById(id);
  if (!view) return;
  const slides = Array.from(view.querySelectorAll('.pk-slide'));
  const n = slides.length;
  if (!n) return;
  if (pkIdx[id] == null) pkIdx[id] = 0;
  const i = ((pkIdx[id] % n) + n) % n;
  pkIdx[id] = i;
  slides.forEach((s, k) => s.classList.toggle('is-on', k === i));
}

function pkNext(id) {
  const view = document.getElementById(id);
  if (!view) return;
  const n = view.querySelectorAll('.pk-slide').length;
  if (!n) return;
  if (pkIdx[id] == null) pkIdx[id] = 0;
  pkIdx[id] = (pkIdx[id] + 1) % n;
  pkPaint(id);
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.eventos-item[data-mobile-target]').forEach((link) => {
    link.addEventListener('click', (e) => {
      if (!window.matchMedia('(max-width: 1000px)').matches) return;
      const target = document.querySelector(link.dataset.mobileTarget);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      history.replaceState(null, '', link.dataset.mobileTarget);
    });
  });

  ['eq-melo', 'eq-sub', 'eq-beam', 'eq-humo'].forEach(eqPaint);
  ['pk-house', 'pk-after', 'pk-festival'].forEach(pkPaint);

  /* Carrusel automático solo cuando es visible */
  ['pk-house', 'pk-after', 'pk-festival'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    pkIdx[id] = 0;
    let interval = null;
    const start = () => { pkIdx[id] = 0; pkPaint(id); interval = setInterval(() => pkNext(id), 2000); };
    const stop = () => { if (interval) { clearInterval(interval); interval = null; } };
    const obs = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) start(); else stop(); }, {threshold: 0.1});
    obs.observe(el);
  });

  /* Contador a fin de mes */
  const fin = new Date(); fin.setMonth(fin.getMonth() + 1, 0); fin.setHours(23, 59, 59, 0);
  const dEl = document.getElementById('cd-d');
  if (dEl) {
    const pad = (n) => (n < 10 ? '0' : '') + n;
    const tick = () => {
      const d = Math.max(0, fin - Date.now());
      dEl.textContent = pad(Math.floor(d / 864e5));
      document.getElementById('cd-h').textContent = pad(Math.floor(d / 36e5) % 24);
      document.getElementById('cd-m').textContent = pad(Math.floor(d / 6e4) % 60);
      document.getElementById('cd-s').textContent = pad(Math.floor(d / 1e3) % 60);
    };
    tick(); setInterval(tick, 1000);
  }

  /* Tilt en tarjetas de paquetes (solo mouse) */
  if (window.matchMedia('(hover:hover)').matches) {
    document.querySelectorAll('.p-ticket').forEach((t) => {
      t.addEventListener('mousemove', (e) => {
        const r = t.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        t.style.transform = 'perspective(700px) rotateY(' + (x * 7) + 'deg) rotateX(' + (-y * 7) + 'deg)';
      });
      t.addEventListener('mouseleave', () => { t.style.transform = ''; });
    });
  }

  /* Lightbox con carrusel: JBL con su encuadre, resto a tamaño completo */
  const lb = document.getElementById('lb-jbl');
  const lbFrame = document.getElementById('lb-frame');
  const lbImg = document.getElementById('lb-img');
  const lbCap = document.getElementById('lb-cap');
  const x = document.getElementById('lb-x');
  const lbP = document.getElementById('lb-prev');
  const lbN = document.getElementById('lb-next');
  let lbList = [];
  let lbPos = 0;
  const lbRender = () => {
    if (!lbList.length || !lbImg) return;
    const fig = lbList[((lbPos % lbList.length) + lbList.length) % lbList.length];
    lbPos = lbList.indexOf(fig);
    const im = fig.querySelector('img');
    if (!im) return;
    const esJbl = fig.id === 'foto-jbl' && !fig.dataset.full;
    if (lbFrame) lbFrame.classList.toggle('full', !esJbl);
    lbImg.src = fig.dataset.full || im.src;
    lbImg.alt = im.alt || 'Foto en grande';
    if (lbCap) {
      if (fig.classList.contains('eq-slide') && fig.dataset.title) {
        const t = fig.dataset.title;
        const d = (fig.dataset.desc || '').replace(/<br\s*\/?>/gi, ' - ');
        lbCap.innerHTML = d ? ('<strong>' + t + '</strong><span>' + d + '</span>') : ('<strong>' + t + '</strong>');
        lbCap.hidden = false;
      } else {
        lbCap.hidden = true;
      }
    }
  };
  if (lb && lbFrame && lbImg) {
    const open = () => { lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false'); };
    const close = () => { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); };
    document.querySelectorAll('.pk-slide, .eq-slide').forEach((fig) => {
      fig.style.cursor = 'zoom-in';
      fig.addEventListener('click', (e) => {
        const view = fig.closest('.pk-view, .eq-view');
        lbList = view ? Array.from(view.querySelectorAll('.pk-slide, .eq-slide')) : [fig];
        lbList.sort((a, b) => {
          const A = a.dataset.lb, B = b.dataset.lb;
          if (A === undefined || B === undefined) return 0;
          return (+A) - (+B);
        });
        lbPos = Math.max(0, lbList.indexOf(fig));
        e.stopPropagation();
        lbRender();
        open();
      });
    });
    const nav = (d) => (e) => { if (e) e.stopPropagation(); if (!lbList.length) return; lbPos = (lbPos + d + lbList.length) % lbList.length; lbRender(); };
    if (lbP) lbP.addEventListener('click', nav(-1));
    if (lbN) lbN.addEventListener('click', nav(1));
    if (x) x.addEventListener('click', (e) => { e.stopPropagation(); close(); });
    lb.addEventListener('click', close);
    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') { lbPos = (lbPos - 1 + lbList.length) % lbList.length; lbRender(); }
      if (e.key === 'ArrowRight') { lbPos = (lbPos + 1) % lbList.length; lbRender(); }
    });
  }
});
