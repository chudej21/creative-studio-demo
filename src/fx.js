import gsap from 'gsap';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export const FONTS = [
  "'UnifrakturMaguntia', serif",
  "'Syne', sans-serif",
  "'Monoton', cursive",
  "'Rubik Glitch', sans-serif",
  "'Archivo Black', sans-serif",
  "'Rock Salt', cursive",
  "'Inter Tight', sans-serif",
];

export const ICON = {
  play: '<svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
  pause: '<svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5v14l10-7zM16 5h3v14h-3z"/></svg>',
  prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 5v14L9 12zM5 5h3v14H5z"/></svg>',
};
export const playIcons = ICON.play + ICON.pause;

/** Rozdělí text na písmena (.ch) – pro „boot rise“ a glitch. */
export function splitChars(el) {
  if (el.dataset.split) return [...el.querySelectorAll('.ch')];
  const text = el.textContent;
  el.setAttribute('aria-label', text);
  el.innerHTML = [...text].map((c) => `<span class="ch" aria-hidden="true">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('');
  el.dataset.split = '1';
  return [...el.querySelectorAll('.ch')];
}

/** Rozdělí text na slova (.w), zachová vnořené <em>. */
export function splitWords(el) {
  if (el.dataset.split) return [...el.querySelectorAll('.w')];
  const walk = (node) => {
    [...node.childNodes].forEach((c) => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) return frag.append(p);
          const s = document.createElement('span');
          s.className = 'w';
          s.textContent = p;
          frag.append(s);
        });
        c.replaceWith(frag);
      } else if (c.nodeType === 1) walk(c);
    });
  };
  walk(el);
  el.dataset.split = '1';
  return [...el.querySelectorAll('.w')];
}

/** Přepínání fontů jako v intru. Vrací funkci pro zastavení. */
export function fontCycle(el, ms = 200) {
  let i = 0;
  const id = setInterval(() => { el.style.fontFamily = FONTS[i++ % FONTS.length]; }, ms);
  return () => { clearInterval(id); el.style.fontFamily = ''; };
}

/** Glitch titulek – RGB rozpad + třes písmen, náhodně a při hoveru. */
export function glitch(el) {
  splitChars(el);
  el.dataset.text = el.getAttribute('aria-label');
  let to;
  const fire = () => {
    el.classList.remove('is-glitch');
    void el.offsetWidth;
    el.classList.add('is-glitch');
    setTimeout(() => el.classList.remove('is-glitch'), 420);
  };
  const loop = () => { to = setTimeout(() => { fire(); loop(); }, 2600 + Math.random() * 4200); };
  loop();
  el.addEventListener('pointerenter', fire);
  return () => clearTimeout(to);
}

/** Ručně psaný SVG text, který se „nakreslí“ (třída .is-drawn). */
export const scribble = (txt, cls = '') =>
  `<svg class="scribble ${cls}" viewBox="0 0 ${Math.round(txt.length * 25 + 30)} 66" role="img" aria-label="${esc(txt)}"><text x="12" y="44">${esc(txt)}</text></svg>`;

/** Obrázek, který plave za kurzorem při najetí na položky s data-photo. */
export function cursorPreview(items, el) {
  const px = gsap.quickTo(el, 'x', { duration: 0.55, ease: 'power3' });
  const py = gsap.quickTo(el, 'y', { duration: 0.55, ease: 'power3' });
  const rot = gsap.quickTo(el, 'rotate', { duration: 0.8, ease: 'power3' });
  let lastX = 0;
  items.forEach((it) => {
    it.addEventListener('pointerenter', () => {
      el.style.backgroundImage = `url(${it.dataset.photo})`;
      el.classList.add('is-on');
    });
    it.addEventListener('pointerleave', () => el.classList.remove('is-on'));
    it.addEventListener('pointermove', (e) => {
      px(e.clientX + 24); py(e.clientY - 140);
      rot(gsap.utils.clamp(-12, 12, (e.clientX - lastX) * 0.6));
      lastX = e.clientX;
    });
  });
}

export const photo = (name) => `photos/${name}.jpg`;
