import gsap from 'gsap';
import { TRACKS } from '../audio.js';
import { scribble, cursorPreview, playIcons, photo } from '../fx.js';
import { cta } from './common.js';

const SLIDES = ['city-night', 'tunnel', 'beach-sun', 'desert', 'lake'];
const MOSAIC = ['meadow', 'surf', 'desert', 'coffee', 'waves', 'crosswalk', 'tent-view', 'portrait-night', 'field-sun', 'city-night', 'lake', 'tunnel', 'beach-sun', 'waves', 'desert'];
const SERVICES = [
  ['Music production', 'beaty · mix · zvuk na míru', 'city-night'],
  ['Web design', 'weby s charakterem a animacemi', 'crosswalk'],
  ['Visuals', 'fotky · video · content', 'surf'],
  ['Brand', 'logo · styl · identita', 'desert'],
];
const WORK = [
  ['zapad slunce', 'track · saurus21', 'beach-sun', '#/music'],
  ['TravelHackers', 'web · brand', 'tent-view', '#/web'],
  ['azi dahaka', 'track · saurus21', 'tunnel', '#/music'],
  ['chudejsem.', 'web · tenhle web', 'portrait-night', '#/web'],
];

export default {
  title: 'chudejsem. — music · web · visuals',
  html: () => `
  <section class="hero">
    <div class="hero__bg"><img src="${photo('portrait-night')}" alt="" /></div>
    <div class="hero__glow" id="heroGlow"></div>
    <h1 class="glitch hero__title" data-enter>chudejsem.</h1>
    <p class="hero__sub" data-enter-fade><span>music</span><i></i><span>web</span><i></i><span>visuals</span></p>
    ${scribble('scroll down', 'hero__scroll')}
  </section>

  <section class="stage">
    <div class="stage__pin">
      <div class="laptop" id="laptop">
        <div class="laptop__screen">
          <div class="laptop__notch"></div>
          ${SLIDES.map((s, i) => `<img class="slide${i === 0 ? ' is-active' : ''}" src="${photo(s)}" alt="" />`).join('')}
          <canvas class="laptop__viz" data-viz="bars" data-bars="64"></canvas>
          <div class="rec"><i></i>REC <span data-eng-time></span></div>
          <div class="qt">
            <button class="qt__play" data-eng-toggle aria-label="Přehrát / pauza">${playIcons}</button>
            <b data-eng-title></b>
            <div class="qt__line"><i data-eng-progress></i></div>
          </div>
        </div>
        <div class="laptop__base"></div>
      </div>
      <ol class="stage__list">
        ${TRACKS.map((t, i) => `<li><button data-play-track="${i}">${String(i + 1).padStart(2, '0')} ${t.title}</button></li>`).join('')}
      </ol>
      ${scribble('press play', 'stage__hand')}
    </div>
  </section>

  <section class="statement">
    <p class="sp">Jako <em>saurus21</em> dělám hudbu, která zní jako noční město, a weby, ze kterých se <em>nechce odcházet</em>. Bez šablon. Bez nudy. Jen věci, které mají zvuk.</p>
  </section>

  <section class="mos">
    <div class="mos__pin">
      <div class="mos__grid">${MOSAIC.map((m) => `<div class="mos__tile"><img src="${photo(m)}" alt="" /></div>`).join('')}</div>
      <h2 class="mos__title">life in frames.</h2>
    </div>
  </section>

  <section class="svc">
    ${scribble('what i do', 'label')}
    <ul class="svc__list">
      ${SERVICES.map(([n, d, p], i) => `<li class="svc__row" data-photo="${photo(p)}"><span class="svc__n">0${i + 1}</span><span class="svc__name">${n}</span><span class="svc__desc">${d}</span></li>`).join('')}
    </ul>
    <div class="float-preview" id="svcPreview"></div>
  </section>

  <section class="work">
    ${scribble('selected work', 'label')}
    <div class="cards">
      ${WORK.map(([t, m, p, href]) => `
        <a class="card rv" href="${href}">
          <div class="card__media"><img src="${photo(p)}" alt="" loading="lazy" /></div>
          <span class="card__rec"><i></i>REC</span>
          <div class="card__meta"><b>${t}</b><span>${m}</span></div>
        </a>`).join('')}
    </div>
  </section>
  ${cta()}`,

  mount(app) {
    // hero: pozadí se při scrollu přibližuje, titulek odjíždí
    gsap.to('.hero__bg img', { scale: 1.3, yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero__title', { yPercent: -60, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    // záře za kurzorem
    const glowEl = app.querySelector('#heroGlow');
    const gx = gsap.quickTo(glowEl, 'x', { duration: 1.4, ease: 'power3' });
    const gy = gsap.quickTo(glowEl, 'y', { duration: 1.4, ease: 'power3' });
    const onMove = (e) => { gx(e.clientX); gy(e.clientY); };
    addEventListener('pointermove', onMove);
    gx(innerWidth * 0.7); gy(innerHeight * 0.3);

    // laptop: otevře se, přiblíží, fotky se střídají podle scrollu
    const slides = [...app.querySelectorAll('.slide')];
    let cur = 0;
    gsap.timeline({
      scrollTrigger: {
        trigger: '.stage', start: 'top top', end: 'bottom bottom', scrub: 1,
        onUpdate: (st) => {
          const i = Math.min(slides.length - 1, Math.floor(st.progress * slides.length));
          if (i !== cur) { slides[cur].classList.remove('is-active'); slides[i].classList.add('is-active'); cur = i; }
        },
      },
    })
      .fromTo('#laptop', { rotateX: 62, scale: 0.55, yPercent: 25 }, { rotateX: 0, scale: 1, yPercent: 0, ease: 'power2.out', duration: 1 })
      .to('#laptop', { scale: 1.15, duration: 2, ease: 'none' })
      .to('#laptop', { scale: 0.85, opacity: 0.3, duration: 0.6 });

    // mozaika: začne zazoomovaná na portrét, při scrollu odjede a ukáže celý grid
    gsap.timeline({ scrollTrigger: { trigger: '.mos', start: 'top top', end: 'bottom bottom', scrub: true } })
      .fromTo('.mos__grid', { scale: 5.6 }, { scale: 1, ease: 'power2.inOut', duration: 1 })
      .fromTo('.mos__tile img', { filter: 'brightness(.35)' }, { filter: 'brightness(1)', duration: 0.6 }, 0.3)
      .fromTo('.mos__title', { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.3 }, 0.75);

    cursorPreview([...app.querySelectorAll('.svc__row')], app.querySelector('#svcPreview'));

    return () => removeEventListener('pointermove', onMove);
  },
};
