export const photo = (name) => `photos/${name}.jpg`;

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const g = (d, vb = '0 0 8 9', cls = '') =>
  `<svg class="g ${cls}" viewBox="${vb}" aria-hidden="true" shape-rendering="crispEdges"><path fill-rule="evenodd" d="${d}"/></svg>`;

/** Drobné pixelové glyfy – tlačítka oken a ovládání přehrávače. */
export const ICON = {
  min: g('M1 5h6v2H1z', '0 0 8 7'),
  max: g('M0 0h9v9H0zM1 2h7v6H1z', '0 0 9 9'),
  restore: g('M2 0h7v6H7V2H2zM0 3h7v6H0zM1 5h5v3H1z', '0 0 9 9'),
  close: g('M0 0h2v1H0zM6 0h2v1H6zM1 1h2v1H1zM5 1h2v1H5zM2 2h4v1H2zM3 3h2v1H3zM2 4h4v1H2zM1 5h2v1H1zM5 5h2v1H5zM0 6h2v1H0zM6 6h2v1H6z', '0 0 8 7'),
  play: g('M2 1h1v7H2zM3 2h1v5H3zM4 3h1v3H4zM5 4h1v1H5z'),
  pause: g('M1 1h2v7H1zM5 1h2v7H5z'),
  prev: g('M1 1h1v7H1zM6 1h1v7H6zM5 2h1v5H5zM4 3h1v3H4zM3 4h1v1H3z'),
  next: g('M1 1h1v7H1zM2 2h1v5H2zM3 3h1v3H3zM4 4h1v1H4zM6 1h1v7H6z'),
};

export const playIcons = `<span class="i-play">${ICON.play}</span><span class="i-pause">${ICON.pause}</span>`;

/** Záložky jako ve „Vlastnostech systému“. Přepínání řeší main.js (delegace). */
export const tabs = (list) => `
  <div class="tabs" data-tabs>
    <div class="tabs__list" role="tablist">
      ${list.map(([label], i) => `<button role="tab" data-tab="${i}" aria-selected="${i === 0}">${label}</button>`).join('')}
    </div>
    ${list.map(([, html], i) => `<div class="tabs__panel" role="tabpanel" data-panel="${i}"${i ? ' hidden' : ''}>${html}</div>`).join('')}
  </div>`;
