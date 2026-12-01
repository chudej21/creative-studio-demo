import gsap from 'gsap';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));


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

/** „Scramble“ – text se rozsype na náhodné znaky a postupně složí zpátky. */
export function scramble(el) {
  const orig = el.textContent;
  const pool = '!<>-_\\/[]{}=+*^?#01saurus';
  let raf;
  return () => {
    cancelAnimationFrame(raf);
    let f = 0;
    const run = () => {
      el.textContent = [...orig].map((c, i) => (c === ' ' || i < f / 2 ? c : pool[(Math.random() * pool.length) | 0])).join('');
      if (++f / 2 <= orig.length) raf = requestAnimationFrame(run);
      else el.textContent = orig;
    };
    run();
  };
}

/** Karta se naklání za kurzorem (3D tilt). */
export function tilt(el, max = 8) {
  const rx = gsap.quickTo(el, 'rotateX', { duration: 0.6, ease: 'power3' });
  const ry = gsap.quickTo(el, 'rotateY', { duration: 0.6, ease: 'power3' });
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    ry(((e.clientX - r.left) / r.width - 0.5) * max * 2);
    rx(-((e.clientY - r.top) / r.height - 0.5) * max * 2);
  });
  el.addEventListener('pointerleave', () => { rx(0); ry(0); });
}

/** Glitch titulek – RGB rozpad + třes písmen, náhodně a při hoveru. */
export function glitch(el) {
  splitChars(el);
  el.dataset.text = el.getAttribute('aria-label');
  // jen jemný chromatický posun při najetí myší – žádné náhodné blikání
  const fire = () => {
    el.classList.remove('is-glitch');
    void el.offsetWidth;
    el.classList.add('is-glitch');
    setTimeout(() => el.classList.remove('is-glitch'), 520);
  };
  el.addEventListener('pointerenter', fire);
  return () => {};
}

/** Mono popisek s linkou, který se „odkryje“ (třída .is-drawn). */
export const scribble = (txt, cls = '') =>
  `<span class="scribble ${cls}"><i></i><span>${esc(txt)}</span></span>`;

/** Magnetický prvek – lehce se přitáhne ke kurzoru. */
export function magnetic(el, strength = 0.35) {
  if (!matchMedia('(hover: hover)').matches) return;
  const mx = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
  const my = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    mx((e.clientX - (r.left + r.width / 2)) * strength);
    my((e.clientY - (r.top + r.height / 2)) * strength);
  });
  el.addEventListener('pointerleave', () => {
    gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)' });
  });
}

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
