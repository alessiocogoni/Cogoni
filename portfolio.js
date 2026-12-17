'use strict';

const projects = {
  "titina": {
    "title": "Casa Titina",
    "category": "01 / OSPITALITÀ",
    "intro": "La presenza digitale di una casa vacanze, pensata per accompagnare chi cerca il suo prossimo soggiorno.",
    "sections": [
      [
        "L’obiettivo",
        "Presentare la struttura e rendere semplice il passaggio dalle informazioni alla richiesta di soggiorno."
      ],
      [
        "Il percorso",
        [
          "Fotografie e informazioni sulla casa.",
          "Scelta delle date e preventivo in base agli ospiti nell’applicazione locale.",
          "Gestione delle richieste in un’area riservata."
        ]
      ],
      [
        "Il valore del progetto",
        "Un percorso unico per valorizzare l’alloggio e facilitare le richieste di soggiorno."
      ],
      [
        "Apri il progetto",
        "Prova la demo online: usa dati di esempio e non invia nessuna richiesta."
      ]
    ],
    "demo": "progetti/titina/",
    "demoLabel": "Apri la demo di Casa Titina",
    "action": "Parliamo di un sito per la tua attività"
  },
  "daale": {
    "title": "Outlet DAALE",
    "category": "02 / E-COMMERCE",
    "intro": "Un progetto di e-commerce che unisce la consultazione del catalogo alle operazioni di gestione.",
    "sections": [
      [
        "L’obiettivo",
        "Organizzare prodotti e acquisti in un percorso riconoscibile, dalla scoperta del catalogo al carrello."
      ],
      [
        "Il progetto",
        [
          "Catalogo prodotti e schede di dettaglio.",
          "Carrello e gestione degli ordini.",
          "Pannello amministrativo e dati gestiti dal server."
        ]
      ],
      [
        "Il valore del progetto",
        "Una base digitale per presentare i prodotti e organizzare catalogo e ordini."
      ],
      [
        "Apri il progetto",
        "Prova la demo online: usa dati di esempio e non invia nessuna richiesta."
      ]
    ],
    "demo": "progetti/daale/",
    "demoLabel": "Apri la demo di Outlet DAALE",
    "action": "Parliamo del tuo e-commerce"
  },
  "ai-act": {
    "title": "AI ACT – Artificial Intelligence Compliance",
    "category": "03 / COMPLIANCE & WEB APPLICATION",
    "intro": "Un progetto personale per aiutare imprese e organizzazioni a strutturare il percorso di adeguamento al Regolamento europeo sull’intelligenza artificiale.",
    "sections": [
      [
        "L’obiettivo",
        "Tradurre gli adempimenti normativi e organizzativi in un percorso digitale accessibile e strutturato."
      ],
      [
        "La piattaforma",
        [
          "Registro dei sistemi IA e gestione di più organizzazioni.",
          "Screening orientativo di rischi, ruoli e obblighi.",
          "Piano d’azione, scadenze, formazione e documentazione.",
          "Guida locale con riferimenti alle fonti normative ufficiali."
        ]
      ],
      [
        "Tecnologie",
        "HTML, CSS e JavaScript. La versione dimostrativa conserva i dati nel browser; il progetto comprende anche un backend Node.js con SQLite per la modalità gestita."
      ],
      [
        "Il valore del progetto",
        "Un unico spazio di lavoro per raccogliere informazioni, pianificare attività e documentare le verifiche."
      ],
      [
        "Apri il progetto",
        "Accedi alla piattaforma dimostrativa in sviluppo. Usa dati di esempio, non informazioni aziendali riservate. La guida e gli screening non certificano la conformità né sostituiscono una valutazione legale."
      ]
    ],
    "demo": "https://alessiocogoni.github.io/ai-act/",
    "demoLabel": "Accedi alla piattaforma AI ACT",
    "action": "Parliamo della tua applicazione gestionale"
  },
  "sotto-la-torre": {
    "title": "Sotto la Torre",
    "category": "04 / RISTORAZIONE",
    "intro": "Il sito vetrina di un ristorante e pizzeria, con un’identità visiva ispirata alla tradizione sarda.",
    "sections": [
      ["L’obiettivo", "Presentare il locale e la sua cucina e rendere facile consultare il menu, trovare il ristorante e contattarlo."],
      ["Il progetto", ["Galleria fotografica del locale e dei piatti.", "Menu con pizze e bevande.", "Mappa, contatti e collegamenti ai social.", "Layout adattato a computer e smartphone."]],
      ["Tecnologie", "React, Vite, JavaScript e CSS."],
      ["Apri il progetto", "Apri la demo per navigare il sito."]
    ],
    "demo": "progetti/sotto-la-torre/index.html",
    "demoLabel": "Apri la demo di Sotto la Torre",
    "action": "Parliamo di un sito per il tuo locale"
  }
};

const menu = document.querySelector('.menu-toggle');
const navigation = document.getElementById('navigation');
const dropdown = document.getElementById('navDropdown');
const dialog = document.getElementById('projectDialog');
let opener;
let contactDestination = false;

function closeMenu(restoreFocus = false) {
  if (!dropdown.open) return;
  dropdown.open = false;
  if (restoreFocus) menu.focus({preventScroll: true});
}

const navLinks = Array.from(navigation.querySelectorAll('a'));
function markCurrent(hash = window.location.hash || '#inizio') {
  navLinks.forEach(link => {
    if (link.getAttribute('href') === hash) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
function focusDestination(hash) {
  const section = document.getElementById(hash.slice(1));
  if (!section) return;
  const heading = section.querySelector('h1,h2') || section;
  if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex','-1');
  heading.focus({preventScroll:true});
}
navLinks.forEach(link => link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
  closeMenu();
  const hash = link.getAttribute('href');
  markCurrent(hash);
  focusDestination(hash);
}));
markCurrent();
window.addEventListener('hashchange', () => markCurrent());
document.addEventListener('pointerdown', event => {
  if (dropdown.open && !dropdown.contains(event.target)) closeMenu();
});
document.addEventListener('focusin', event => {
  if (dropdown.open && !dropdown.contains(event.target)) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && dropdown.open) {
    event.preventDefault();
    closeMenu(true);
  }
});
window.addEventListener('pageshow', () => closeMenu());

const cards = [...document.querySelectorAll('.project')];
const filters = [...document.querySelectorAll('[data-filter]')];
filters.forEach(button => button.addEventListener('click', () => {
  filters.forEach(other => {
    const active = other === button;
    other.classList.toggle('active', active);
    other.setAttribute('aria-pressed', String(active));
  });
  cards.forEach(card => {
    card.hidden = button.dataset.filter !== 'all' && card.dataset.category !== button.dataset.filter;
  });
  cards.filter(card => !card.hidden).forEach(card => card.classList.add('in'));
  const count = cards.filter(card => !card.hidden).length;
  document.getElementById('filterCount').textContent = `${count} ${count === 1 ? 'progetto' : 'progetti'}`;
}));

function createElement(tag, text, className) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function showProject(button) {
  const project = projects[button.dataset.project];
  if (!project) return;
  opener = button;
  contactDestination = false;
  document.getElementById('dialogTitle').textContent = project.title;
  document.getElementById('dialogCategory').textContent = project.category;
  document.getElementById('dialogIntro').textContent = project.intro;
  const content = document.getElementById('dialogContent');
  content.replaceChildren();
  project.sections.forEach(([title, text]) => {
    const section = createElement('section', '', 'dialog-section');
    const body = createElement(Array.isArray(text) ? 'ul' : 'p');
    if (Array.isArray(text)) text.forEach(item => body.append(createElement('li', item)));
    else body.textContent = text;
    section.append(createElement('h3', title), body);
    content.append(section);
  });
  const actions = document.getElementById('dialogActions');
  actions.replaceChildren();
  const demo = createElement('a', project.demoLabel || 'Scopri il progetto', 'button button-orange');
  demo.href = project.demo;
  demo.target = '_blank';
  demo.rel = 'noopener noreferrer';
  const contact = createElement('a', project.action, 'text-link');
  contact.href = '#contatti';
  contact.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
    selectService(({titina:"web",daale:"commerce","ai-act":"application","sotto-la-torre":"web"})[button.dataset.project]);
    contactDestination = true;
    dialog.close();
  });
  actions.append(demo, contact);
  dialog.showModal();
  dialog.scrollTop = 0;
  document.body.style.overflow = 'hidden';
}

document.querySelectorAll('[data-project]').forEach(button => {
  button.addEventListener('click', () => showProject(button));
});
document.getElementById('closeDialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  const box = dialog.getBoundingClientRect();
  const outside = event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
  if (event.target === dialog && outside) dialog.close();
});
dialog.addEventListener('close', () => {
  document.body.style.overflow = '';
  if(contactDestination) { contactDestination = false; focusDestination('#contatti'); }
  else opener?.focus({preventScroll: true});
});

const email = 'acogoni06@gmail.com';
const contactForm = document.getElementById('contactForm');
const contactStatus = document.getElementById('contactStatus');
const fallback = document.getElementById('contactFallback');
const draft = document.getElementById('contactDraft');
const copy = document.getElementById('contactCopy');
const contactEndpoint = 'https://formsubmit.co/ajax/' + email;
// Gestiamo la validazione nel submit per mostrare sempre un feedback chiaro,
// anche quando i select personalizzati non superano la validazione nativa.
contactForm.noValidate = true;
let sending = false, fallbackText = '';
function selectService(value) {
  const field = document.getElementById('contactType');
  if (value && Array.from(field.options).some(option => option.value === value)) {
    field.value = value;
    field.dispatchEvent(new Event('change', {bubbles:true}));
    if (!sending) { fallback.hidden = true; fallbackText = ''; showContactStatus(''); }
  }
}
document.querySelectorAll('[data-service]').forEach(link => link.addEventListener('click', () => selectService(link.dataset.service)));
function readRequest() {
  const get = id => document.getElementById(id).value.trim();
  const selected = id => {const node=document.getElementById(id);return node.value ? node.options[node.selectedIndex].text : '';};
  const prefix=get('contactPhonePrefix'),number=get('contactPhone');
  return {name:get('contactName'),email:get('contactEmail'),phone:[prefix,number].filter(Boolean).join(' '),company:get('contactCompany'),type:selected('contactType'),budget:selected('contactBudget'),timing:selected('contactTiming'),message:get('contactMessage'),privacy:document.getElementById('contactPrivacy').checked};
}
function requestText(v) {
  return ['Nome: '+v.name,'Email: '+v.email,v.phone?'Telefono: '+v.phone:'',v.company?'Azienda: '+v.company:'','Servizio: '+v.type,v.budget?'Budget indicativo: '+v.budget:'',v.timing?'Tempistiche: '+v.timing:'','','Descrizione:',v.message].filter((line,i)=>line||i>=7).join('\n');
}
function validateRequest(v) {
  if(!v.name)return 'Inserisci il tuo nome e cognome.';
  if(!v.type)return 'Seleziona la tipologia del progetto.';
  if(!v.message)return 'Descrivi brevemente il progetto.';
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email))return 'Inserisci un indirizzo email valido.';
  if(!v.privacy)return 'Prendi visione dell’informativa privacy prima di inviare.';
  return '';
}
function makePayload(v) {
  const payload = new FormData(contactForm);
  payload.set('name',v.name);payload.set('email',v.email);payload.set('phone',v.phone||'Non indicato');payload.set('message',v.message);
  payload.set('Azienda',v.company||'Non indicata');payload.set('Tipo di richiesta',v.type);
  payload.set('Budget indicativo',v.budget||'Non indicato');payload.set('Tempistiche',v.timing||'Non indicate');
  payload.set('Informativa privacy','Presa visione');
  payload.set('_subject','Nuova richiesta cliente – '+v.type);
  payload.set('_replyto',v.email);
  payload.set('_template','box');payload.set('_captcha','false');payload.set('_url','https://alessiocogoni.com/');
  return payload;
}
function showContactStatus(text,state='info') {
  contactStatus.textContent=text;contactStatus.dataset.state=state;
}
function showFallback(values) {
  fallbackText=requestText(values);
  draft.href='mailto:'+email+'?subject='+encodeURIComponent('Nuova richiesta cliente – '+values.type)+'&body='+encodeURIComponent(fallbackText);
  fallback.hidden=false;
}
copy.addEventListener('click',async()=>{
  if(!fallbackText)return;
  try {await navigator.clipboard.writeText(fallbackText);showContactStatus('Richiesta copiata. Incollala nella tua email.');}
  catch {showContactStatus('Copia non disponibile. Apri la bozza email oppure seleziona il testo nel modulo.','error');}
});
contactForm.addEventListener('submit',async event=>{
  event.preventDefault();
  if(sending)return;
  const values=readRequest(), error=validateRequest(values);
  if(error){
    showContactStatus(error,'error');
    const target=!values.name?document.getElementById('contactName'):!values.email?document.getElementById('contactEmail'):!values.type?document.getElementById('contactTypeButton'):!values.message?document.getElementById('contactMessage'):document.getElementById('contactPrivacy');
    target?.focus({preventScroll:false});
    return;
  }
  if(document.getElementById('contactWebsite').value){showContactStatus('Invio bloccato. Riprova oppure usa il contatto diretto.','error');return;}
  const button=contactForm.querySelector('button[type="submit"]');
  sending=true;button.disabled=true;fallback.hidden=true;
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),60000);
  showContactStatus('Invio in corso… può volerci qualche secondo.');
  try {
    const payload=Object.fromEntries(makePayload(values).entries());
    const response=await fetch(contactEndpoint,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(payload),signal:controller.signal});
    const responseText=await response.text();
    let result={};
    try { result=JSON.parse(responseText); } catch { /* Una risposta non JSON non conferma l'invio. */ }
    // FormSubmit può rispondere HTTP 200 anche quando rifiuta la richiesta:
    // consideriamo riuscito solo l'esito esplicito success: "true".
    if(!response.ok||result.success===false||String(result.success).toLowerCase()==='false') {
      throw new Error(result.message||'FormSubmit non ha accettato la richiesta. Verifica l’attivazione del modulo.');
    }
    // Do not discard any edits made while the network request was pending.
    const unchanged=JSON.stringify(readRequest())===JSON.stringify(values);
    showContactStatus(unchanged?'Richiesta inviata correttamente! Grazie per avermi contattato.':'La richiesta precedente è stata inviata correttamente. Le nuove modifiche sono ancora nel modulo.','ok');
    if(unchanged)contactForm.reset();fallbackText='';
  } catch (error) {
    const reason=error?.name==='AbortError'?'Il servizio ha impiegato troppo tempo a rispondere.':(error?.message||'Errore di rete o servizio temporaneamente non disponibile.');
    showContactStatus('Invio non riuscito: '+reason+' I dati sono ancora nel modulo. Puoi riprovare oppure aprire una bozza email.','error');
    showFallback(readRequest());
  } finally {clearTimeout(timeout);sending=false;button.disabled=false;}
});
contactForm.addEventListener('input',()=>{if(!sending){if(!fallback.hidden)showFallback(readRequest());else fallbackText='';if(contactStatus.dataset.state==='ok')showContactStatus('');}});
// Statistiche reali: conteggio derivato dagli elementi effettivi del portfolio.
const statTargets = {
  projects: document.querySelectorAll('#progetti .project').length,
  services: document.querySelectorAll('#servizi .service-card').length,
  steps: document.querySelectorAll('#metodo .process-grid article').length
};
function revealStats() {
  document.querySelectorAll('[data-stat]').forEach(node => {
    const key = node.dataset.stat;
    const target = statTargets[key];
    if (typeof target !== 'number') return;
    node.textContent = String(target);
  });
}
const statsPanel = document.querySelector('.portfolio-stats');
if (statsPanel && 'IntersectionObserver' in window) {
  const statsObserver = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      revealStats();
      statsObserver.disconnect();
    }
  }, {threshold:0.2});
  statsObserver.observe(statsPanel);
} else {
  revealStats();
}
document.getElementById('year').textContent=new Date().getFullYear();
