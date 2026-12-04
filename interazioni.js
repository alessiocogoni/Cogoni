/* Interazioni decorative: senza JavaScript il sito funziona lo stesso. */
(function () {
  'use strict';
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const tutti = selettore => Array.from(document.querySelectorAll(selettore));

  /* Clic su una tecnologia: si accendono le righe corrispondenti in alessio.js */
  const tessere = tutti('.stack-tiles > div');
  const voci = tutti('.code-panel code span:not(.syntax-keyword)');
  const parole = [['HTML', 'CSS'], ['JavaScript', 'Node.js'], ['Python'], ['SQLite']];
  tessere.forEach((tessera, i) => {
    tessera.tabIndex = 0;
    tessera.setAttribute('role', 'button');
    tessera.setAttribute('aria-pressed', 'false');
    const scegli = () => {
      const attiva = tessera.getAttribute('aria-pressed') !== 'true';
      tessere.forEach(altra => altra.setAttribute('aria-pressed', String(altra === tessera && attiva)));
      voci.forEach(voce => voce.classList.toggle('accesa', attiva && parole[i].includes(voce.textContent.replaceAll('"', ''))));
    };
    tessera.addEventListener('click', scegli);
    tessera.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); scegli(); }
    });
  });

  if (calmo) return;

  /* Onda al clic sui pulsanti */
  const pulsanti = '.neon-actions a, .button, .nav-contact-cta, .filter, .project-detail-link, .project-direct, .about .text-link';
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest(pulsanti);
    if (!b) return;
    const r = b.getBoundingClientRect(), onda = document.createElement('span');
    onda.className = 'onda';
    onda.setAttribute('aria-hidden', 'true');
    onda.style.left = (e.clientX - r.left) + 'px';
    onda.style.top = (e.clientY - r.top) + 'px';
    b.append(onda);
    setTimeout(() => onda.remove(), 650);
  });

  /* Comparsa graduale delle schede quando entrano nello schermo */
  if ('IntersectionObserver' in window) {
    const osserva = new IntersectionObserver(voci => voci.forEach(v => {
      if (!v.isIntersecting) return;
      v.target.classList.add('entrata');
      osserva.unobserve(v.target);
    }), {threshold: 0.15});
    tutti('.stack-tiles > div, .code-panel, .about-copy, .profile-skills, .social-card, .service-card, .project, .process-grid article, .faq-item').forEach((el, i) => {
      el.style.setProperty('--ritardo', (i % 4) * 80 + 'ms');
      osserva.observe(el);
    });
  }

  if (!mouse) return;

  /* Luce che segue il mouse sulle schede */
  tutti('.stack-tiles > div, .code-panel, .social-card, .service-card, .process-grid article').forEach(card => {
    card.classList.add('con-luce');
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--x', (e.clientX - r.left) + 'px');
      card.style.setProperty('--y', (e.clientY - r.top) + 'px');
    });
  });

  /* Il sigillo AC si inclina verso il puntatore */
  const hero = document.querySelector('.neon-hero'), sigillo = document.querySelector('.identity-seal');
  if (hero && sigillo) {
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      sigillo.style.transform = `perspective(700px) rotateY(${((e.clientX - r.left) / r.width - .5) * 24}deg) rotateX(${(.5 - (e.clientY - r.top) / r.height) * 24}deg)`;
    });
    hero.addEventListener('pointerleave', () => { sigillo.style.transform = ''; });
  }
})();
