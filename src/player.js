import gsap from 'gsap';
import { engine, TRACKS, ARTIST } from './audio.js';
import { ICON, playIcons, photo } from './fx.js';

const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const freq = new Uint8Array(128);
let seek, dragging = false;

/**
 * Plovoucí přehrávač + napojení všech prvků na stránce:
 *  [data-play-track="i"]  přehraje / pauzne konkrétní track
 *  [data-eng-toggle|next|prev]  ovládání
 *  [data-eng-title] [data-eng-cover] [data-eng-time] [data-eng-progress]  zobrazení stavu
 *  canvas[data-viz="bars|mirror"]  vizualizér
 */
export function initPlayer() {
  const root = document.getElementById('player');
  root.innerHTML = `
    <div class="pl__cover" data-eng-cover></div>
    <div class="pl__meta">
      <div class="pl__row"><span class="pl__name"><b data-eng-title></b> <span class="pl__artist">${ARTIST}</span></span><span class="pl__time" data-eng-time></span></div>
      <input class="pl__seek range" type="range" min="0" max="1" step="0.001" value="0" aria-label="Posun ve skladbě" />
    </div>
    <div class="pl__ctrls">
      <button data-eng-prev aria-label="Předchozí">${ICON.prev}</button>
      <button class="pl__play" data-eng-toggle aria-label="Přehrát / pauza">${playIcons}</button>
      <button data-eng-next aria-label="Další">${ICON.next}</button>
    </div>
    <canvas class="pl__viz" data-viz="mirror" data-bars="18"></canvas>
    <input class="pl__vol range" type="range" min="0" max="1" step="0.01" value="${engine.volume}" aria-label="Hlasitost" />`;

  seek = root.querySelector('.pl__seek');
  seek.addEventListener('pointerdown', () => (dragging = true));
  seek.addEventListener('change', () => { dragging = false; engine.seek(+seek.value * engine.dur); });
  root.querySelector('.pl__vol').addEventListener('input', (e) => engine.setVolume(+e.target.value));

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-play-track],[data-eng-toggle],[data-eng-next],[data-eng-prev]');
    if (!t) return;
    e.preventDefault();
    if (t.dataset.playTrack !== undefined) {
      const i = +t.dataset.playTrack;
      engine.track === i && engine.playing ? engine.pause() : engine.play(i);
    } else if (t.hasAttribute('data-eng-toggle')) engine.toggle();
    else if (t.hasAttribute('data-eng-next')) engine.next();
    else engine.prev();
  });

  engine.addEventListener('change', syncPlayer);
  syncPlayer();
  gsap.ticker.add(tick);
}

export function syncPlayer() {
  const tr = TRACKS[engine.track];
  document.querySelectorAll('[data-eng-title]').forEach((e) => (e.textContent = tr.title));
  document.querySelectorAll('[data-eng-cover]').forEach((e) => (e.style.backgroundImage = `url(${photo(tr.photo)})`));
  document.documentElement.classList.toggle('is-playing', engine.playing);
  document.querySelectorAll('[data-play-track]').forEach((b) => b.classList.toggle('is-current', +b.dataset.playTrack === engine.track));
  document.querySelectorAll('[data-dur]').forEach((e) => {
    const d = TRACKS[+e.dataset.dur].dur;
    e.textContent = d ? `${Math.floor(d / 60)}:${String(Math.floor(d % 60)).padStart(2, '0')}` : '–:––';
  });
}

function tick() {
  const t = engine.time, d = engine.dur;
  const label = `${fmt(t)} / ${fmt(d)}`;
  document.querySelectorAll('[data-eng-time]').forEach((e) => { if (e.textContent !== label) e.textContent = label; });
  document.querySelectorAll('[data-eng-progress]').forEach((e) => (e.style.transform = `scaleX(${t / d})`));
  if (seek && !dragging) seek.value = t / d;
  drawViz();
}

function drawViz() {
  if (engine.analyser && engine.playing) engine.analyser.getByteFrequencyData(freq);
  else freq.forEach((v, i) => (freq[i] = v * 0.9));
  const now = performance.now();
  document.querySelectorAll('canvas[data-viz]').forEach((c) => {
    const r = c.getBoundingClientRect();
    if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
    const dpr = Math.min(devicePixelRatio, 2);
    const W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const x = c.getContext('2d');
    x.clearRect(0, 0, W, H);
    x.fillStyle = c.dataset.color || getComputedStyle(c).color;
    const n = +(c.dataset.bars || 48), gap = W / n, mirror = c.dataset.viz === 'mirror';
    for (let i = 0; i < n; i++) {
      const v = freq[Math.floor((i / n) * 90)] / 255;
      const idle = 0.05 + 0.04 * Math.sin(now / 420 + i * 0.55);
      const h = Math.max(v, idle) * H;
      x.fillRect(i * gap, mirror ? (H - h) / 2 : H - h, Math.max(1, gap * 0.55), h);
    }
  });
}
