import gsap from 'gsap';
import { TRACKS, ARTIST } from '../audio.js';
import { scribble, cursorPreview, playIcons, photo } from '../fx.js';
import { cta } from './common.js';

const POLAROIDS = [
  ['surf', 'na vlnách'], ['desert', 'poušť'], ['coffee', 'ranní rituál'], ['city-night', 'noc nad městem'],
  ['tent-view', 'stan s výhledem'], ['lake', 'ticho'], ['crosswalk', 'cestou domů'], ['waves', 'sůl ve vlasech'],
];
const SERVICES = [
  ['Music production', 'beaty · mix · zvuk na míru', 'cover-azi'],
  ['Web design', 'weby s charakterem a animacemi', 'crosswalk'],
  ['Visuals', 'covery · fotky · content', 'cover-zapad'],
  ['Brand', 'logo · styl · identita', 'cover-pulec'],
];
const WORK = [
  ['zapad slunce', 'track · saurus21', 'cover-zapad', '#/music', '▶ poslechnout'],
  ['TravelHackers', 'web · brand', 'tent-view', '#/web', 'zobrazit →'],
  ['azi dahaka', 'track · saurus21', 'cover-azi', '#/music', '▶ poslechnout'],
  ['chudejsem.', 'web · tenhle web', 'portrait-night', '#/web', 'zobrazit →'],
];

// deterministické „rozházení“ polaroidů
const rnd = (i, s) => { const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); };

export default {
  title: 'chudejsem. — music · web · visuals',
  html: () => `
  <section class="hero">
    <div class="hero__bg"><img src="${photo('portrait-night')}" alt="" /></div>
    <div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="hero__glow" id="heroGlow"></div>
    <p class="hero__tag" data-enter-fade><span class="mono">102.1 FM</span> · now on air</p>
    <h1 class="glitch hero__title" data-enter>chudejsem.</h1>
    <p class="hero__sub" data-enter-fade><span>music</span><i></i><span>web</span><i></i><span>visuals</span></p>
    ${scribble('scroll down', 'hero__scroll')}
  </section>

  <section class="deck">
    <div class="deck__pin">
      <div class="deck__media">
        <div class="vinyl" id="vinyl"><div class="vinyl__disc"><div class="vinyl__label" data-eng-cover></div></div></div>
        <div class="sleeve" data-eng-cover><span class="sleeve__sticker">${ARTIST}</span></div>
      </div>
      <div class="deck__info">
        ${scribble('now spinning', 'deck__hand')}
        <h2 class="deck__title" data-eng-title></h2>
        <p class="deck__artist mono">${ARTIST} · <span data-eng-time></span></p>
        <div class="deck__ctrl">
          <button class="deck__play" data-eng-toggle aria-label="Přehrát / pauza">${playIcons}</button>
          <div class="tl"><i data-eng-progress></i></div>
        </div>
        <canvas class="deck__viz" data-viz="bars" data-bars="48"></canvas>
        <ol class="deck__list">
          ${TRACKS.map((t, i) => `<li><button data-play-track="${i}"><span class="mono">${String(i + 1).padStart(2, '0')}</span> ${t.title}</button></li>`).join('')}
        </ol>
      </div>
    </div>
  </section>

  <section class="statement">
    <p class="sp">Jako <em>saurus21</em> dělám hudbu, která zní jako noční město, a weby, ze kterých se <em>nechce odcházet</em>. Bez šablon. Bez nudy. Jen věci, které mají zvuk.</p>
  </section>

  <section class="pola">
    <div class="pola__pin">
      <h2 class="pola__title">life in<br />frames.</h2>
      <div class="pola__board">
        ${POLAROIDS.map(([p, cap], i) => `
          <figure class="pola__card" data-rot="${(rnd(i, 1) * 10 - 5).toFixed(1)}">
            <img src="${photo(p)}" alt="" />
            <figcaption>${cap}</figcaption>
          </figure>`).join('')}
      </div>
    </div>
  </section>

  <section class="svc">
    ${scribble('what i do', 'label')}
    <ul class="svc__list">
      ${SERVICES.map(([n, d, p], i) => `<li class="svc__row" data-photo="${photo(p)}"><span class="svc__n mono">0${i + 1}</span><span class="svc__name">${n}</span><span class="svc__desc">${d}</span></li>`).join('')}
    </ul>
    <div class="float-preview" id="svcPreview"></div>
  </section>

  <section class="work">
    ${scribble('selected work', 'label')}
    <div class="cards">
      ${WORK.map(([t, m, p, href, tag]) => `
        <a class="card rv" href="${href}">
          <div class="card__media"><img src="${photo(p)}" alt="" loading="lazy" /></div>
          <span class="card__tag">${tag}</span>
          <div class="card__meta"><b>${t}</b><span>${m}</span></div>
        </a>`).join('')}
    </div>
  </section>
  ${cta()}`,

  mount(app) {
    // hero
    gsap.to('.hero__bg img', { scale: 1.3, yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero__title', { yPercent: -60, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    const glowEl = app.querySelector('#heroGlow');
    const gx = gsap.quickTo(glowEl, 'x', { duration: 1.4, ease: 'power3' });
    const gy = gsap.quickTo(glowEl, 'y', { duration: 1.4, ease: 'power3' });
    const onMove = (e) => { gx(e.clientX); gy(e.clientY); };
    addEventListener('pointermove', onMove);
    gx(innerWidth * 0.7); gy(innerHeight * 0.3);

    // deska: obal přijede, deska z něj vyjede a pak se celé přiblíží
    gsap.timeline({ scrollTrigger: { trigger: '.deck', start: 'top top', end: 'bottom bottom', scrub: 1 } })
      .fromTo('.deck__media', { yPercent: 60, rotate: -14, scale: 0.75 }, { yPercent: 0, rotate: 0, scale: 1, ease: 'power3.out', duration: 1 })
      .fromTo('#vinyl', { xPercent: 0 }, { xPercent: 52, ease: 'power2.inOut', duration: 1 }, 0.6)
      .fromTo('.deck__info > *', { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.6 }, 0.9)
      .to('.deck__media', { scale: 1.06, duration: 1 });

    // polaroidy přiletí rozházené a složí se na nástěnku
    const cards = gsap.utils.toArray('.pola__card');
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.pola', start: 'top top', end: 'bottom bottom', scrub: 1 } });
    cards.forEach((c, i) => {
      tl.fromTo(c,
        { x: (rnd(i, 2) - 0.5) * innerWidth * 1.4, y: innerHeight * (0.8 + rnd(i, 3) * 0.6), rotate: (rnd(i, 4) - 0.5) * 90, scale: 1.3 },
        { x: 0, y: 0, rotate: +c.dataset.rot, scale: 1, ease: 'power3.out', duration: 1 }, i * 0.18);
    });
    tl.fromTo('.pola__title', { opacity: 0.15, scale: 0.9 }, { opacity: 1, scale: 1, duration: 1 }, 0);

    cursorPreview([...app.querySelectorAll('.svc__row')], app.querySelector('#svcPreview'));

    return () => removeEventListener('pointermove', onMove);
  },
};
