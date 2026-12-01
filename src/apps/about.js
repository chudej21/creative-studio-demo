import { IC } from '../icons.js';
import { photo, tabs } from '../ui.js';

const SERVICES = [
  ['Music production', 'beaty · mix · zvuk na míru', 'cover-azi'],
  ['Web design', 'weby s charakterem a animacemi', 'crosswalk'],
  ['Visuals', 'covery · fotky · content', 'cover-zapad'],
  ['Brand', 'logo · styl · identita', 'cover-pulec'],
];
const TOOLS = [
  ['FL Studio', 'hudba', '2,1 GB'],
  ['Vite', 'weby', '34 MB'],
  ['GSAP', 'animace', '1,2 MB'],
  ['Figma', 'design', '412 MB'],
  ['iPhone kamera', 'fotky & video', '128 GB'],
  ['hodně kafe', 'palivo', '∞'],
];

const general = `
  <div class="sysinfo">
    <div class="sysinfo__pic"><img src="${photo('portrait-night')}" alt="Radek v noci nad městem" /></div>
    <dl class="sysinfo__dl">
      <dt>Systém:</dt><dd>chudejsem 98<br />verze 21.0</dd>
      <dt>Registrováno na:</dt><dd>Radek<br />alias saurus21</dd>
      <dt>Počítač:</dt><dd>hudba · weby · vizuály<br />kafe: 3× denně<br />paměť: plná nápadů</dd>
    </dl>
  </div>
  <p class="about-text">Jsem Radek. Večer sedím ve <b>FL Studiu</b>, přes den ladím weby do posledního pixelu a mezi tím cestuju a fotím. Všechno, co dělám, má mít <b>zvuk, rytmus a náladu</b> – ať je to beat nebo landing page.</p>`;

const services = `
  <ul class="svc">
    ${SERVICES.map(([n, d, p], i) => `
      <li><img src="${photo(p)}" alt="" loading="lazy" /><span><b>0${i + 1} · ${n}</b><small>${d}</small></span></li>`).join('')}
  </ul>`;

const tools = `
  <p>Nainstalované programy:</p>
  <div class="field field--list">
    <table class="list">
      <thead><tr><th>Program</th><th>Na co</th><th>Velikost</th></tr></thead>
      <tbody>${TOOLS.map(([n, w, s]) => `<tr><td>${n}</td><td>${w}</td><td>${s}</td></tr>`).join('')}</tbody>
    </table>
  </div>`;

export default {
  id: 'about',
  route: '/about',
  label: 'O mně',
  title: 'Vlastnosti systému – O mně',
  icon: IC.user,
  w: 520,
  html: () => `
    ${tabs([['Obecné', general], ['Služby', services], ['Nástroje', tools]])}
    <div class="dlg-foot"><button class="btn" data-win-close>OK</button><button class="btn" data-open="contact">Napsat mi</button></div>`,
};
