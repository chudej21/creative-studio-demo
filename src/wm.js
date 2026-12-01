import { ICON } from './ui.js';
import { IC } from './icons.js';

const small = matchMedia('(max-width: 700px)');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

/**
 * Správce oken: otevírání, fokus (z-index), přesouvání za lištu, změna velikosti,
 * minimalizace do hlavního panelu, maximalizace a jednoduché dialogy.
 *
 * Aplikace je objekt { id, title, icon, w, h?, x?, y?, center?, resizable?, cls?,
 *   html(), status?(), mount?(body, os, el) → cleanup?, onClose?() }.
 */
export function createWM({ layer, tasks, onFocus = () => {}, os = {} }) {
  const wins = new Map();
  let z = 10, cascade = 0, active = null, dlg = 0;

  const bounds = () => layer.getBoundingClientRect();

  // po zmenšení okna prohlížeče vrátí okna zpátky na plochu
  addEventListener('resize', () => {
    const b = bounds();
    wins.forEach(({ el }) => {
      if (el.hidden || small.matches) return;
      const w = Math.min(el.offsetWidth, b.width - 8);
      el.style.width = `${w}px`;
      if (el.style.height) el.style.height = `${Math.min(el.offsetHeight, b.height - 8)}px`;
      el.style.left = `${clamp(el.offsetLeft, 4, Math.max(4, b.width - w - 4))}px`;
      el.style.top = `${clamp(el.offsetTop, 4, Math.max(4, b.height - el.offsetHeight - 4))}px`;
    });
  });

  // „zoom“ animace – titulková lišta proletí z ikony / tlačítka na místo okna
  function zoom(from, to) {
    if (!from || !to || reduce.matches || small.matches) return;
    const el = document.createElement('div');
    el.className = 'zoom';
    document.body.append(el);
    const k = (r) => ({ left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px` });
    el.animate([k(from), k(to)], { duration: 240, easing: 'steps(8, end)' }).finished.finally(() => el.remove());
  }

  function place(el, app) {
    const b = bounds();
    const w = Math.min(app.w || 480, b.width - 8);
    el.style.width = `${w}px`;
    if (app.h) el.style.height = `${Math.min(app.h, b.height - 8)}px`;
    const h = el.offsetHeight;
    const off = app.center ? 0 : (cascade++ % 6) * 26;
    let x = app.x === 'right' ? b.width - w - 16 : (b.width - w) / 2 + off - (app.center ? 0 : 70);
    let y = app.y ?? (b.height - h) / 2 - (app.center ? 0 : 50) + off;
    el.style.left = `${clamp(x, 4, Math.max(4, b.width - w - 4))}px`;
    el.style.top = `${clamp(y, 4, Math.max(4, b.height - h - 4))}px`;
  }

  function drag(handle, el, mode) {
    handle.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('button') || small.matches || el.classList.contains('is-max')) return;
      e.preventDefault();
      const b = bounds(), r = el.getBoundingClientRect();
      const sx = e.clientX, sy = e.clientY, ox = r.left - b.left, oy = r.top - b.top, ow = r.width, oh = r.height;
      handle.setPointerCapture(e.pointerId);
      const move = (ev) => {
        const dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (mode === 'move') {
          el.style.left = `${clamp(ox + dx, 60 - ow, b.width - 60)}px`;
          el.style.top = `${clamp(oy + dy, 0, b.height - 24)}px`;
        } else {
          el.style.width = `${clamp(ow + dx, 240, b.width - ox)}px`;
          el.style.height = `${clamp(oh + dy, 160, b.height - oy)}px`;
        }
      };
      const up = () => {
        handle.removeEventListener('pointermove', move);
        handle.removeEventListener('pointerup', up);
        handle.removeEventListener('pointercancel', up);
      };
      handle.addEventListener('pointermove', move);
      handle.addEventListener('pointerup', up);
      handle.addEventListener('pointercancel', up);
    });
  }

  function open(app, fromRect) {
    const ex = wins.get(app.id);
    if (ex) {
      if (ex.el.hidden) {
        ex.el.hidden = false;
        zoom(ex.task.getBoundingClientRect(), ex.el.getBoundingClientRect());
      }
      focus(app.id);
      return ex;
    }

    const canResize = app.resizable !== false;
    const el = document.createElement('section');
    el.className = `win ${app.cls || ''}`;
    el.dataset.app = app.id;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-labelledby', `wt-${app.id}`);
    el.innerHTML = `
      <header class="win__bar">
        <span class="win__ico">${app.icon}</span>
        <h2 class="win__title" id="wt-${app.id}">${app.title}</h2>
        <div class="win__btns">
          <button class="tb-btn" data-win="min" aria-label="Minimalizovat">${ICON.min}</button>
          ${canResize ? `<button class="tb-btn" data-win="max" aria-label="Maximalizovat">${ICON.max}</button>` : ''}
          <button class="tb-btn tb-btn--close" data-win="close" aria-label="Zavřít">${ICON.close}</button>
        </div>
      </header>
      <div class="win__body">${app.html()}</div>
      ${app.status ? `<footer class="win__status">${app.status()}</footer>` : ''}
      ${canResize ? '<i class="win__grip" aria-hidden="true"></i>' : ''}`;
    layer.append(el);
    place(el, app);

    const task = document.createElement('button');
    task.className = 'task';
    task.innerHTML = `${app.icon}<span>${app.title}</span>`;
    task.addEventListener('click', () => {
      if (el.hidden) open(app);
      else if (active === app.id) minimize(app.id);
      else focus(app.id);
    });
    tasks.append(task);

    const w = { app, el, task, cleanup: null };
    wins.set(app.id, w);

    el.addEventListener('pointerdown', () => focus(app.id), true);
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-win], [data-win-close]');
      if (!b || b.closest('.win') !== el) return;
      const act = b.dataset.win || 'close';
      if (act === 'close') close(app.id);
      else if (act === 'min') minimize(app.id);
      else toggleMax(app.id);
    });
    const bar = el.querySelector('.win__bar');
    if (canResize) bar.addEventListener('dblclick', (e) => !e.target.closest('button') && toggleMax(app.id));
    drag(bar, el, 'move');
    if (canResize) drag(el.querySelector('.win__grip'), el, 'size');

    w.cleanup = app.mount?.(el.querySelector('.win__body'), os, el) || null;
    zoom(fromRect, el.getBoundingClientRect());
    focus(app.id);
    return w;
  }

  function focus(id) {
    const w = wins.get(id);
    if (!w) return;
    w.el.style.zIndex = ++z;
    wins.forEach((o) => {
      o.el.classList.toggle('is-active', o === w);
      o.task.classList.toggle('is-active', o === w);
    });
    if (active !== id) { active = id; onFocus(w.app); }
  }

  function focusTop() {
    const top = [...wins.values()].filter((o) => !o.el.hidden).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0];
    active = null;
    if (top) return focus(top.app.id);
    wins.forEach((o) => { o.el.classList.remove('is-active'); o.task.classList.remove('is-active'); });
    onFocus(null);
  }

  function minimize(id) {
    const w = wins.get(id);
    if (!w || w.el.hidden) return;
    zoom(w.el.getBoundingClientRect(), w.task.getBoundingClientRect());
    w.el.hidden = true;
    if (active === id) focusTop();
  }

  function toggleMax(id) {
    const w = wins.get(id);
    if (!w) return;
    const on = w.el.classList.toggle('is-max');
    const b = w.el.querySelector('[data-win="max"]');
    if (b) { b.innerHTML = on ? ICON.restore : ICON.max; b.setAttribute('aria-label', on ? 'Obnovit' : 'Maximalizovat'); }
  }

  function close(id) {
    const w = wins.get(id);
    if (!w) return;
    w.cleanup?.();
    w.el.remove();
    w.task.remove();
    wins.delete(id);
    w.app.onClose?.();
    if (active === id) focusTop();
  }

  /** Hláška s ikonou a tlačítky. Vrací Promise s indexem stisknutého tlačítka (null = zavřeno křížkem). */
  function dialog({ title, icon = 'info', text, buttons = ['OK'] }) {
    return new Promise((resolve) => {
      const id = `dlg${++dlg}`;
      let value = null;
      open({
        id, title, icon: IC[icon], w: 380, center: true, resizable: false, cls: 'win--dlg',
        html: () => `
          <div class="msg">${IC[icon]}<p>${text}</p></div>
          <div class="dlg-foot dlg-foot--center">${buttons.map((b, i) => `<button class="btn" data-value="${i}">${b}</button>`).join('')}</div>`,
        mount(body) {
          body.addEventListener('click', (e) => {
            const b = e.target.closest('[data-value]');
            if (b) { value = +b.dataset.value; close(id); }
          });
          body.querySelector('.btn')?.focus();
        },
        onClose: () => resolve(value),
      });
    });
  }

  return { open, close, focus, minimize, dialog, isOpen: (id) => wins.has(id) };
}
