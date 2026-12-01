import { IC } from '../icons.js';

const ITEMS = [
  ['nuda.exe', 'exe', 'Program nuda.exe nelze spustit.<br />Na tomto počítači není nuda podporována.'],
  ['sablona_webu.zip', 'zip', 'Archiv je poškozen.<br />Šablony se tady nepoužívají.'],
  ['genericky_beat.mp3', 'mp3', 'Soubor nelze přehrát.<br />Zní úplně jako všechno ostatní.'],
  ['comic_sans.ttf', 'font', 'Přístup odepřen.<br />Některé věci by měly zůstat v koši.'],
];

export default {
  id: 'trash',
  label: 'Koš',
  title: 'Koš',
  icon: IC.trash,
  w: 460,
  html: () => `
  <div class="toolbar"><button class="btn btn--tool" data-empty>${IC.trash} Vysypat koš</button></div>
  <div class="field trash">
    ${ITEMS.map(([n, ic], i) => `<button class="trash__item" data-item="${i}">${IC[ic]}<span>${n}</span></button>`).join('')}
  </div>`,
  status: () => `<span>${ITEMS.length} objekty</span><span>smazáno navždy</span>`,
  mount(body, os) {
    body.addEventListener('click', (e) => {
      const it = e.target.closest('[data-item]');
      if (it) {
        const [n, , msg] = ITEMS[+it.dataset.item];
        os.dialog({ title: n, icon: 'error', text: msg });
      } else if (e.target.closest('[data-empty]')) {
        os.dialog({ title: 'Koš', icon: 'warn', text: 'Koš nejde vysypat.<br />Tyhle věci tu musí zůstat jako varování.' });
      }
    });
  },
};
