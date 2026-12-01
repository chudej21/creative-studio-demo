import './style.css';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { engine } from './audio.js';
import { initPlayer, syncPlayer } from './player.js';
import { splitChars, magnetic } from './fx.js';
import { footer, mountCommon } from './pages/common.js';
import home from './pages/home.js';
import music from './pages/music.js';
import web from './pages/web.js';
import about from './pages/about.js';
import contact from './pages/contact.js';

gsap.registerPlugin(ScrollTrigger);

const ROUTES = { '/': home, '/music': music, '/web': web, '/about': about, '/contact': contact };
const LABELS = { '/': 'home', '/music': 'music', '/web': 'web', '/about': 'about', '/contact': 'hello' };
const app = document.getElementById('app');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------------
 * Smooth scroll
 * ------------------------------------------------------------------ */
const lenis = new Lenis({ lerp: 0.09, smoothWheel: !reduceMotion });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
lenis.stop();

const header = document.querySelector('.header');
lenis.on('scroll', ({ scroll, direction }) => header.classList.toggle('is-hidden', scroll > 200 && direction === 1));

// tenký ukazatel průběhu scrollu
const progressEl = document.getElementById('progress');
lenis.on('scroll', ({ progress }) => { progressEl.style.transform = `scaleX(${progress || 0})`; });

/* ------------------------------------------------------------------
 * Přechod „vlna“: SVG path se vyklene zespodu a zakryje stránku
 * (střed vede, okraje dobíhají), odcházející stránka se rozostří.
 * ------------------------------------------------------------------ */
const wipe = document.getElementById('wipe');
const wipePath = document.getElementById('wipePath');
const wipeName = document.getElementById('wipeName');
const wipeIdx = document.getElementById('wipeIdx');
const PATH = {
  start: 'M 0 100 V 100 Q 50 100 100 100 V 100 z',
  rise: 'M 0 100 V 55 Q 50 0 100 55 V 100 z',
  cover: 'M 0 100 V 0 Q 50 0 100 0 V 100 z',
  cover2: 'M 0 0 V 100 Q 50 100 100 100 V 0 z',
  lift: 'M 0 0 V 45 Q 50 100 100 45 V 0 z',
  gone: 'M 0 0 V 0 Q 50 0 100 0 V 0 z',
};
const ORDER = Object.keys(ROUTES);

function wipeIn(label, path = '/') {
  wipeName.innerHTML = [...label].map((c) => `<span class="ch">${c}</span>`).join('') + '<em class="ch">.</em>';
  wipeIdx.textContent = `${String(ORDER.indexOf(path) + 1).padStart(2, '0')} / ${String(ORDER.length).padStart(2, '0')}`;
  return gsap.timeline()
    .set(wipe, { visibility: 'visible' })
    .set(wipePath, { attr: { d: PATH.start } })
    .to(app, { y: -70, opacity: 0.5, filter: 'blur(6px)', duration: 0.8, ease: 'power3.in' }, 0)
    .to(wipePath, { attr: { d: PATH.rise }, duration: 0.45, ease: 'power3.in' }, 0)
    .to(wipePath, { attr: { d: PATH.cover }, duration: 0.35, ease: 'power2.out' })
    .fromTo('#wipeName .ch', { yPercent: 110, filter: 'blur(10px)' }, { yPercent: 0, filter: 'blur(0px)', stagger: 0.03, duration: 0.7, ease: 'expo.out' }, 0.55)
    .fromTo(wipeIdx, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, ease: 'expo.out' }, 0.6);
}

function wipeOut() {
  return gsap.timeline()
    .to('#wipeName .ch', { yPercent: -110, filter: 'blur(6px)', stagger: 0.02, duration: 0.45, ease: 'expo.in' })
    .to(wipeIdx, { opacity: 0, duration: 0.25 }, 0)
    .set(wipePath, { attr: { d: PATH.cover2 } })
    .to(wipePath, { attr: { d: PATH.lift }, duration: 0.4, ease: 'power3.in' })
    .to(wipePath, { attr: { d: PATH.gone }, duration: 0.4, ease: 'power2.out' })
    .fromTo(app, { y: 70, opacity: 0, filter: 'blur(6px)' }, { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1, ease: 'expo.out', clearProps: 'transform,filter,opacity' }, '-=0.6')
    .set(wipe, { visibility: 'hidden' });
}

function enter() {
  const chars = app.querySelectorAll('[data-enter] .ch');
  const fades = app.querySelectorAll('[data-enter-fade]');
  if (chars.length) gsap.from(chars, { yPercent: 100, opacity: 0, filter: 'blur(12px)', stagger: 0.035, duration: 1.2, ease: 'expo.out', clearProps: 'filter' });
  if (fades.length) gsap.from(fades, { y: 24, opacity: 0, filter: 'blur(6px)', duration: 1.1, delay: 0.35, stagger: 0.08, ease: 'expo.out', clearProps: 'filter' });
  app.querySelectorAll('.hero__scroll, .contact__hand').forEach((s) => setTimeout(() => s.classList.add('is-drawn'), 600));
}

/* ------------------------------------------------------------------
 * Router (hash) – #/music, #/web …
 * ------------------------------------------------------------------ */
let ctx, cleanup, busy = false, booted = false, pending = null;
const currentPath = () => (ROUTES[location.hash.slice(1)] ? location.hash.slice(1) : '/');

function render(path) {
  const page = ROUTES[path];
  cleanup?.();
  ctx?.revert();
  gsap.set(app, { clearProps: 'transform,filter,opacity' }); // ať ScrollTrigger měří bez transformace
  app.innerHTML = page.html() + footer();
  document.title = page.title;
  document.querySelectorAll('.nav a').forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${path}`));
  lenis.scrollTo(0, { immediate: true, force: true });
  window.scrollTo(0, 0);
  let c1, c2;
  ctx = gsap.context(() => { c1 = page.mount(app); c2 = mountCommon(app); }, app);
  cleanup = () => { c1?.(); c2?.(); };
  syncPlayer();
  ScrollTrigger.refresh();
}

async function go(path) {
  if (busy) { pending = path; return; }
  busy = true;
  await wipeIn(LABELS[path], path);
  render(path);
  await wipeOut();
  enter();
  busy = false;
  const p = pending; pending = null;
  if (p && p !== path) go(p);
}

addEventListener('hashchange', () => booted && go(currentPath()));
render(currentPath());

/* ------------------------------------------------------------------
 * Intro – rádiový tuner. Ručička skenuje stanice, podržením se
 * naladí 102.1 FM a pustí se hudba.
 * ------------------------------------------------------------------ */
const intro = document.getElementById('intro');
const freqEl = document.getElementById('freq');
const needle = document.getElementById('needle');
const ring = document.getElementById('holdRing');
const RING = 2 * Math.PI * 54;
const TARGET = 102.1, MIN = 88, MAX = 108;
const tuner = { f: 92.4, drift: 0, hold: 0 };
ring.style.strokeDasharray = RING;

const scan = () => {
  if (tuner.hold === 0) {
    // náhodné „přelaďování“ mezi stanicemi
    tuner.drift += (Math.random() - 0.5) * 0.06;
    tuner.drift = gsap.utils.clamp(-0.35, 0.35, tuner.drift);
    tuner.f = gsap.utils.clamp(MIN, MAX, tuner.f + tuner.drift);
    if (tuner.f === MIN || tuner.f === MAX) tuner.drift *= -1;
  }
  const f = tuner.f + (TARGET - tuner.f) * tuner.hold;
  freqEl.textContent = f.toFixed(1);
  needle.style.left = `${((f - MIN) / (MAX - MIN)) * 100}%`;
  ring.style.strokeDashoffset = RING * (1 - tuner.hold);
  intro.style.setProperty('--lock', tuner.hold);
};
gsap.ticker.add(scan);

splitChars(document.getElementById('introTitle'));
gsap.from('.intro__inner > *', { y: 30, opacity: 0, stagger: 0.08, duration: 0.9, ease: 'expo.out' });
gsap.from('#introTitle .ch', { yPercent: 110, stagger: 0.05, duration: 1, delay: 0.3, ease: 'expo.out' });

let holdTween, entered = false;
const holdBtn = document.getElementById('hold');
const startHold = (e) => {
  if (entered) return;
  e?.preventDefault();
  engine.ensure(); // AudioContext vznikne v rámci gesta uživatele
  holdBtn.classList.add('is-holding');
  holdTween?.kill();
  holdTween = gsap.to(tuner, { hold: 1, duration: reduceMotion ? 0.3 : 1.2, ease: 'power1.in', onComplete: () => boot(true) });
};
const endHold = () => {
  if (entered) return;
  holdBtn.classList.remove('is-holding');
  holdTween?.kill();
  holdTween = gsap.to(tuner, { hold: 0, duration: 0.5, ease: 'power2.out' });
};
holdBtn.addEventListener('pointerdown', startHold);
['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => holdBtn.addEventListener(ev, endHold));
holdBtn.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) startHold(e); });
holdBtn.addEventListener('keyup', (e) => { if (e.key === 'Enter' || e.key === ' ') endHold(); });
document.getElementById('skip').addEventListener('click', () => boot(false));

async function boot(withSound) {
  if (entered) return;
  entered = true;
  if (withSound) {
    engine.play(0);
    intro.classList.add('is-locked');
    await gsap.to({}, { duration: 0.5 });
  }
  await gsap.to('.intro__inner', { scale: 0.92, opacity: 0, duration: 0.45, ease: 'power2.in' });
  await wipeIn('chudejsem', '/');
  gsap.ticker.remove(scan);
  intro.remove();
  document.body.classList.remove('is-booting');
  document.body.classList.add('is-ready');
  lenis.start();
  gsap.set(app, { clearProps: 'transform,filter,opacity' });
  ScrollTrigger.refresh();
  booted = true;
  await wipeOut();
  enter();
}

/* ------------------------------------------------------------------
 * Přehrávač + vlastní kurzor
 * ------------------------------------------------------------------ */
initPlayer();
document.querySelectorAll('.pl__ctrls button, .nav a, .logo').forEach((el) => magnetic(el, 0.3));

if (matchMedia('(hover: hover)').matches) {
  // kurzor: tečka jde přesně, kroužek líně dobíhá
  const cur = document.getElementById('cursor');
  const dot = document.getElementById('cursorDot');
  const cx = gsap.quickTo(cur, 'x', { duration: 0.5, ease: 'power3' });
  const cy = gsap.quickTo(cur, 'y', { duration: 0.5, ease: 'power3' });
  const dx = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'none' });
  const dy = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'none' });
  addEventListener('pointermove', (e) => {
    cx(e.clientX); cy(e.clientY); dx(e.clientX); dy(e.clientY);
    const t = e.target.closest?.('[data-play-track], [data-eng-toggle]');
    cur.classList.toggle('is-play', !!t);
    cur.classList.toggle('is-hover', !t && !!e.target.closest?.('a, button, input, .svc__row, .pola__card'));
  });
  document.addEventListener('pointerleave', () => { cur.classList.add('is-out'); dot.classList.add('is-out'); });
  document.addEventListener('pointerenter', () => { cur.classList.remove('is-out'); dot.classList.remove('is-out'); });
}
