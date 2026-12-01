import './style.css';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { engine } from './audio.js';
import { initPlayer, syncPlayer } from './player.js';
import { splitChars, fontCycle } from './fx.js';
import { footer, mountCommon } from './pages/common.js';
import home from './pages/home.js';
import music from './pages/music.js';
import web from './pages/web.js';
import about from './pages/about.js';
import contact from './pages/contact.js';

gsap.registerPlugin(ScrollTrigger);

const ROUTES = { '/': home, '/music': music, '/web': web, '/about': about, '/contact': contact };
const LABELS = { '/': 'chudejsem.', '/music': 'music.', '/web': 'web.', '/about': 'about.', '/contact': 'hello.' };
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

// header se schová při scrollu dolů, ukáže při scrollu nahoru
const header = document.querySelector('.header');
lenis.on('scroll', ({ scroll, direction }) => {
  header.classList.toggle('is-hidden', scroll > 200 && direction === 1);
});

/* ------------------------------------------------------------------
 * Přechody mezi stránkami: rolety (shutter) + záblesk filmu (burn)
 * ------------------------------------------------------------------ */
const shutter = document.getElementById('shutter');
const shutterLabel = document.getElementById('shutterLabel');
const burn = document.getElementById('burn');

function flashBurn() {
  burn.style.setProperty('--bx', `${20 + Math.random() * 60}%`);
  burn.style.setProperty('--by', `${20 + Math.random() * 60}%`);
  return gsap.timeline()
    .fromTo(burn, { opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1, duration: 0.18, ease: 'power2.out' })
    .to(burn, { opacity: 0, duration: 0.5, ease: 'power2.in' });
}

function shutterIn(label) {
  shutterLabel.textContent = label;
  return gsap.timeline()
    .set(shutter, { visibility: 'visible' })
    .fromTo('#shutter i', { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.6, stagger: 0.05, ease: 'expo.inOut' })
    .add(flashBurn(), 0.35)
    .fromTo(shutterLabel, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: 'expo.out' }, 0.45);
}

function shutterOut() {
  return gsap.timeline()
    .to(shutterLabel, { yPercent: -100, opacity: 0, duration: 0.35, ease: 'expo.in' })
    .to('#shutter i', { scaleY: 0, transformOrigin: '50% 0%', duration: 0.6, stagger: 0.05, ease: 'expo.inOut' }, 0.15)
    .set(shutter, { visibility: 'hidden' });
}

function enter() {
  const chars = app.querySelectorAll('[data-enter] .ch');
  const fades = app.querySelectorAll('[data-enter-fade]');
  if (chars.length) gsap.from(chars, { yPercent: 115, rotate: 8, stagger: 0.035, duration: 1.1, ease: 'expo.out' });
  if (fades.length) gsap.from(fades, { y: 30, opacity: 0, duration: 0.9, delay: 0.4, ease: 'power3.out' });
  app.querySelectorAll('.hero__scroll, .contact__hand').forEach((s) => setTimeout(() => s.classList.add('is-drawn'), 700));
}

/* ------------------------------------------------------------------
 * Router (hash) – #/music, #/web …
 * ------------------------------------------------------------------ */
let ctx, cleanup, busy = false, booted = false;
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

let pending = null;
async function go(path) {
  if (busy) { pending = path; return; } // klik během přechodu si zapamatujeme
  busy = true;
  await shutterIn(LABELS[path]);
  render(path);
  await shutterOut();
  enter();
  busy = false;
  if (pending && pending !== path) { const p = pending; pending = null; go(p); }
  pending = null;
}

addEventListener('hashchange', () => booted && go(currentPath()));
render(currentPath());

/* ------------------------------------------------------------------
 * Intro – „ARE YOU READY TO MAKE NOISE?“
 * ------------------------------------------------------------------ */
const intro = document.getElementById('intro');
const stopCycle = fontCycle(document.getElementById('introWord'), reduceMotion ? 1200 : 210);
gsap.from(splitChars(document.querySelector('.intro__line')), { yPercent: 120, opacity: 0, stagger: 0.025, duration: 0.9, ease: 'expo.out' });
gsap.from('.intro__word', { yPercent: 80, opacity: 0, duration: 1, delay: 0.3, ease: 'expo.out' });
gsap.to('.intro__answers', { opacity: 1, delay: 1.5, duration: 0.6 });

document.getElementById('btnYes').addEventListener('click', async () => {
  stopCycle();
  engine.play(0); // klik = uživatelské gesto, prohlížeč povolí zvuk
  await gsap.to('.intro__inner', { yPercent: -30, opacity: 0, duration: 0.5, ease: 'power2.in' });
  await shutterIn('chudejsem.');
  intro.remove();
  document.body.classList.remove('is-booting');
  document.body.classList.add('is-ready');
  lenis.start();
  ScrollTrigger.refresh();
  booted = true;
  await shutterOut();
  enter();
});

document.getElementById('btnNo').addEventListener('click', () => {
  const no = document.getElementById('introNo');
  no.hidden = false;
  gsap.fromTo('.intro__title', { x: -14 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.3)' });
  gsap.from(no, { opacity: 0, y: 10, duration: 0.4 });
});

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
