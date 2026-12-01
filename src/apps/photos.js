import { IC } from '../icons.js';
import { photo } from '../ui.js';

const PHOTOS = [
  ['surf', 'na vlnách'], ['desert', 'poušť'], ['coffee', 'ranní rituál'], ['city-night', 'noc nad městem'],
  ['tent-view', 'stan s výhledem'], ['lake', 'ticho'], ['crosswalk', 'cestou domů'], ['waves', 'sůl ve vlasech'],
  ['meadow', 'louka'], ['beach-sun', 'zlatá hodinka'], ['field-sun', 'pole'], ['tunnel', 'tunel'],
];

export default {
  id: 'photos',
  route: '/photos',
  label: 'Fotky',
  title: 'Fotky – life in frames',
  icon: IC.photos,
  w: 660,
  h: 480,
  html: () => `
  <div class="toolbar">
    <button class="btn btn--tool" data-ph-back disabled>${IC.folder} Náhledy</button>
    <span class="toolbar__sep"></span>
    <button class="btn btn--tool" data-ph="-1" aria-label="Předchozí fotka">◀</button>
    <button class="btn btn--tool" data-ph="1" aria-label="Další fotka">▶</button>
  </div>
  <div class="field ph">
    <div class="ph__grid">
      ${PHOTOS.map(([p, cap], i) => `
        <button class="ph__item" data-ph-open="${i}"><img src="${photo(p)}" alt="" loading="lazy" /><span>${p}.jpg</span></button>`).join('')}
    </div>
    <figure class="ph__view" hidden><img alt="" /><figcaption></figcaption></figure>
  </div>`,
  status: () => `<span data-ph-status>${PHOTOS.length} obrázků</span><span>C:\\Fotky</span>`,
  mount(body, os, win) {
    const grid = body.querySelector('.ph__grid');
    const view = body.querySelector('.ph__view');
    const img = view.querySelector('img');
    const cap = view.querySelector('figcaption');
    const back = body.querySelector('[data-ph-back]');
    const status = win.querySelector('[data-ph-status]');
    let i = -1;
    const show = (k) => {
      i = (k + PHOTOS.length) % PHOTOS.length;
      const [p, c] = PHOTOS[i];
      img.src = photo(p);
      img.alt = c;
      cap.textContent = `${p}.jpg — ${c}`;
      grid.hidden = true; view.hidden = false; back.disabled = false;
      body.querySelector('.ph').classList.add('is-view');
      status.textContent = `${i + 1} / ${PHOTOS.length}`;
    };
    const thumbs = () => {
      grid.hidden = false; view.hidden = true; back.disabled = true;
      body.querySelector('.ph').classList.remove('is-view');
      status.textContent = `${PHOTOS.length} obrázků`;
    };
    body.addEventListener('click', (e) => {
      const o = e.target.closest('[data-ph-open]');
      if (o) return show(+o.dataset.phOpen);
      const s = e.target.closest('[data-ph]');
      if (s) return show((i < 0 ? 0 : i) + (i < 0 ? 0 : +s.dataset.ph));
      if (e.target.closest('[data-ph-back]')) thumbs();
    });
  },
};
