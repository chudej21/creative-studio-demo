import { engine, TRACKS } from './audio.js';
import { photo } from './ui.js';

const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const freq = new Uint8Array(128);
let dragging = false;

/**
 * Napojení všech prvků přehrávače (fungují v jakémkoliv okně, i když se okno zavře a znovu otevře):
 *  [data-play-track="i"]          přehraje / pauzne konkrétní track
 *  [data-eng-toggle|next|prev]    ovládání
 *  [data-eng-seek] [data-eng-vol] posuvníky
 *  [data-eng-title] [data-eng-cover] [data-eng-time] [data-dur]  zobrazení stavu
 *  canvas[data-viz="bars|mirror"] vizualizér
 */
export function initPlayer() {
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

  document.addEventListener('pointerdown', (e) => { if (e.target.matches?.('[data-eng-seek]')) dragging = true; });
  document.addEventListener('pointerup', () => { dragging = false; });
  document.addEventListener('change', (e) => {
    if (!e.target.matches('[data-eng-seek]')) return;
    dragging = false;
    engine.seek(+e.target.value * engine.dur);
  });
  document.addEventListener('input', (e) => {
    if (!e.target.matches('[data-eng-vol]')) return;
    engine.setVolume(+e.target.value);
    document.querySelectorAll('[data-eng-vol]').forEach((v) => v !== e.target && (v.value = engine.volume));
  });

  engine.addEventListener('change', syncPlayer);
  syncPlayer();
  const loop = () => { tick(); requestAnimationFrame(loop); };
  loop();
}

export function syncPlayer() {
  const tr = TRACKS[engine.track];
  document.querySelectorAll('[data-eng-title]').forEach((e) => (e.textContent = tr.title));
  document.querySelectorAll('[data-eng-cover]').forEach((e) => (e.style.backgroundImage = `url(${photo(tr.photo)})`));
  document.querySelectorAll('[data-eng-vol]').forEach((v) => (v.value = engine.volume));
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
  if (!dragging) document.querySelectorAll('[data-eng-seek]').forEach((s) => (s.value = t / d));
  drawViz();
}

function drawViz() {
  if (engine.analyser && engine.playing) engine.analyser.getByteFrequencyData(freq);
  else freq.forEach((v, i) => (freq[i] = v * 0.9));
  const now = performance.now();
  document.querySelectorAll('canvas[data-viz]').forEach((c) => {
    const r = c.getBoundingClientRect();
    if (!r.width || c.closest('[hidden]')) return;
    const W = Math.round(r.width), H = Math.round(r.height);
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const x = c.getContext('2d');
    x.clearRect(0, 0, W, H);
    x.fillStyle = getComputedStyle(c).color;
    // retro „LED“ sloupce: výška se zaokrouhluje na celé dílky
    const n = +(c.dataset.bars || 32), gap = W / n, seg = 4;
    for (let i = 0; i < n; i++) {
      const v = freq[Math.floor((i / n) * 90)] / 255;
      const idle = 0.06 + 0.04 * Math.sin(now / 420 + i * 0.55);
      const h = Math.max(v, idle) * H;
      for (let y = 0; y < h; y += seg) x.fillRect(Math.round(i * gap), H - y - seg + 1, Math.max(1, Math.round(gap) - 2), seg - 1);
    }
  });
}
