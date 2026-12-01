/*
 * Animazioni della home: comparsa allo scorrimento, barra di avanzamento,
 * navbar che si compatta, parallasse della prima schermata e inclinazione delle schede.
 * Se il visitatore ha scelto "riduci animazioni", non fa nulla e la pagina resta statica.
 */
(function () {
  'use strict';

  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Vetrina dei progetti (funziona anche senza animazioni) ---------- */
  const showcase = document.querySelector('.showcase');
  if (showcase) {
    const cards = Array.from(showcase.querySelectorAll('.showcase-card'));
    const dots = Array.from(showcase.querySelectorAll('.showcase-dot'));
    const total = cards.length;
    let current = 0;
    function render() {
      cards.forEach((card, i) => {
        const pos = (i - current + total) % total;
        card.dataset.pos = pos < 3 ? String(pos) : 'x';
        card.tabIndex = pos === 0 ? 0 : -1;
        card.setAttribute('aria-hidden', pos === 0 ? 'false' : 'true');
      });
      dots.forEach((dot, i) => {
        const active = i === current;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-pressed', String(active));
      });
    }
    function go(index) { current = (index + total) % total; render(); }
    showcase.classList.add('is-live');
    render();
    dots.forEach((dot, i) => dot.addEventListener('click', () => go(i)));
    cards.forEach((card, i) => {
      card.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
        if (card.dataset.pos !== '0') { event.preventDefault(); go(i); }
      });
    });
  }

  if (reduced) return;

  /* ---------- Barra di avanzamento + navbar compatta ---------- */
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.prepend(bar);
  const topbar = document.querySelector('.topbar');
  let ticking = false;

  function onScroll() {
    const max = root.scrollHeight - window.innerHeight;
    bar.style.setProperty('--p', max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : 0);
    if (topbar) topbar.classList.toggle('is-scrolled', window.scrollY > 40);
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  // Keep all sections visible at all times. No scroll-dependent content hiding.

  /* ---------- Parallasse della prima schermata ---------- */
  const art = document.querySelector('.hero-art');
  if (art && finePointer) {
    const hero = document.querySelector('.hero');
    hero.addEventListener('pointermove', event => {
      const r = hero.getBoundingClientRect();
      art.style.setProperty('--mx', (((event.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
      art.style.setProperty('--my', (((event.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
    });
    hero.addEventListener('pointerleave', () => {
      art.style.setProperty('--mx', 0);
      art.style.setProperty('--my', 0);
    });
  }

  /* ---------- Inclinazione 3D delle schede progetto ---------- */
  if (finePointer) {
    document.querySelectorAll('.project-cover').forEach(card => {
      card.addEventListener('pointermove', event => {
        const r = card.getBoundingClientRect();
        const x = (event.clientX - r.left) / r.width - 0.5;
        const y = (event.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg');
        card.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg');
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }
})();
