// Generativní „videa“ pro obrazovku notebooku.
// V reálném projektu sem patří <video> s vašimi klipy – tohle je placeholder bez assetů.

export const SCENES = [
  { title: 'NEON NIGHTS — music video' },
  { title: 'ORBIT — commercial' },
  { title: 'STATIC — brand film' },
  { title: 'DUST — documentary' },
];

const particles = Array.from({ length: 220 }, () => ({
  x: Math.random(), y: Math.random(), s: Math.random() * 1.5 + 0.3, v: Math.random() * 0.03 + 0.01,
}));

export function drawScene(ctx, w, h, t, i) {
  ctx.save();
  [neon, orbit, staticNoise, dust][i](ctx, w, h, t);
  ctx.restore();
}

// 01 – pulzující neonové koule
function neon(ctx, w, h, t) {
  ctx.fillStyle = '#07040a';
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'lighter';
  const blobs = [
    [14, 0.3, 0.5, 0.7], [330, 0.7, 0.4, 1.1], [30, 0.5, 0.7, 0.9], [280, 0.4, 0.3, 1.3],
  ];
  blobs.forEach(([hue, bx, by, sp], k) => {
    const x = w * (bx + Math.sin(t * sp + k) * 0.18);
    const y = h * (by + Math.cos(t * sp * 0.8 + k) * 0.2);
    const r = Math.min(w, h) * (0.35 + Math.sin(t * 2 + k) * 0.05);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `hsla(${hue},100%,55%,.9)`);
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

// 02 – soustředné kroužky / tunel
function orbit(ctx, w, h, t) {
  ctx.fillStyle = '#020611';
  ctx.fillRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2;
  for (let k = 0; k < 28; k++) {
    const p = ((k / 28 + t * 0.12) % 1);
    const r = p * p * Math.max(w, h);
    ctx.strokeStyle = `hsla(${200 + k * 4},90%,60%,${1 - p})`;
    ctx.lineWidth = 1 + p * 6;
    ctx.beginPath();
    ctx.ellipse(cx + Math.sin(t + k) * 10 * p, cy, r, r * 0.6, t * 0.2, 0, Math.PI * 2);
    ctx.stroke();
  }
}

// 03 – glitch pruhy
function staticNoise(ctx, w, h, t) {
  ctx.fillStyle = '#0d0b05';
  ctx.fillRect(0, 0, w, h);
  const rows = 40;
  for (let k = 0; k < rows; k++) {
    const y = (k / rows) * h;
    const n = Math.sin(k * 12.9898 + Math.floor(t * 12) * 78.233) * 43758.5453;
    const f = n - Math.floor(n);
    if (f > 0.55) {
      ctx.fillStyle = `hsla(${45 + f * 20},100%,${40 + f * 30}%,${f})`;
      ctx.fillRect(f * w * 0.3, y, w * (0.3 + f * 0.7), h / rows);
    }
  }
  ctx.font = `${h * 0.24}px "Archivo Black", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const off = Math.sin(t * 30) > 0.7 ? h * 0.02 : 0;
  ctx.fillStyle = '#ff3b1f';
  ctx.fillText('STATIC', w / 2 - off, h / 2 + off * 0.5);
  ctx.fillStyle = '#0d0b05';
  ctx.fillText('STATIC', w / 2 + off, h / 2);
}

// 04 – prachové částice v západu slunce
function dust(ctx, w, h, t) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#1a0f1f');
  g.addColorStop(0.55, '#b34a2a');
  g.addColorStop(0.56, '#3a1d14');
  g.addColorStop(1, '#120806');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(255,200,140,.9)';
  ctx.beginPath();
  ctx.arc(w * 0.68, h * 0.55, h * 0.12, Math.PI, 0);
  ctx.fill();
  particles.forEach((p) => {
    const x = ((p.x + t * p.v) % 1) * w;
    const y = (p.y + Math.sin(t + p.x * 10) * 0.01) * h;
    ctx.fillStyle = `rgba(255,220,180,${p.s / 2})`;
    ctx.fillRect(x, y, p.s * 2, p.s * 2);
  });
}
