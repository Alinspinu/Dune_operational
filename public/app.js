const cats = ['Grup sanitar', 'Zonă de nisip', 'Lipsuri bar', 'Consumabile', 'Observații'];
const blurbs = ['Curățenie', 'Curățenie', 'Produse și stocuri', 'Necesar de completat', 'Note din tură'];
const options = [
  ['Curățenie efectuată', 'Săpun și hârtie verificate', 'Coșuri golite'],
  ['Nisip curățat', 'Jucării strânse', 'Margini curățate'],
  ['Lapte', 'Cafea', 'Lapte vegetal', 'Sirop', 'Apă'],
  ['Șervețele', 'Pahare', 'Capace', 'Saci menajeri', 'Hârtie igienică', 'Săpun'],
  ['Echipamente', 'Siguranță', 'Clienți', 'Organizare'],
];
const states = ['Nou', 'În lucru', 'Rezolvat'];
const tabs = ['Panou', 'Istoric', 'Manager', 'Prelucrări', 'Ture', 'Consum'];
const dayNames = ['Lun', 'Mar', 'Mie', 'Joi', 'Vin', 'Sâm', 'Dum'];
const colors = ['sky', 'rose', 'red', 'peach', 'sun'];
const app = document.getElementById('app');
let session = null;
let page = 0;
let members = [];
let ownersMode = false;
let picked = null;
let reportCat = -1;
let reportIssue = false;
let chosen = [];

const lucide = {
  layoutDashboard: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  history: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
  chartNoAxesColumn: '<path d="M5 21v-6"/><path d="M12 21V3"/><path d="M19 21V9"/>',
  bookOpen: '<path d="M12 5v16"/><path d="M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z"/>',
  calendarDays: '<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M8 13h.01"/><path d="M12 13h.01"/><path d="M16 13h.01"/><path d="M8 17h.01"/><path d="M12 17h.01"/><path d="M16 17h.01"/>',
  receiptText: '<path d="M13 16H8"/><path d="M14 8H8"/><path d="M16 12H8"/><path d="M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  checkCircle2: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  clock3: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6h4"/>',
  bell: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>',
  logOut: '<path d="m16 17 5-5-5-5"/><path d="M21 12H9"/><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>',
  lockKeyhole: '<circle cx="12" cy="16" r="1"/><rect x="3" y="10" width="18" height="12" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/>',
  flag: '<path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  chevronLeft: '<path d="m15 18-6-6 6-6"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  clipboardList: '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
  refreshCw: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  repeat2: '<path d="m2 9 3-3 3 3"/><path d="M13 18H7a2 2 0 0 1-2-2V6"/><path d="m22 15-3 3-3-3"/><path d="M11 6h6a2 2 0 0 1 2 2v10"/>',
  inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
};
const icon = (name, size = 20, stroke = 2) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${lucide[name]}</svg>`;
const icons = [icon('layoutDashboard'), icon('history'), icon('chartNoAxesColumn'), icon('bookOpen'), icon('calendarDays'), icon('receiptText')];
const choiceMark = (on) => on ? icon('check', 18) : '<span class="box"></span>';
const hosts = ['Victor', 'Cristina', 'Radu'];
const quickProducts = ['Espresso', 'Cappuccino', 'Flat White', 'Latte', 'Apă plată', 'Limonadă', 'Croissant', 'Pizza Margherita'];

function brand() {
  return `<svg class="duneLogo" role="img" aria-label="Dune Cotroceni" viewBox="188 76 1418 687"><image href="/dune-cotroceni-header.png" width="1826" height="878"/></svg>`;
}

function art(n) {
  const drawings = [
    '<path fill="#72d1bc" d="M40 31h20l-1 14q15 12 14 31q0 7-7 7H30q-7 0-5-8l10-25 7-7z"/><path d="M40 35v-9l-10-4v-7l32-2q8 0 14 12l-17 1v9z"/>',
    '<path d="M15 82q12-23 27-16 13-27 41-5 17 2 24 21z" fill="#ffd07a"/><path fill="#ff945c" d="M21 41h48l-6 39q-19 6-36 0z"/>',
    '<path d="M43 40q0 37 24 37t26-37z"/><ellipse cx="68" cy="40" rx="25" ry="8" fill="#ae7354"/>',
    '<path fill="#86bfec" d="M21 21h33l-4 57H28z"/><path fill="#acd7f7" d="M48 43l25-9 29 10v31L77 85 48 74z"/>',
    '<rect x="25" y="16" width="57" height="66" rx="6" fill="#f39d9e"/><path fill="#ffbb67" d="M58 77l4-16 31-35q5-4 12 7L73 70z"/>',
  ];
  return `<svg aria-hidden="true" viewBox="0 0 120 96" fill="#fffdf5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="57" cy="84" rx="45" ry="5" fill="currentColor" opacity=".14" stroke="none"/>${drawings[n]}</svg>`;
}

async function api(path, options = {}) {
  const response = await fetch(path, { credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, ...options });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401) {
    session = null;
    await login();
    throw new Error('Sesiunea a expirat.');
  }
  if (!response.ok) throw new Error(data.error || data.message || 'Cererea a eșuat.');
  return data;
}

function today() {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Bucharest' });
}
function hour(time) {
  return new Date(time).toLocaleTimeString('ro-RO', { timeZone: 'Europe/Bucharest', hour: '2-digit', minute: '2-digit' });
}
function dayLabel(time) {
  return new Date(time).toLocaleDateString('sv-SE', { timeZone: 'Europe/Bucharest' });
}
function monday(date) {
  const value = new Date(`${date}T12:00:00Z`);
  value.setUTCDate(value.getUTCDate() - ((value.getUTCDay() + 6) % 7));
  return value.toISOString().slice(0, 10);
}
function addDays(date, n) {
  const value = new Date(`${date}T12:00:00Z`);
  value.setUTCDate(value.getUTCDate() + n);
  return value.toISOString().slice(0, 10);
}
function short(date) {
  return `${date.slice(8)}.${date.slice(5, 7)}`;
}
function money(value) {
  return `${Number(value || 0).toLocaleString('ro-RO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} lei`;
}
function manage() {
  return session && session.role !== 'staff';
}
function firstName(name) {
  return String(name || '').trim().split(/\s+/)[0] || '';
}

async function login() {
  let team;
  try {
    team = await fetch('/api/team').then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Echipa nu s-a putut încărca.');
      return data;
    });
  } catch (error) {
    app.innerHTML = `<main class="wrap login"><h1>Dune Cotroceni</h1><p class="warn">${error.message}</p></main>`;
    return;
  }
  members = team.members || [];
  const shown = members.filter((person) => ownersMode ? person.role === 'owner' : person.role !== 'owner');
  if (!picked) {
    app.innerHTML = `<header><div class="wrap bar">${brand()}<div class="clock">${icon('lockKeyhole', 18)}Operațiuni</div></div></header>
      <main class="wrap login"><h1>${ownersMode ? 'Acces proprietari' : 'Cine este în tură?'}</h1>
      <p>${ownersMode ? 'Alege profilul pentru administrare.' : 'Alege profilul tău pentru a continua.'}</p>
      <div class="people">${shown.map((person, i) => `<button class="person c${[0, 1, 2, 4, 3][i % 5]}" data-id="${person.id}"><span>${firstName(person.name)[0]}</span><strong>${firstName(person.name)}</strong><small>${person.position || (person.role === 'owner' ? 'Proprietar' : person.role === 'manager' ? 'Manager' : 'Angajat')}</small></button>`).join('')}</div>
      <button class="link switch" id="switch">${ownersMode ? icon('users', 18) : icon('lockKeyhole', 17)}${ownersMode ? 'Înapoi la echipa din tură' : 'Acces proprietari'}</button></main>`;
    app.querySelectorAll('.person').forEach((button) => button.addEventListener('click', () => {
      picked = members.find((person) => person.id === button.dataset.id);
      login();
    }));
    app.querySelector('#switch').addEventListener('click', () => {
      ownersMode = !ownersMode;
      login();
    });
    return;
  }
  const status = await fetch('/api/team', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'status', employeeId: picked.id }) }).then((response) => response.json());
  app.innerHTML = `<header><div class="wrap bar">${brand()}<div class="clock">${icon('lockKeyhole', 18)}Operațiuni</div></div></header>
    <main class="wrap login"><h1>${firstName(picked.name)}</h1><p>${picked.position || ''}</p>
    <section class="pin"><form>
      ${status.ready ? '' : '<label>Cod de activare<input name="activation" inputmode="numeric" maxlength="6" autocomplete="off" required></label>'}
      <label>${status.ready ? 'PIN' : 'Alege un PIN de 6 cifre'}<input name="pin" type="password" inputmode="numeric" maxlength="6" placeholder="••••••" required></label>
      <button class="submit">Continuă</button>
    </form>
    ${!status.ready && picked.role === 'owner' ? '<button class="link" id="boot">Prima activare a proprietarului</button>' : ''}
    ${!status.ready && picked.role !== 'owner' ? '<p>Cere proprietarului să activeze profilul din Echipă.</p>' : ''}
    <button class="link" id="back">Alege alt profil</button><p class="warn" role="alert"></p><p class="hint" id="code"></p></section></main>`;
  app.querySelector('#back').addEventListener('click', () => {
    picked = null;
    login();
  });
  app.querySelector('#boot')?.addEventListener('click', async () => {
    try {
      const result = await api('/api/team', { method: 'POST', body: JSON.stringify({ action: 'activate', employeeId: picked.id }) });
      app.querySelector('#code').textContent = `Codul tău este ${result.code}. Este valabil 5 minute.`;
    } catch (error) {
      app.querySelector('.warn').textContent = error.message;
    }
  });
  app.querySelector('form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(event.target);
    try {
      session = await api('/api/team', { method: 'POST', body: JSON.stringify({ employeeId: picked.id, pin: data.get('pin'), activation: data.get('activation') }) });
      picked = null;
      page = session.role === 'owner' ? 2 : 0;
      await shell();
    } catch (error) {
      app.querySelector('.warn').textContent = error.message;
    }
  });
}

async function shell() {
  app.innerHTML = `<header><div class="wrap bar">${brand()}<nav>${tabs.map((tab, i) => {
    if (i === 2 && !manage()) return '';
    if (i === 0 && session.role === 'owner') return '';
    return `<button data-page="${i}" ${page === i ? 'aria-current="page"' : ''}>${icons[i]}${tab}${i === 3 ? '<b class="unread" hidden></b>' : ''}</button>`;
  }).join('')}</nav><div class="account">${session.role === 'owner' ? `<button id="team">${icon('users', 18)}Echipă</button>` : ''}<button id="exit" aria-label="${'Ieși din profilul ' + firstName(session.name)}">${firstName(session.name)} · Ieși${icon('logOut', 18)}</button></div></div></header>
  <main class="wrap" id="main"></main>
  <dialog id="report"></dialog>`;
  app.querySelectorAll('[data-page]').forEach((button) => button.addEventListener('click', () => {
    page = Number(button.dataset.page);
    markNav();
    render();
  }));
  app.querySelector('#exit').addEventListener('click', async () => {
    await api('/api/team', { method: 'POST', body: JSON.stringify({ action: 'exit' }) });
    session = null;
    login();
  });
  app.querySelector('#team')?.addEventListener('click', openTeam);
  await refreshNoticePill();
  await render();
}

function confirmedBy(row, person) {
  return (row.seen || []).some((item) => item.employeeId === person.id || item.name === person.name);
}

async function refreshNoticePill() {
  const pill = app.querySelector('.unread');
  if (!pill || !session) return;
  if (!members.length) members = (await fetch('/api/team').then((response) => response.json())).members || [];
  const rows = await api('/api/notices');
  const staff = members.filter((person) => person.role === 'staff');
  const count = rows.filter((row) => manage()
    ? staff.some((person) => !confirmedBy(row, person))
    : !confirmedBy(row, session)).length;
  pill.hidden = count === 0;
  pill.textContent = count ? String(count) : '';
}

function markNav() {
  app.querySelectorAll('[data-page]').forEach((button) => {
    if (Number(button.dataset.page) === page) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
}

async function render() {
  markNav();
  const main = document.getElementById('main');
  const title = ['Raportare rapidă', 'Istoric raportări', 'Panou manager', 'Prelucrări', 'Orarul turelor', 'Consum intern și reduceri'][page];
  const date = new Date().toLocaleDateString('ro-RO', { timeZone: 'Europe/Bucharest', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  main.innerHTML = `<div class="heading"><h1>${title}</h1><div class="date">${icon('calendarDays', 19)}${date}</div></div><div id="body">Se încarcă…</div>`;
  try {
    if (page <= 2) await renderReports();
    else if (page === 3) await renderNotices();
    else if (page === 4) await renderShifts();
    else await renderConsumption();
  } catch (error) {
    document.getElementById('body').innerHTML = `<button class="warn">${icon('refreshCw', 18)}${error.message}</button>`;
  }
}

function rowHtml(row, withDate) {
  return `<button class="row" data-id="${row._id}"><span class="mini c${row.cat}">${art(row.cat)}</span><span class="info"><strong>${row.urgent ? `<span class="urgentFlag">${icon('flag', 16)}</span>` : ''}${row.title}${row.qty ? ' · ' + row.qty : ''}</strong><small>${firstName(row.performedBy || row.author || '')} · ${cats[row.cat]}${row.notes ? ' · ' + row.notes : ''}</small></span><time>${withDate ? dayLabel(row.time).split('-').reverse().join('.') + ' · ' : ''}${hour(row.time)}</time><span class="badge s${row.status}">${states[row.status]} ${icon('chevronDown', 15)}</span></button>`;
}

async function renderReports() {
  const rows = await api('/api/reports');
  const body = document.getElementById('body');
  const daily = rows.filter((row) => dayLabel(row.time) === today());
  const active = rows.filter((row) => row.status !== 2).sort((a, b) => b.urgent - a.urgent || a.time - b.time);
  if (page === 0) {
    body.innerHTML = `${session.role !== 'owner' ? '<aside class="clean-alert" id="reminder"></aside>' : ''}<div class="cards">${cats.map((cat, i) => `<button class="card c${i}" data-cat="${i}">${art(i)}<span class="plus">${icon('plus', 21)}</span><strong>${cat}</strong><small>${blurbs[i]}</small></button>`).join('')}</div>
      <section><div class="top"><h2>Activitate azi</h2><button class="link" data-page="1">${icon('history', 18)}Vezi istoricul</button></div>
      <div class="counts">${states.map((state, i) => `<button data-status="${i}"><i class="dot s${i}"></i>${state} <b>${daily.filter((row) => row.status === i).length}</b></button>`).join('')}</div>
      <div id="list">${daily.length ? daily.map((row) => rowHtml(row, false)).join('') : `<div class="empty"><span>${icon('clipboardList', 34, 1.6)}</span><strong>Nicio raportare astăzi</strong><p>Alege o categorie de mai sus pentru prima raportare.</p></div>`}</div></section>`;
    body.querySelector('[data-page]')?.addEventListener('click', () => { page = 1; render(); });
    body.querySelectorAll('[data-status]').forEach((button) => button.addEventListener('click', () => {
      const status = Number(button.dataset.status);
      const filtered = daily.filter((row) => row.status === status);
      body.querySelector('#list').innerHTML = filtered.length ? filtered.map((row) => rowHtml(row, false)).join('') : `<div class="empty"><span>${icon('clipboardList', 34, 1.6)}</span><strong>Nicio raportare cu acest status.</strong></div>`;
      bindRows(rows);
    }));
    await paintReminder(rows);
  } else if (page === 1) {
    body.innerHTML = `<section><div class="filters"><input aria-label="Zi" type="date" id="day"><div class="select"><select id="cat" aria-label="Toate categoriile"><option value="-1">Toate categoriile</option>${cats.map((cat, i) => `<option value="${i}">${cat}</option>`).join('')}</select>${icon('chevronDown', 16)}</div><div class="select"><select id="status" aria-label="Toate statusurile"><option value="-1">Toate statusurile</option>${states.map((state, i) => `<option value="${i}">${state}</option>`).join('')}</select>${icon('chevronDown', 16)}</div></div><div id="list">${rows.map((row) => rowHtml(row, true)).join('') || `<div class="empty"><span>${icon('clipboardList', 34, 1.6)}</span><strong>Nicio raportare găsită</strong></div>`}</div></section>`;
    const apply = () => {
      const day = body.querySelector('#day').value;
      const cat = Number(body.querySelector('#cat').value);
      const status = Number(body.querySelector('#status').value);
      const filtered = rows.filter((row) => (!day || dayLabel(row.time) === day) && (cat < 0 || row.cat === cat) && (status < 0 || row.status === status));
      body.querySelector('#list').innerHTML = filtered.map((row) => rowHtml(row, true)).join('') || `<div class="empty"><span>${icon('clipboardList', 34, 1.6)}</span><strong>Nicio raportare găsită</strong></div>`;
      bindRows(rows);
    };
    body.querySelectorAll('input,select').forEach((field) => field.addEventListener('change', apply));
  } else {
    const repeats = new Map();
    for (const row of rows) if (!row.routine && row.time >= Date.now() - 7 * 86400000) {
      const key = row.cat + row.title.toLowerCase();
      repeats.set(key, [...(repeats.get(key) || []), row]);
    }
    const repeated = [...repeats.values()].filter((group) => group.length > 1);
    body.innerHTML = `<div class="manager"><section><div class="top"><h2>${icon('flag', 20)}Priorități (${active.length})</h2></div><p>Mai întâi urgențele, apoi cele mai vechi raportări deschise.</p>${active.map((row) => rowHtml(row, true)).join('') || `<div class="empty"><span>${icon('clipboardList', 34, 1.6)}</span><strong>Nimic de rezolvat</strong></div>`}</section>
      <section><div class="top"><h2>${icon('repeat2', 21)}Se repetă</h2></div><p>Ultimele 7 zile, fără verificări de rutină.</p>${repeated.map((group) => `<button class="row"><span class="info"><strong>${group[0].title}</strong><small>${cats[group[0].cat]} · Vezi istoricul complet</small></span><b>${group.length}×</b></button>`).join('') || `<div class="empty">${icon('inbox', 24)}<strong>Niciun element repetat</strong></div>`}</section></div>`;
  }
  body.querySelectorAll('[data-cat]').forEach((button) => button.addEventListener('click', () => openReport(Number(button.dataset.cat))));
  bindRows(rows);
}

function bindRows(rows) {
  document.querySelectorAll('.row[data-id]').forEach((button) => button.addEventListener('click', () => {
    const row = rows.find((item) => item._id === button.dataset.id);
    if (row) openDetail(row);
  }));
}

function openReport(cat) {
  reportCat = cat;
  reportIssue = false;
  chosen = [];
  paintReport();
  document.getElementById('report').showModal();
}

function openDetail(row) {
  const dialog = document.getElementById('report');
  dialog.innerHTML = `<div class="top"><h2><span class="mini c${row.cat}">${art(row.cat)}</span>${cats[row.cat]}</h2><button aria-label="Închide" id="close">${icon('x')}</button></div>
    <p>${new Date(row.time).toLocaleString('ro-RO', { timeZone: 'Europe/Bucharest' })}${row.urgent ? ' · Urgent' : ''}</p>
    <h3>${row.title}${row.qty ? ' · ' + row.qty : ''}</h3><p class="notes">${row.notes || ''}</p>
    <p>${row.performedBy ? 'Curățenie efectuată de ' + firstName(row.performedBy) + ' · ' : ''}${row.author ? 'Profil folosit: ' + firstName(row.author) : ''}</p>
    ${manage() ? `<strong>Schimbă statusul</strong><div class="choices">${states.map((state, i) => `<button data-status="${i}" aria-pressed="${row.status === i}">${state}</button>`).join('')}</div>` : `<strong>${states[row.status]}</strong>`}`;
  dialog.querySelector('#close').onclick = () => dialog.close();
  dialog.querySelectorAll('[data-status]').forEach((button) => button.addEventListener('click', async () => {
    await api('/api/reports', { method: 'PATCH', body: JSON.stringify({ id: row._id, status: Number(button.dataset.status) }) });
    dialog.close();
    render();
  }));
  dialog.showModal();
}

function paintReport() {
  const dialog = document.getElementById('report');
  const clean = reportCat < 2;
  const stock = reportCat === 2 || reportCat === 3;
  dialog.innerHTML = `<div class="top"><h2><span class="mini c${reportCat}">${art(reportCat)}</span>${cats[reportCat]}</h2><button aria-label="Închide" id="close">${icon('x')}</button></div>
    <form>
      ${clean ? `<div class="choices"><button type="button" data-issue="0" aria-pressed="${!reportIssue}">Verificare efectuată</button><button type="button" data-issue="1" aria-pressed="${reportIssue}">Problemă</button></div>` : ''}
      ${clean && !reportIssue ? `<strong>Cine a făcut curățenia?</strong><div class="choices"><button type="button" aria-pressed="true">${icon('check', 18)}${firstName(session.name)}</button></div><small>Ora se înregistrează automat la salvare.</small>` : ''}
      ${!reportIssue ? `<strong>${clean ? 'Ce ai făcut?' : stock ? 'Ce lipsește?' : 'Subiect'}</strong><div class="choices">${options[reportCat].map((item) => `<button type="button" data-opt="${item}" aria-pressed="${chosen.includes(item)}">${choiceMark(chosen.includes(item))}${item}</button>`).join('')}</div>` : ''}
      ${!clean || reportIssue ? `<label>${stock ? 'Alt produs' : reportIssue ? 'Ce trebuie rezolvat?' : 'Titlu'}<input name="title" maxlength="100"></label>` : ''}
      ${stock ? '<label>Cantitate (opțional)<input name="qty" maxlength="30" placeholder="Ex. 2 litri sau 3 pachete"></label>' : ''}
      <label>Comentarii (opțional)<textarea name="notes" maxlength="600" rows="2"></textarea></label>
      ${!clean || reportIssue ? '<label class="urgent"><input type="checkbox" name="urgent"> Urgent</label>' : ''}
      <button class="submit">${clean && !reportIssue ? 'Salvează ca rezolvat' : 'Salvează raportarea'}</button>
      <p class="warn" role="alert"></p>
    </form>`;
  dialog.querySelector('#close').onclick = () => dialog.close();
  dialog.querySelectorAll('[data-issue]').forEach((button) => button.addEventListener('click', () => {
    reportIssue = button.dataset.issue === '1';
    chosen = [];
    paintReport();
  }));
  dialog.querySelectorAll('[data-opt]').forEach((button) => button.addEventListener('click', () => {
    const item = button.dataset.opt;
    chosen = stock ? [item] : chosen.includes(item) ? chosen.filter((value) => value !== item) : [...chosen, item];
    paintReport();
  }));
  dialog.querySelector('form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(event.target);
    const title = (stock && chosen[0]) || String(data.get('title') || '').trim() || chosen.join(', ');
    if (!title) {
      dialog.querySelector('.warn').textContent = stock ? 'Alege sau scrie un produs.' : 'Bifează o opțiune sau scrie un comentariu.';
      return;
    }
    try {
      await api('/api/reports', { method: 'POST', body: JSON.stringify({ cat: reportCat, title, notes: data.get('notes'), qty: data.get('qty'), urgent: data.get('urgent') === 'on', routine: clean && !reportIssue, performedBy: session.name }) });
      dialog.close();
      render();
    } catch (error) {
      dialog.querySelector('.warn').textContent = error.message;
    }
  });
}

async function paintReminder(rows) {
  const box = document.getElementById('reminder');
  if (!box) return;
  const start = today();
  let shifts = [];
  try {
    const data = await api(`/api/shifts?start=${monday(start)}`);
    shifts = (data.days || []).flatMap((day) => (day.shifts || []).filter((shift) => shift.employeeId === session.id).map((shift) => ({ ...shift, date: day.date })));
  } catch {
    box.innerHTML = '<strong>Orarul nu poate fi actualizat.</strong>';
    return;
  }
  const shift = shifts.find((item) => item.date === start);
  const now = new Date();
  const hourNow = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Bucharest', hour: '2-digit', hourCycle: 'h23' }).format(now));
  const cat = hourNow % 2 === 0 ? 1 : 0;
  const label = cat ? 'Zona de nisip' : 'Grupuri sanitare';
  const done = rows.some((row) => row.cat === cat && row.routine === 1 && dayLabel(row.time) === start && new Date(row.time).getHours() === now.getHours());
  const onShift = shift && shift.start && shift.end;
  box.className = 'clean-alert' + (onShift && !done ? ' pending' : '');
  box.innerHTML = `${done ? icon('checkCircle2', 22) : icon('bell', 22)}<div class="clean-text"><strong>${onShift && !done ? String(hourNow).padStart(2, '0') + ':00 · ' + label : done ? label + ' · verificat' : 'Alerte de curățenie'}</strong><span>Ore pare · Nisip / Ore impare · Grupuri sanitare</span></div>${onShift && !done ? `<button class="clean-action" id="report-now">Raportează</button>` : ''}`;
  box.querySelector('#report-now')?.addEventListener('click', () => openReport(cat));
}

async function renderNotices() {
  const rows = await api('/api/notices');
  if (!members.length) members = (await fetch('/api/team').then((response) => response.json())).members || [];
  const staff = members.filter((person) => person.role === 'staff');
  const body = document.getElementById('body');
  body.innerHTML = `<div class="notices"><div class="toolbar">${manage() ? `<button class="new" id="new-notice">${icon('plus', 19)}Prelucrare nouă</button>` : ''}</div>
    ${manage() ? '<section id="notice-form" hidden><form><h2>Prelucrare nouă</h2><label>Titlu<input name="title" maxlength="120" required></label><label>Instrucțiuni<textarea name="body" rows="5" maxlength="8000" required></textarea></label><button class="new">Publică pentru echipă</button></form></section>' : ''}
    ${rows.map((row) => `<section><div class="top"><h2>${row.title}</h2><span class="badge ${confirmedBy(row, session) ? 's2' : 's0'}">${manage() ? `${staff.filter((person) => confirmedBy(row, person)).length} / ${staff.length} angajați` : confirmedBy(row, session) ? 'Confirmată' : 'De confirmat'}</span></div><p>${firstName(row.author)}</p><div class="instructions">${row.body}</div>${confirmedBy(row, session) ? `<div class="signed">${icon('checkCircle2', 22)}<strong>Confirmat</strong></div>` : `<div class="notice-confirm"><div><strong>Confirmare personală · ${firstName(session.name)}</strong><p>Confirm că am citit și am înțeles instrucțiunile.</p></div><button class="new" data-notice="${row._id}">${icon('checkCircle2', 21)}Confirm prelucrarea</button></div>`}${manage() ? `<h3>Confirmările angajaților</h3><div class="receipts">${staff.map((person) => { const seen = confirmedBy(row, person); return `<div class="${seen ? 'signed' : ''}">${seen ? icon('checkCircle2', 19) : icon('clock3', 19)}<div>${firstName(person.name)}<small>${seen ? 'Confirmat' : 'În așteptare'}</small></div></div>`; }).join('')}</div>` : ''}</section>`).join('') || `<section class="empty">${icon('bookOpen', 32)}<strong>Nicio prelucrare publicată</strong></section>`}</div>`;
  await refreshNoticePill();
  body.querySelector('#new-notice')?.addEventListener('click', () => {
    body.querySelector('#notice-form').hidden = false;
  });
  body.querySelector('#notice-form form')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(event.target);
    await api('/api/notices', { method: 'POST', body: JSON.stringify({ title: data.get('title'), body: data.get('body') }) });
    render();
  });
  body.querySelectorAll('[data-notice]').forEach((button) => button.addEventListener('click', () => api('/api/notices', { method: 'POST', body: JSON.stringify({ notice: button.dataset.notice }) }).then(async () => { await refreshNoticePill(); render(); })));
}

let week = monday(today());
let pontajView = false;

async function renderShifts() {
  const data = await api(`/api/shifts?start=${week}`);
  const team = members.length ? members : (await fetch('/api/team').then((r) => r.json())).members;
  const staff = team.filter((person) => person.role !== 'owner');
  const dates = dayNames.map((_, i) => addDays(week, i));
  const body = document.getElementById('body');
  const shiftOf = (person, date) => {
    const day = (data.days || []).find((item) => item.date === date);
    return (day?.shifts || []).find((shift) => shift.employeeId === person.id);
  };
  const punchOf = (person, date) => (data.attendance || []).find((row) => row.employeeId === person.id && row.date === date);
  body.innerHTML = `<div class="shifts"><div class="weekTools"><div class="weekPick"><button id="prev" aria-label="Săptămâna anterioară">${icon('chevronLeft')}</button><label>${icon('calendarDays', 18)}${short(week)} – ${short(dates[6])}.${dates[6].slice(0, 4)}</label><button id="next" aria-label="Săptămâna următoare">${icon('chevronRight')}</button></div><button class="link" id="current">Săptămâna curentă</button><div class="choices"><button aria-pressed="${!pontajView}" id="plan">Program</button><button aria-pressed="${pontajView}" id="punch">Pontaj</button></div></div>
    <section class="gridScroll"><table><thead><tr><th>Echipă</th>${dates.map((date, i) => `<th class="${date === today() ? 'today' : ''}">${dayNames[i]} <small>${short(date)}</small></th>`).join('')}</tr></thead>
    <tbody>${staff.map((person, i) => `<tr class="${colors[i % colors.length]}"><th><i></i>${firstName(person.name)}</th>${dates.map((date) => {
      const shift = shiftOf(person, date);
      const punch = punchOf(person, date);
      const text = pontajView ? (punch ? `${punch.start || '—'}–${punch.end || '—'}` : '') : (shift ? (shift.leave ? 'Concediu' : shift.medical ? 'Medical' : `${shift.start}–${shift.end}`) : '');
      return `<td><button class="${text ? 'planned' : ''}" data-person="${person.id}" data-date="${date}" ${manage() || text ? '' : 'disabled'}>${text || (manage() ? icon('plus', 16) : '–')}${!pontajView && punch?.start ? `<small>${icon('check', 14)}${punch.hours || 0} h</small>` : ''}</button></td>`;
    }).join('')}</tr>`).join('')}</tbody></table></section>
    ${manage() ? '<p class="help">Apasă pe o tură pentru a o modifica. Folosește + pentru o tură nouă. Pontajul se citește din FlowManager.</p>' : ''}
    <section class="summary"><h2>Ore pe săptămână</h2><div class="gridScroll"><table><thead><tr><th>Echipă</th><th>Planificate</th><th>Efectuate</th></tr></thead><tbody>${staff.map((person, i) => {
      const planned = dates.reduce((sum, date) => sum + (shiftOf(person, date)?.hours || 0), 0);
      const worked = dates.reduce((sum, date) => sum + (punchOf(person, date)?.hours || 0), 0);
      return `<tr class="${colors[i % colors.length]}"><th><i></i>${firstName(person.name)}</th><td>${planned} h</td><td><strong>${worked} h</strong></td></tr>`;
    }).join('')}</tbody></table></div></section></div>
    <dialog id="shift"><form><div class="top"><h2 id="shift-title">Tură</h2><button type="button" id="close-shift" aria-label="Închide">${icon('x')}</button></div><strong>Program planificat</strong><div class="pair"><label>De la<input name="start" type="time" value="09:00"></label><label>Până la<input name="end" type="time" value="17:00"></label></div><label class="urgent"><input name="leave" type="checkbox"> Concediu</label><label class="urgent"><input name="medical" type="checkbox"> Medical</label><p class="warn"></p><button class="submit">Salvează programul</button><button type="button" class="warn" id="drop">Elimină tura</button></form></dialog>`;
  body.querySelector('#prev').onclick = () => { week = addDays(week, -7); render(); };
  body.querySelector('#next').onclick = () => { week = addDays(week, 7); render(); };
  body.querySelector('#current').onclick = () => { week = monday(today()); render(); };
  body.querySelector('#plan').onclick = () => { pontajView = false; render(); };
  body.querySelector('#punch').onclick = () => { pontajView = true; render(); };
  const dialog = body.querySelector('#shift');
  let editing = null;
  body.querySelectorAll('[data-person]').forEach((button) => button.addEventListener('click', () => {
    if (!manage()) return;
    const person = staff.find((item) => item.id === button.dataset.person);
    const shift = shiftOf(person, button.dataset.date);
    editing = { person, date: button.dataset.date, stamp: shift?.stamp || '' };
    dialog.querySelector('#shift-title').textContent = `${firstName(person.name)} · ${short(button.dataset.date)}`;
    if (shift) {
      dialog.querySelector('[name=start]').value = shift.start || '09:00';
      dialog.querySelector('[name=end]').value = shift.end || '17:00';
      dialog.querySelector('[name=leave]').checked = !!shift.leave;
      dialog.querySelector('[name=medical]').checked = !!shift.medical;
    }
    dialog.showModal();
  }));
  dialog.querySelector('#close-shift').onclick = () => dialog.close();
  dialog.querySelector('form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const fields = new FormData(event.target);
    try {
      await api('/api/shifts', { method: 'POST', body: JSON.stringify({ date: editing.date, employeeId: editing.person.id, start: fields.get('start'), end: fields.get('end'), leave: fields.get('leave') === 'on', medical: fields.get('medical') === 'on', stamp: editing.stamp }) });
      dialog.close();
      render();
    } catch (error) {
      dialog.querySelector('.warn').textContent = error.message;
    }
  });
  dialog.querySelector('#drop').onclick = async () => {
    if (!confirm('Elimini această tură din program?')) return;
    await api('/api/shifts', { method: 'POST', body: JSON.stringify({ date: editing.date, employeeId: editing.person.id, remove: true, stamp: editing.stamp }) });
    dialog.close();
    render();
  };
}

async function renderConsumption() {
  const month = today().slice(0, 7);
  const bills = await api(`/api/consumption?month=${month}`);
  const protocol = await api(`/api/protocol?month=${month}`);
  const body = document.getElementById('body');
  const people = [...new Set(bills.map((bill) => bill.name))];
  body.innerHTML = `<div class="ledger"><div class="choices ledger-tabs"><button aria-pressed="true" id="tab-c">Consum și reduceri</button><button aria-pressed="false" id="tab-p">Protocol</button></div>
    <div id="consum"><div class="tools"><input type="month" value="${month}" disabled></div>
    <section><h2>${session.role === 'owner' ? 'Centralizator lunar' : firstName(session.name) + ' · Situația lunii'}</h2><div class="gridScroll"><table><thead><tr><th>Angajat</th><th>Total</th><th>Achitat</th><th>De achitat</th></tr></thead><tbody>${people.map((name) => {
      const rows = bills.filter((bill) => bill.name === name);
      const total = rows.reduce((sum, bill) => sum + bill.total, 0);
      const paid = rows.filter((bill) => bill.paid).reduce((sum, bill) => sum + bill.total, 0);
      return `<tr><th>${firstName(name)}</th><td>${money(total)}</td><td>${money(paid)}</td><td>${money(total - paid)}</td></tr>`;
    }).join('')}</tbody></table></div><p>Bonurile vin din FlowManager. Confirmarea plății rămâne în aplicație.</p></section>
    <section><div class="tools"><h2>Înregistrări</h2></div>${bills.map((bill) => `<div class="purchase"><div><strong>${firstName(bill.name)}</strong><p>${bill.lines.map((line) => `${line.qty} × ${line.name}`).join(', ')}</p><small>${bill.paid ? 'Achitat' : 'De achitat'}${bill.markedBy ? ' · ' + bill.markedBy : ''}</small></div><strong>${money(bill.total)}</strong>${session.role === 'owner' && !bill.paid ? `<button class="link" data-bill="${bill.id}">Confirmă plata</button>` : ''}</div>`).join('') || '<p>Nu există înregistrări pentru această selecție.</p>'}</section></div>
    <div id="protocol" class="protocol" hidden><section><form id="protocol-form"><h2>Pentru cine este comanda?</h2><div class="choices hosts" id="hosts">${hosts.map((name) => `<button type="button" data-host="${name}">${name}</button>`).join('')}</div><label>Produs<input name="product" required maxlength="100" placeholder="Scrie sau alege un produs"></label><div class="choices" id="quick"></div><small id="menu-note"></small><div class="tools"><div class="stepper"><button type="button" id="minus" aria-label="Scade cantitatea">${icon('minus', 18)}</button><strong id="qty-label">1 buc.</strong><button type="button" id="plus" aria-label="Crește cantitatea">${icon('plus', 18)}</button></div><label>Cost unitar în lei (opțional)<input name="price" inputmode="decimal" placeholder="De completat"></label></div><button class="submit" id="protocol-save" disabled>Adaugă la protocol</button><small>Înregistrat de ${firstName(session.name)} · Separat de soldul angajaților</small></form></section>
    <section><h2>${session.role === 'owner' ? 'Protocol lunar' : 'Înregistrările tale de protocol'}</h2>${session.role === 'owner' ? `<div class="hostTotals">${hosts.map((name) => { const rows = protocol.filter((row) => row.person === name && row.status !== 'void'); return `<div><strong>${name} · ${rows.reduce((sum, row) => sum + row.qty, 0)} buc.</strong><p>${money(rows.reduce((sum, row) => sum + row.qty * (row.unit || 0), 0) / 100)} cost cunoscut</p></div>`; }).join('')}</div>` : ''}${protocol.filter((row) => row.status !== 'void').map((row) => `<div class="purchase"><div><strong>${row.person} · ${row.qty} × ${row.product}</strong><p>${firstName(row.author)}</p></div><strong>${row.unit ? money(row.qty * row.unit / 100) : 'De completat'}</strong>${session.role === 'owner' ? `<div class="tools">${!row.unit ? `<button class="link" data-price="${row._id}">Completează costul</button>` : ''}<button data-void="${row._id}">Anulează</button></div>` : ''}</div>`).join('') || '<p>Nicio înregistrare în această lună.</p>'}</section></div></div>`;
  body.querySelector('#tab-p').onclick = () => {
    body.querySelector('#consum').hidden = true;
    body.querySelector('#protocol').hidden = false;
    body.querySelector('#tab-p').setAttribute('aria-pressed', 'true');
    body.querySelector('#tab-c').setAttribute('aria-pressed', 'false');
  };
  body.querySelector('#tab-c').onclick = () => {
    body.querySelector('#consum').hidden = false;
    body.querySelector('#protocol').hidden = true;
  };
  body.querySelectorAll('[data-bill]').forEach((button) => button.addEventListener('click', () => api('/api/consumption', { method: 'POST', body: JSON.stringify({ billId: button.dataset.bill, paid: true }) }).then(render)));
  let host = '';
  let qty = 1;
  const form = body.querySelector('#protocol-form');
  const refreshSave = () => {
    form.querySelector('#qty-label').textContent = `${qty} buc.`;
    form.querySelector('#protocol-save').disabled = !host || !form.product.value.trim();
    form.querySelector('#protocol-save').textContent = host ? `Adaugă la protocol · ${host}` : 'Adaugă la protocol';
  };
  form.querySelectorAll('[data-host]').forEach((button) => button.addEventListener('click', () => {
    host = button.dataset.host;
    form.querySelectorAll('[data-host]').forEach((item) => {
      const on = item === button;
      item.setAttribute('aria-pressed', on ? 'true' : 'false');
      item.innerHTML = on ? `${icon('check', 18)}${item.dataset.host}` : item.dataset.host;
    });
    refreshSave();
  }));
  form.product.addEventListener('input', refreshSave);
  form.querySelector('#minus').onclick = () => { qty = Math.max(1, qty - 1); refreshSave(); };
  form.querySelector('#plus').onclick = () => { qty = Math.min(999, qty + 1); refreshSave(); };
  const norm = (value) => String(value || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  let catalog = [];
  const paintQuick = () => {
    const recent = protocol.filter((row) => row.status !== 'void').map((row) => row.product);
    const source = catalog.length ? catalog : quickProducts;
    const typed = norm(form.product.value.trim());
    const names = [...new Set([...recent, ...source])].filter((name) => norm(name).includes(typed)).slice(0, 8);
    form.querySelector('#quick').innerHTML = names.map((name) => `<button type="button" data-product="${name}" aria-pressed="${form.product.value === name}">${name}</button>`).join('');
    form.querySelectorAll('[data-product]').forEach((button) => button.addEventListener('click', () => {
      form.product.value = button.dataset.product;
      refreshSave();
      paintQuick();
    }));
  };
  form.product.addEventListener('input', paintQuick);
  api('/api/menu').then((menu) => {
    catalog = menu.products || [];
    form.querySelector('#menu-note').textContent = catalog.length ? 'FlowManager · Meniu conectat' : 'FlowManager · Neconectat. Poți folosi lista rapidă.';
    paintQuick();
  }).catch(() => {
    form.querySelector('#menu-note').textContent = 'Meniu indisponibil. Poți scrie produsul.';
    paintQuick();
  });
  paintQuick();
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const price = String(form.price.value || '').replace(',', '.');
    const unit = price ? Math.round(Number(price) * 100) : 0;
    await api('/api/protocol', { method: 'POST', body: JSON.stringify({ product: form.product.value, qty, unit, person: host }) });
    render();
  });
  body.querySelectorAll('[data-void]').forEach((button) => button.addEventListener('click', () => api('/api/protocol', { method: 'PATCH', body: JSON.stringify({ id: button.dataset.void, action: 'void' }) }).then(render)));
  body.querySelectorAll('[data-price]').forEach((button) => button.addEventListener('click', () => {
    const price = prompt('Cost pe bucată în lei');
    const unit = Math.round(Number(String(price || '').replace(',', '.')) * 100);
    if (!unit) return;
    api('/api/protocol', { method: 'PATCH', body: JSON.stringify({ id: button.dataset.price, action: 'price', unit }) }).then(render);
  }));
}

async function openTeam() {
  const rows = await api('/api/roles');
  const veil = document.createElement('div');
  veil.className = 'veil';
  veil.innerHTML = `<section class="team" role="dialog"><div class="top"><h2>Echipă</h2><button id="close-team" aria-label="Închide">${icon('x')}</button></div><p>Activează profilul când persoana este pregătită să își aleagă PIN-ul.</p><p class="hint" id="team-msg"></p>${rows.map((row) => `<div class="member"><div class="info"><strong>${firstName(row.name)}</strong><small>${row.role}</small></div>${row.role === 'owner' ? '' : `<button class="link" data-act="${row.id}">Activează</button><button class="link" data-role="${row.id}" data-next="${row.role === 'manager' ? 'staff' : 'manager'}">${row.role === 'manager' ? 'Fă angajat' : 'Fă manager'}</button>`}</div>`).join('')}</section>`;
  document.body.appendChild(veil);
  veil.querySelector('#close-team').onclick = () => veil.remove();
  veil.querySelectorAll('[data-act]').forEach((button) => button.addEventListener('click', async () => {
    const result = await api('/api/team', { method: 'POST', body: JSON.stringify({ action: 'activate', employeeId: button.dataset.act }) });
    veil.querySelector('#team-msg').textContent = `${firstName(result.name)} · Cod de activare ${result.code} · Valabil 5 minute.`;
  }));
  veil.querySelectorAll('[data-role]').forEach((button) => button.addEventListener('click', async () => {
    await api('/api/team', { method: 'POST', body: JSON.stringify({ action: 'role', employeeId: button.dataset.role, role: button.dataset.next }) });
    veil.remove();
    openTeam();
  }));
}

api('/api/team', { method: 'POST', body: JSON.stringify({ action: 'resume' }) }).then((data) => {
  session = data;
  if (session.role === 'owner') page = 2;
  shell();
}).catch(() => login());
