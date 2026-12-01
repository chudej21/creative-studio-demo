import gsap from 'gsap';
import { photo, scribble } from '../fx.js';
import { pageHead, cta } from './common.js';

const STEPS = [
  ['01', 'Nápad', 'Sedneme si (klidně u kafe) a ujasníme, co má web dělat a jak má působit.', 'coffee'],
  ['02', 'Design', 'Typografie, barvy, rytmus. Návrh, který má vlastní hlas – žádná šablona.', 'crosswalk'],
  ['03', 'Kód', 'Rychlý, čistý frontend. Vite, GSAP, smooth scroll a animace, které dávají smysl.', 'tunnel'],
  ['04', 'Spuštění', 'Nasazení, doména, ladění na mobilu. A pak to pustit do světa.', 'field-sun'],
];
const PROJECTS = [
  ['TravelHackers', 'cestovatelský web & brand', 'tent-view'],
  ['chudejsem.', 'osobní web · hudba & design', 'portrait-night'],
  ['tvůj projekt?', 'napiš mi a uděláme ho spolu', 'meadow', '#/contact'],
];

export default {
  title: 'web — chudejsem.',
  html: () => `
  ${pageHead('web.', 'Navrhuju a programuju weby, které mají charakter. Animace, rychlost, detail – a žádná nuda.')}
  <section class="hs">
    <div class="hs__track">
      <div class="hs__intro">${scribble('how it works', 'label')}<p>čtyři kroky →</p></div>
      ${STEPS.map(([n, t, d, p]) => `
        <article class="hs__panel">
          <span class="hs__n">${n}</span>
          <div class="hs__img"><img src="${photo(p)}" alt="" loading="lazy" /></div>
          <h3>${t}</h3>
          <p>${d}</p>
        </article>`).join('')}
    </div>
  </section>
  <section class="work">
    ${scribble('projects', 'label')}
    <div class="cards cards--3">
      ${PROJECTS.map(([t, m, p, href = '#/web']) => `
        <a class="card rv" href="${href}">
          <div class="card__media"><img src="${photo(p)}" alt="" loading="lazy" /></div>
          <span class="card__rec"><i></i>LIVE</span>
          <div class="card__meta"><b>${t}</b><span>${m}</span></div>
        </a>`).join('')}
    </div>
  </section>
  ${cta()}`,

  mount(app) {
    // horizontální scroll: sekce se připne a obsah jede do strany
    const track = app.querySelector('.hs__track');
    const dist = () => track.scrollWidth - innerWidth;
    gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '.hs', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true },
    });
  },
};
