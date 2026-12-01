import { ARTIST } from '../audio.js';
import { IC } from '../icons.js';
import { ICON, playIcons } from '../ui.js';

export default {
  id: 'player',
  route: '/player',
  label: 'Přehrávač',
  title: 'Přehrávač',
  icon: IC.player,
  w: 380,
  x: 'right',
  y: 16,
  resizable: false,
  cls: 'win--player',
  html: () => `
  <div class="mp">
    <div class="mp__screen">
      <div class="mp__cover" data-eng-cover></div>
      <div class="mp__info">
        <div class="mp__marquee"><span><b data-eng-title></b> · ${ARTIST} · 102.1 FM ·</span></div>
        <div class="mp__time" data-eng-time>00:00 / 00:00</div>
        <div class="mp__state"><span class="when-playing">▶ PLAY</span><span class="when-paused">■ STOP</span> · STEREO</div>
      </div>
      <canvas class="mp__viz" data-viz="bars" data-bars="30"></canvas>
    </div>
    <input class="range" data-eng-seek type="range" min="0" max="1" step="0.001" value="0" aria-label="Posun ve skladbě" />
    <div class="mp__ctrls">
      <button class="btn btn--icon" data-eng-prev aria-label="Předchozí">${ICON.prev}</button>
      <button class="btn btn--icon" data-eng-toggle aria-label="Přehrát / pauza">${playIcons}</button>
      <button class="btn btn--icon" data-eng-next aria-label="Další">${ICON.next}</button>
      <button class="btn btn--icon" data-open="music" aria-label="Seznam skladeb">${IC.music}</button>
      <label class="mp__vol">${IC.speaker}<input class="range" data-eng-vol type="range" min="0" max="1" step="0.01" aria-label="Hlasitost" /></label>
    </div>
  </div>`,
};
