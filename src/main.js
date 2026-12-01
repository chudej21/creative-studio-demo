import './style.css';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { engine } from './audio.js';
import { initPlayer, syncPlayer } from './player.js';
import { splitChars } from './fx.js';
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

/* ------------------------------------------------------------------
 * Přechod „páska“: vodorovné pruhy se přetočí z obou stran,
 * uprostřed blikne linka jako zapínání CRT obrazovky
 * ------------------------------------------------------------------ */
const tape = document.getElementById('tape');
const rows = [...tape.querySelectorAll('i')];
const tapeLabel = document.getElementById('tapeLabel');

function tapeIn(label) {
  tapeLabel.textContent = label;
  return gsap.timeline()
    .set(tape, { visibility: 'visible' })
    .fromTo(rows, { xPercent: (i) => (i % 2 ? 101 : -101) }, { xPercent: 0, duration: 0.55, stagger: 0.035, ease: 'expo.inOut' })
    .fromTo('#crt', { scaleX: 0, scaleY: 1, opacity: 1 }, { scaleX: 1, duration: 0.25, ease: 'expo.out' }, 0.45)
    .to('#crt', { scaleY: 40, opacity: 0, duration: 0.3, ease: 'power2.in' })
    .fromTo('.tape__label', { opacity: 0, x: -30, skewX: -12 }, { opacity: 1, x: 0, skewX: 0, duration: 0.4, ease: 'expo.out' }, 0.5);
}

function tapeOut() {
  return gsap.timeline()
    .to('.tape__label', { opacity: 0, x: 40, skewX: 12, duration: 0.3, ease: 'expo.in' })
    .to(rows, { xPercent: (i) => (i % 2 ? -101 : 101), duration: 0.55, stagger: 0.035, ease: 'expo.inOut' }, 0.1)
    .set(tape, { visibility: 'hidden' });
}

function enter() {
  const chars = app.querySelectorAll('[data-enter] .ch');
  const fades = app.querySelectorAll('[data-enter-fade]');
  if (chars.length) gsap.from(chars, { yPercent: 115, skewY: 10, stagger: 0.03, duration: 1, ease: 'expo.out' });
  if (fades.length) gsap.from(fades, { y: 30, opacity: 0, duration: 0.9, delay: 0.35, ease: 'power3.out' });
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
  await tapeIn(LABELS[path]);
  render(path);
  await tapeOut();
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
  await tapeIn('chudejsem.');
  gsap.ticker.remove(scan);
  intro.remove();
  document.body.classList.remove('is-booting');
  document.body.classList.add('is-ready');
  lenis.start();
  ScrollTrigger.refresh();
  booted = true;
  await tapeOut();
  enter();
}

/* ------------------------------------------------------------------
 * Přehrávač + vlastní kurzor
 * ------------------------------------------------------------------ */
initPlayer();

if (matchMedia('(hover: hover)').matches) {
  const cur = document.getElementById('cursor');
  const cx = gsap.quickTo(cur, 'x', { duration: 0.25, ease: 'power3' });
  const cy = gsap.quickTo(cur, 'y', { duration: 0.25, ease: 'power3' });
  addEventListener('pointermove', (e) => {
    cx(e.clientX); cy(e.clientY);
    const t = e.target.closest?.('[data-play-track], [data-eng-toggle]');
    cur.classList.toggle('is-play', !!t);
    cur.classList.toggle('is-hover', !t && !!e.target.closest?.('a, button, input, .svc__row'));
  });
  document.addEventListener('pointerleave', () => cur.classList.add('is-out'));
  document.addEventListener('pointerenter', () => cur.classList.remove('is-out'));
}
