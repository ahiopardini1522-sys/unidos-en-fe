// Estilo «Vigilia»: reacomoda el Inicio como en La Séptima Trompeta.
// Se carga después de app.js. No cambia datos ni funciones.
(() => {
  const $ = s => document.querySelector(s);
  const head = $('#v-inicio>.head');
  const verse = $('#v-inicio .verse');
  const top = $('#v-inicio .top-row');
  if (!head || !top) return;
  const box = head.firstElementChild;

  // sello del ministerio sobre el saludo
  const sello = document.createElement('img');
  sello.className = 'sello'; sello.src = 'icon-192.png'; sello.alt = '';
  box.insertBefore(sello, $('#hello'));

  // el versículo pasa al cielo
  if (verse) { verse.classList.add('en-cielo'); box.appendChild(verse); }
  top.classList.add('solo-reunion');

  // accesos rápidos
  const I = {
    ora: '<path d="M12 21s-7-4.4-7-10.5A4 4 0 0 1 12 8a4 4 0 0 1 7 2.5C19 16.6 12 21 12 21z"/>',
    asis: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18M9 15l2 2 4-4"/>',
    ens: '<path d="M2 5h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2zM22 5h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/>',
    miem: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
    meet: '<rect x="2" y="6" width="13" height="12" rx="2"/><path d="M15 10l7-4v12l-7-4"/>',
    agenda: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>',
    lectura: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    invitar: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>'
  };
  const svg = k => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[k] + '</svg>';
  const items = [
    ['ora', 'Pedir oración', () => { location.hash = 'ora'; setTimeout(() => $('#pPer')?.focus(), 400); }],
    ['meet', 'Entrar al Meet', () => $('#meetBtn')?.click()],
    ['ens', 'Enseñanzas', () => { location.hash = 'ens'; }],
    ['lectura', 'Mi lectura', () => { location.hash = 'ens'; setTimeout(() => $('#plBox')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300); }],
    ['asis', 'Asistencia', () => { location.hash = 'asis'; }],
    ['miem', 'Miembros', () => { location.hash = 'miem'; }],
    ['agenda', 'Agenda', () => $('#evList')?.closest('.card')?.scrollIntoView({ behavior: 'smooth', block: 'start' })],
    ['invitar', 'Invitar', () => document.querySelector('.invite')?.click()]
  ];
  const nav = document.createElement('nav');
  nav.className = 'accesos'; nav.setAttribute('aria-label', 'Accesos rápidos');
  items.forEach(([k, t, fn]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'acceso';
    b.innerHTML = '<span class="ic">' + svg(k) + '</span>' + t;
    b.onclick = fn; nav.appendChild(b);
  });
  top.after(nav);

  // color de la barra del navegador
  const m = document.querySelector('meta[name=theme-color]');
  if (m) m.content = '#08122A';
})();
