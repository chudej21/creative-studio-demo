import { TRACKS, ARTIST } from '../audio.js';
import { IC } from '../icons.js';
import { esc, playIcons } from '../ui.js';

export default {
  id: 'music',
  route: '/music',
  label: 'Hudba',
  title: 'Hudba – saurus21',
  icon: IC.music,
  w: 660,
  h: 440,
  html: () => `
  <div class="toolbar">
    <button class="btn btn--tool" data-eng-toggle>${playIcons} Přehrát</button>
    <button class="btn btn--tool" data-eng-prev>Předchozí</button>
    <button class="btn btn--tool" data-eng-next>Další</button>
    <span class="toolbar__sep"></span>
    <button class="btn btn--tool" data-open="player">${IC.player} Přehrávač</button>
  </div>
  <div class="addr"><span>Adresa</span><div class="field">${IC.folder} C:\\Hudba\\${ARTIST}</div></div>
  <div class="explorer">
    <aside class="explorer__side">
      <div class="explorer__cover" data-eng-cover></div>
      <h3>${ARTIST}</h3>
      <p>Tracky, které dělám jako <b>${ARTIST}</b>. Klikni na skladbu a pusť si ji – hraje dál, i když okno zavřeš.</p>
      <p class="muted">Právě vybráno:<br /><b data-eng-title></b></p>
    </aside>
    <div class="field field--list">
      <table class="list">
        <thead><tr><th>Název</th><th>Interpret</th><th>Délka</th></tr></thead>
        <tbody>
          ${TRACKS.map((t, i) => `
          <tr class="row" data-play-track="${i}" tabindex="0">
            <td><span class="row__name">${IC.note}${esc(t.title)}.mp3<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span></span></td>
            <td>${ARTIST}</td>
            <td data-dur="${i}">–:––</td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>`,
  status: () => `<span>${TRACKS.length} objektů</span><span>${ARTIST} · mp3</span>`,
};
