/* =================================================================
   main.js — small, dependency-free interactions
   - typewriter intro line
   - draggable polaroid / sticky notes
   - resume tabs + expandable entries
   - photo fallback
   - footer year
   ================================================================= */

document.addEventListener('DOMContentLoaded', () => {
  typewriter();
  makeDraggable();
  resumeTabs();
  resumeEntries();
  photoFallback();
  setYear();
});

/* ---- typewriter effect on [data-typewriter] ---- */
function typewriter() {
  const el = document.querySelector('[data-typewriter]');
  if (!el) return;
  const phrases = JSON.parse(el.getAttribute('data-typewriter'));
  const cursor = document.createElement('span');
  cursor.className = 'cursor';
  cursor.textContent = '_';
  el.textContent = '';
  el.after(cursor);

  let p = 0, c = 0, deleting = false;
  function tick() {
    const phrase = phrases[p];
    el.textContent = deleting ? phrase.slice(0, c--) : phrase.slice(0, c++);
    let delay = deleting ? 35 : 70;
    if (!deleting && c > phrase.length) {
      deleting = true; delay = 1700;                 // pause at full line
    } else if (deleting && c < 0) {
      deleting = false; c = 0; p = (p + 1) % phrases.length; delay = 350;
    }
    setTimeout(tick, delay);
  }
  tick();
}

/* ---- pointer-based dragging for .draggable elements ---- */
function makeDraggable() {
  document.querySelectorAll('.draggable').forEach(el => {
    let startX, startY, baseX = 0, baseY = 0;

    el.addEventListener('pointerdown', e => {
      el.setPointerCapture(e.pointerId);
      el.classList.add('dragging');
      startX = e.clientX; startY = e.clientY;
      const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
      baseX = m.m41; baseY = m.m42;
    });

    el.addEventListener('pointermove', e => {
      if (!el.classList.contains('dragging')) return;
      const dx = e.clientX - startX, dy = e.clientY - startY;
      const rot = el.dataset.rot || '0deg';
      el.style.transform = `translate(${baseX + dx}px, ${baseY + dy}px) rotate(${rot})`;
    });

    const end = () => el.classList.remove('dragging');
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  });
}

/* ---- resume section tabs ---- */
function resumeTabs() {
  const btns = document.querySelectorAll('.resume-tabs button');
  if (!btns.length) return;
  btns.forEach(btn => btn.addEventListener('click', () => {
    btns.forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.resume-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.target).classList.add('active');
  }));
}

/* ---- expandable resume entries ---- */
function resumeEntries() {
  document.querySelectorAll('.entry-head').forEach(head => {
    head.addEventListener('click', () => {
      const entry = head.closest('.entry');
      entry.classList.toggle('open');
      const t = head.querySelector('.entry-toggle');
      if (t) t.textContent = entry.classList.contains('open') ? '–' : '+';
    });
  });
}

/* ---- show placeholder if profile photo missing ---- */
function photoFallback() {
  document.querySelectorAll('.polaroid img').forEach(img => {
    img.addEventListener('error', () => {
      img.classList.add('broken');
      img.closest('.polaroid').classList.add('no-photo');
    });
    if (img.complete && img.naturalWidth === 0) img.dispatchEvent(new Event('error'));
  });
}

/* ---- footer year ---- */
function setYear() {
  const y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();
}
