import { TRACKS } from '../audio.js';
import { IC } from '../icons.js';

const LINKS = [
  ['music', IC.music, 'Hudba', `${TRACKS.length} tracků saurus21`],
  ['player', IC.player, 'Přehrávač', 'pusť si něco do uší'],
  ['web', IC.globe, 'Weby', 'jak dělám weby + projekty'],
  ['photos', IC.photos, 'Fotky', 'life in frames'],
  ['about', IC.user, 'O mně', 'kdo jsem a co umím'],
  ['contact', IC.mail, 'Kontakt', "let's make noise"],
];
const TIPS = [
  'Na ikonu na ploše klikni dvakrát a otevře se.',
  'Okna můžeš chytit za modrou lištu a přesouvat. Dvojklik na lištu je zvětší.',
  'Hudba hraje dál, i když okno přehrávače zavřeš nebo schováš do lišty.',
  'V koši jsou věci, které tu nechceš. Fakt ne.',
  'Každý web, který dělám, má vlastní hlas – žádná šablona.',
];
export const WELCOME_KEY = 'chudejsem98:welcome';

export default {
  id: 'welcome',
  route: '/',
  label: 'Vítejte',
  title: 'Vítejte',
  icon: IC.computer,
  w: 580,
  html: () => `
  <div class="welcome">
    <div class="welcome__side" aria-hidden="true"><span>chudejsem<b>98</b></span></div>
    <div class="welcome__main">
      <h1 class="welcome__title">Vítej v <b>chudejsem</b><sup>98</sup></h1>
      <p class="welcome__lead">music · web · visuals — <span class="lcd">102.1 FM</span> now on air</p>
      <p>Jako <b>saurus21</b> dělám hudbu, která zní jako noční město, a weby, ze kterých se nechce odcházet. Bez šablon. Bez nudy. Jen věci, které mají zvuk.</p>
      <div class="welcome__grid">
        ${LINKS.map(([id, icon, name, desc]) => `<button class="wlink" data-open="${id}">${icon}<span><b>${name}</b><small>${desc}</small></span></button>`).join('')}
      </div>
      <div class="tip">${IC.bulb}<p><b>Věděl jsi, že…</b><span data-tip>${TIPS[0]}</span></p><button class="btn btn--sm" data-next-tip>Další tip</button></div>
    </div>
  </div>
  <div class="dlg-foot">
    <label class="check"><input type="checkbox" data-show-startup /> Zobrazit při spuštění</label>
    <button class="btn" data-win-close>Zavřít</button>
  </div>`,
  mount(body) {
    let t = 0;
    const tip = body.querySelector('[data-tip]');
    body.querySelector('[data-next-tip]').addEventListener('click', () => { t = (t + 1) % TIPS.length; tip.textContent = TIPS[t]; });

    const box = body.querySelector('[data-show-startup]');
    try { box.checked = localStorage.getItem(WELCOME_KEY) !== '0'; } catch { box.checked = true; }
    box.addEventListener('change', () => { try { localStorage.setItem(WELCOME_KEY, box.checked ? '1' : '0'); } catch {} });
  },
};
