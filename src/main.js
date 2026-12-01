import './style.css';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { drawScene, SCENES } from './scenes.js';

gsap.registerPlugin(ScrollTrigger);

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------------
 * 1) SMOOTH SCROLL (Lenis) napojený na GSAP ticker
 * ------------------------------------------------------------------ */
const lenis = new Lenis({ lerp: 0.09, smoothWheel: !reduceMotion });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
lenis.stop(); // dokud uživatel neodpoví v intru

/* ------------------------------------------------------------------
 * 2) INTRO – „ARE YOU READY TO CREATE?“ s přepínáním fontů
 * ------------------------------------------------------------------ */
const FONTS = [
  "'UnifrakturMaguntia', serif",
  "'Syne', sans-serif",
  "'Monoton', cursive",
  "'Rubik Glitch', sans-serif",
  "'Archivo Black', sans-serif",
  "'Rock Salt', cursive",
  "'Inter Tight', sans-serif",
];
const introWord = document.getElementById('introWord');
let fontIdx = 0;
const fontTimer = setInterval(() => {
  introWord.style.fontFamily = FONTS[fontIdx++ % FONTS.length];
}, reduceMotion ? 1200 : 220);

gsap.from('.intro__line', { yPercent: 60, opacity: 0, duration: 1, ease: 'power3.out' });
gsap.from('.intro__word', { yPercent: 60, opacity: 0, duration: 1, delay: 0.15, ease: 'power3.out' });
gsap.to('.intro__answers', { opacity: 1, delay: 1.6, duration: 0.6 });

document.getElementById('btnYes').addEventListener('click', () => {
  clearInterval(fontTimer);
  introWord.style.fontFamily = '';
  gsap.timeline()
    .to('.intro__title, .intro__answers', { scale: 1.1, opacity: 0, duration: 0.5, ease: 'power2.in' })
    .to('#intro', { yPercent: -100, duration: 1, ease: 'expo.inOut' })
    .add(() => {
      document.getElementById('intro').remove();
      document.body.classList.remove('is-locked');
      lenis.start();
      ScrollTrigger.refresh();
    })
    .from('.hero__title .ch', { yPercent: 110, rotate: 8, stagger: 0.04, duration: 1, ease: 'expo.out' }, '-=0.6')
    .from('.hero__sub, .hero__scroll', { opacity: 0, y: 20, duration: 0.8 }, '-=0.6');
});

document.getElementById('btnNo').addEventListener('click', () => {
  const no = document.getElementById('introNo');
  no.hidden = false;
  gsap.fromTo('.intro__title', { x: -12 }, { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' });
  gsap.from(no, { opacity: 0, y: 10, duration: 0.4 });
});

/* ------------------------------------------------------------------
 * 3) NAV – roll efekt (text se zdvojí, při hoveru vyjede kopie)
 * ------------------------------------------------------------------ */
document.querySelectorAll('.nav a span').forEach((el) => {
  const t = el.dataset.text;
  el.outerHTML = `<span class="roll-wrap"><span class="roll">${t}</span><span class="roll" aria-hidden="true">${t}</span></span>`;
});

/* ------------------------------------------------------------------
 * 4) HERO – rozdělení písmen + záře, která plyne za myší
 * ------------------------------------------------------------------ */
document.querySelectorAll('.split').forEach((el) => {
  el.innerHTML = [...el.textContent]
    .map((c) => `<span class="ch">${c === ' ' ? '&nbsp;' : c}</span>`)
    .join('');
});

const glow = document.getElementById('heroGlow');
const glowPos = { x: innerWidth * 0.3, y: innerHeight * 0.35 };
const mouse = { ...glowPos };
addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
gsap.ticker.add(() => {
  glowPos.x += (mouse.x - glowPos.x) * 0.05;
  glowPos.y += (mouse.y - glowPos.y) * 0.05;
  glow.style.transform = `translate(${glowPos.x}px, ${glowPos.y}px)`;
});

// hero při odscrollování zmizí a zmenší se
gsap.to('.hero__title', {
  scale: 0.85, opacity: 0, yPercent: -30, ease: 'none',
  scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
});

/* ------------------------------------------------------------------
 * 5) LAPTOP SHOWREEL – sticky sekce, notebook se „otevře“ a přiblíží,
 *    obrazovka střídá projekty podle scrollu
 * ------------------------------------------------------------------ */
const canvas = document.getElementById('screenCanvas');
const ctx = canvas.getContext('2d');
const reelTitle = document.getElementById('reelTitle');
const reelTime = document.getElementById('reelTime');
const reelItems = [...document.querySelectorAll('#reelList li')];
let scene = 0;

function sizeCanvas() {
  const r = canvas.getBoundingClientRect();
  const dpr = Math.min(devicePixelRatio, 2);
  canvas.width = r.width * dpr;
  canvas.height = r.height * dpr;
}
sizeCanvas();
addEventListener('resize', sizeCanvas);

function setScene(i) {
  if (i === scene) return;
  scene = i;
  reelTitle.textContent = SCENES[i].title;
  reelItems.forEach((li, j) => li.classList.toggle('is-active', j === i));
  gsap.fromTo(canvas, { opacity: 0.2 }, { opacity: 1, duration: 0.5 });
}

gsap.timeline({
  scrollTrigger: {
    trigger: '.reel', start: 'top top', end: 'bottom bottom', scrub: 1,
    onUpdate: (st) => setScene(Math.min(SCENES.length - 1, Math.floor(st.progress * SCENES.length))),
  },
})
  .fromTo('#laptop', { rotateX: 55, scale: 0.6, yPercent: 20 }, { rotateX: 0, scale: 1, yPercent: 0, ease: 'power2.out', duration: 1 })
  .to('#laptop', { scale: 1.12, duration: 2, ease: 'none' })
  .to('#laptop', { scale: 0.9, opacity: 0.4, duration: 0.6 });

let start = performance.now();
gsap.ticker.add(() => {
  const t = (performance.now() - start) / 1000;
  drawScene(ctx, canvas.width, canvas.height, t, scene);
  const s = Math.floor(t % 89);
  reelTime.textContent = `00:${String(s).padStart(2, '0')} / 01:29`;
});

/* ------------------------------------------------------------------
 * 6) STATEMENT – slova se rozsvěcují podle scrollu
 * ------------------------------------------------------------------ */
const statement = document.querySelector('.reveal-words');
statement.innerHTML = statement.textContent
  .split(' ')
  .map((w) => `<span class="w">${w}</span>`)
  .join(' ');
gsap.to('.reveal-words .w', {
  opacity: 1, stagger: 0.1, ease: 'none',
  scrollTrigger: { trigger: '.statement', start: 'top 75%', end: 'bottom 60%', scrub: true },
});

/* ------------------------------------------------------------------
 * 7) WORK – náhled, který sleduje kurzor
 * ------------------------------------------------------------------ */
const preview = document.getElementById('workPreview');
const px = gsap.quickTo(preview, 'x', { duration: 0.5, ease: 'power3' });
const py = gsap.quickTo(preview, 'y', { duration: 0.5, ease: 'power3' });
document.querySelectorAll('.work__item').forEach((item) => {
  item.addEventListener('pointerenter', () => {
    preview.style.setProperty('--h', item.dataset.hue);
    preview.classList.add('is-on');
  });
  item.addEventListener('pointerleave', () => preview.classList.remove('is-on'));
  item.addEventListener('pointermove', (e) => { px(e.clientX + 24); py(e.clientY - 100); });
});

/* ------------------------------------------------------------------
 * 8) Obecné reveal animace sekcí + kotvy přes Lenis
 * ------------------------------------------------------------------ */
gsap.utils.toArray('.section-label, .work__item, .team__card').forEach((el) => {
  gsap.from(el, {
    y: 40, opacity: 0, duration: 0.9, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 88%' },
  });
});

document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    lenis.scrollTo(a.getAttribute('href') === '#top' ? 0 : a.getAttribute('href'), { duration: 1.6 });
  });
});
