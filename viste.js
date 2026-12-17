/*
 * Mostra una "vista" alla volta in base al link cliccato.
 * La home contiene solo presentazione e social.
 * Senza JavaScript la pagina resta tutta visibile.
 */
(function () {
  'use strict';

  // id di destinazione -> vista che lo contiene
  const viste = {
    inizio: 'home', social: 'home',
    profilo: 'home', linguaggi: 'home', metodo: 'metodo',
    servizi: 'servizi', faq: 'faq',
    progetti: 'progetti', statistiche: 'statistiche',
    contatti: 'contatti'
  };
  const root = document.documentElement;

  function mostra(hash) {
    const id = hash.slice(1);
    root.dataset.vista = Object.hasOwn(viste, id) ? viste[id] : 'home';
    evidenzia(hash || '#inizio');
  }

  // Segna nel menu la voce della pagina aperta.
  function evidenzia(hash) {
    document.querySelectorAll?.('.desktop-links a').forEach(link => {
      if (link.getAttribute('href') === (root.dataset.vista === 'home' ? '#inizio' : hash)) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function posiziona() {
    // Solo le sezioni secondarie scorrono; le altre viste partono dall'alto.
    const id = location.hash.slice(1);
    const target = (id === 'linguaggi' || id === 'social') && document.getElementById(id);
    if (target) target.scrollIntoView({behavior: 'instant'});
    else window.scrollTo({top: 0, behavior: 'instant'});
  }

  mostra(location.hash);

  // Prima che il browser segua il link, la sezione deve essere già visibile.
  document.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    mostra(link.getAttribute('href'));
    setTimeout(posiziona, 0); // dopo che il browser ha aggiornato l'indirizzo
  }, true);

  // Pulsanti avanti/indietro del browser.
  window.addEventListener('hashchange', () => { mostra(location.hash); posiziona(); });
  document.addEventListener('DOMContentLoaded', () => {
    evidenzia(location.hash || '#inizio'); // il menu ora esiste
    if (location.hash) posiziona();
  });
})();
