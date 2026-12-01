import { IC } from '../icons.js';
import { photo, tabs } from '../ui.js';

const STEPS = [
  ['Nápad', 'Sedneme si (klidně u kafe) a ujasníme, co má web dělat a jak má působit.', 'coffee'],
  ['Design', 'Typografie, barvy, rytmus. Návrh, který má vlastní hlas – žádná šablona.', 'crosswalk'],
  ['Kód', 'Rychlý, čistý frontend. Vite, animace a detaily, které dávají smysl.', 'tunnel'],
  ['Spuštění', 'Nasazení, doména, ladění na mobilu. A pak to pustit do světa.', 'field-sun'],
];
const PROJECTS = [
  ['TravelHackers', 'cestovatelský web & brand', 'tent-view'],
  ['chudejsem.', 'osobní web · tenhle systém', 'portrait-night'],
  ['tvůj projekt?', 'napiš mi a uděláme ho spolu', 'meadow', '#/contact'],
];

const wizard = `
  <p>Navrhuju a programuju weby, které mají charakter. Tenhle průvodce ti ukáže, jak spolupráce probíhá.</p>
  <div class="wiz">
    <div class="wiz__img"><img data-wiz-img alt="" /></div>
    <div class="wiz__text">
      <p class="muted" data-wiz-n></p>
      <h3 data-wiz-t></h3>
      <p data-wiz-d></p>
      <div class="wiz__dots" aria-hidden="true">${STEPS.map(() => '<i></i>').join('')}</div>
    </div>
  </div>
  <div class="dlg-foot">
    <button class="btn" data-wiz="-1">&lt; Zpět</button>
    <button class="btn" data-wiz="1">Další &gt;</button>
  </div>`;

const projects = `
  <div class="iconview">
    ${PROJECTS.map(([t, m, p, href]) => `
      <${href ? `a href="${href}"` : 'div'} class="thumb">
        <img src="${photo(p)}" alt="" loading="lazy" />
        <span class="thumb__t">${t}</span>
        <small>${m}</small>
      </${href ? 'a' : 'div'}>`).join('')}
  </div>`;

export default {
  id: 'web',
  route: '/web',
  label: 'Weby',
  title: 'Průvodce tvorbou webu',
  icon: IC.globe,
  w: 600,
  html: () => tabs([['Postup', wizard], ['Projekty', projects]]),
  mount(body) {
    let i = 0;
    const $ = (s) => body.querySelector(s);
    const render = () => {
      const [t, d, p] = STEPS[i];
      $('[data-wiz-img]').src = photo(p);
      $('[data-wiz-n]').textContent = `Krok ${i + 1} ze ${STEPS.length}`;
      $('[data-wiz-t]').textContent = t;
      $('[data-wiz-d]').textContent = d;
      body.querySelectorAll('.wiz__dots i').forEach((dot, k) => dot.classList.toggle('is-on', k === i));
      $('[data-wiz="-1"]').disabled = i === 0;
      $('[data-wiz="1"]').textContent = i === STEPS.length - 1 ? 'Dokončit' : 'Další >';
    };
    body.addEventListener('click', (e) => {
      const b = e.target.closest('[data-wiz]');
      if (!b) return;
      if (+b.dataset.wiz > 0 && i === STEPS.length - 1) { location.hash = '#/contact'; return; }
      i = Math.min(Math.max(i + +b.dataset.wiz, 0), STEPS.length - 1);
      render();
    });
    render();
  },
};
