import './style.css';
import { engine, TRACKS } from './audio.js';
import { initPlayer, syncPlayer } from './player.js';
import { createWM } from './wm.js';
import { IC } from './icons.js';
import { APPS, DESKTOP, START } from './apps/index.js';
import { WELCOME_KEY } from './apps/welcome.js';

const $ = (s) => document.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(hover: none)');
const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
const ROUTES = Object.fromEntries(Object.values(APPS).filter((a) => a.route).map((a) => [a.route, a.id]));
const DEFAULT_TITLE = 'chudejsem 98 — music · web · visuals';

/* ------------------------------------------------------------------
 * Správce oken + „systém“, který dostávají aplikace
 * ------------------------------------------------------------------ */
const os = {};
const wm = createWM({
  layer: $('#wins'),
  tasks: $('#tasks'),
  os,
  onFocus(app) {
    // adresa a titulek kopírují okno v popředí (bez nového záznamu v historii)
    document.title = app ? `${app.title} — chudejsem 98` : DEFAULT_TITLE;
    if (app && !app.route) return;
    const route = app?.route ?? '/';
    if (location.hash.slice(1) !== route) history.replaceState(null, '', `#${route}`);
  },
});
Object.assign(os, {
  open(id, from) {
    const app = APPS[id];
    if (!app) return;
    wm.open(app, from?.getBoundingClientRect?.() ?? from);
    syncPlayer();
  },
  dialog: wm.dialog,
});

let booted = false;
addEventListener('hashchange', () => {
  const id = ROUTES[location.hash.slice(1)];
  if (booted && id) os.open(id);
});

/* ------------------------------------------------------------------
 * Plocha: ikony (klik = výběr, dvojklik = otevřít; na dotyku stačí ťuknout)
 * ------------------------------------------------------------------ */
const icons = $('#icons');
icons.innerHTML = DESKTOP.map((id) => `<li><button class="dicon" data-open="${id}">${APPS[id].icon}<span>${APPS[id].label}</span></button></li>`).join('');
const select = (d) => icons.querySelectorAll('.dicon').forEach((b) => b.classList.toggle('is-sel', b === d));
icons.addEventListener('click', (e) => {
  const d = e.target.closest('.dicon');
  select(d);
  if (d && touch.matches) os.open(d.dataset.open, d);
});
icons.addEventListener('dblclick', (e) => {
  const d = e.target.closest('.dicon');
  if (d && !touch.matches) os.open(d.dataset.open, d);
});
icons.addEventListener('keydown', (e) => {
  const d = e.target.closest('.dicon');
  if (d && e.key === 'Enter') { e.preventDefault(); select(d); os.open(d.dataset.open, d); }
});
$('#desktop').addEventListener('pointerdown', (e) => { if (!e.target.closest('.dicon, .win')) select(null); });

/* ------------------------------------------------------------------
 * Nabídka Start
 * ------------------------------------------------------------------ */
const start = $('#start');
const startBtn = $('#startBtn');
start.innerHTML = `
  <div class="start__side" aria-hidden="true"><span>chudejsem<b>98</b></span></div>
  <ul>
    ${START.map((id) => `<li><button data-open="${id}">${APPS[id].icon}<span>${APPS[id].label}</span></button></li>`).join('')}
    <li><hr /></li>
    <li><button data-open="welcome">${IC.computer}<span>Vítejte</span></button></li>
    <li><button data-shutdown>${IC.power}<span>Vypnout…</span></button></li>
  </ul>`;
const setStart = (on) => {
  start.hidden = !on;
  startBtn.setAttribute('aria-expanded', on);
  if (on) start.querySelector('button').focus();
};
startBtn.addEventListener('click', () => setStart(start.hidden));
document.addEventListener('pointerdown', (e) => { if (!start.hidden && !e.target.closest('#start, #startBtn')) setStart(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !start.hidden) { setStart(false); startBtn.focus(); } });

/* ------------------------------------------------------------------
 * Společné klikání: [data-open], záložky, vypnutí, klávesnice v seznamech
 * ------------------------------------------------------------------ */
document.addEventListener('click', (e) => {
  const o = e.target.closest('[data-open]');
  if (o && !o.classList.contains('dicon')) { setStart(false); os.open(o.dataset.open, o); return; }

  const tab = e.target.closest('[role="tab"]');
  if (tab) {
    const root = tab.closest('[data-tabs]');
    root.querySelectorAll(':scope > .tabs__list [role="tab"]').forEach((t) => t.setAttribute('aria-selected', t === tab));
    root.querySelectorAll(':scope > .tabs__panel').forEach((p) => (p.hidden = p.dataset.panel !== tab.dataset.tab));
    return;
  }

  if (e.target.closest('[data-shutdown]')) { setStart(false); shutdown(); }
});
document.addEventListener('keydown', (e) => {
  const row = e.target.closest?.('[data-play-track]:not(button)');
  if (row && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); row.click(); }
});

async function shutdown() {
  const v = await os.dialog({ title: 'Vypnout chudejsem 98', icon: 'power', text: 'Opravdu chceš vypnout chudejsem 98?<br />Hudba přestane hrát.', buttons: ['Ano', 'Ne'] });
  if (v !== 0) return;
  engine.pause();
  $('#off').hidden = false;
  $('#off button').focus();
}
$('#off button').addEventListener('click', () => location.reload());

/* ------------------------------------------------------------------
 * Hlavní panel: hodiny + reproduktor
 * ------------------------------------------------------------------ */
const clock = $('#clock');
const tickClock = () => {
  const d = new Date();
  clock.textContent = d.toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' });
  clock.title = d.toLocaleDateString('cs-CZ', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
};
tickClock();
setInterval(tickClock, 10_000);
$('#traySound').innerHTML = IC.speaker;
$('#traySound').addEventListener('click', (e) => os.open('player', e.currentTarget));
startBtn.insertAdjacentHTML('afterbegin', IC.start);

initPlayer();

/* ------------------------------------------------------------------
 * Start systému: BIOS → úvodní obrazovka → plocha
 * ------------------------------------------------------------------ */
const bootEl = $('#boot');
const bios = $('#bios');
const LINES = [
  '<b>chudejsem BIOS</b> v4.21 · (C) 2026 saurus21 Megatrends, Inc.',
  '',
  'CPU: Kreativní jádro @ 102.1 MHz',
  'Kontrola paměti: 65536K OK',
  '',
  `Detekuji hudbu .......... <b>${TRACKS.length} tracků (saurus21)</b>`,
  'Detekuji weby ........... <b>OK</b>',
  'Detekuji vizuály ........ <b>OK</b>',
  'Detekuji nudu ........... <b class="bad">NENALEZENO</b>',
  'Kafe .................... <b>3× denně</b>',
  '',
  'Spouštím chudejsem 98 ...',
];
let started = false;

(async () => {
  for (const l of LINES) {
    if (started) return;
    bios.insertAdjacentHTML('beforeend', `${l}\n`);
    await wait(l ? 130 : 50);
  }
  if (!started) $('#prompt').hidden = false;
})();

const onKey = (e) => { if (e.key !== 'Tab' && !e.target.closest('button')) boot(true); };
addEventListener('keydown', onKey);
bootEl.addEventListener('click', (e) => { if (!e.target.closest('#bootMute')) boot(true); });
$('#bootMute').addEventListener('click', () => boot(false));

function welcomeOn() {
  try { return localStorage.getItem(WELCOME_KEY) !== '0'; } catch { return true; }
}

async function boot(withSound) {
  if (started) return;
  started = true;
  removeEventListener('keydown', onKey);
  if (withSound) engine.ensure(); // AudioContext vznikne v rámci gesta uživatele
  bootEl.remove();
  const splash = $('#splash');
  splash.hidden = false;
  await wait(1900);
  splash.remove();
  document.body.classList.remove('is-booting');
  booted = true;

  const routeId = ROUTES[location.hash.slice(1)];
  if (withSound) { engine.play(0); os.open('player'); }
  if (welcomeOn() || !routeId || routeId === 'welcome') os.open('welcome');
  if (routeId && routeId !== 'welcome') os.open(routeId);
}
