import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { glitch, splitWords, scribble, scramble, tilt, magnetic } from '../fx.js';

export const footer = () => `
  <footer class="foot">
    <a href="#/" class="foot__logo">chudejsem.</a>
    <nav class="foot__nav">
      <a href="#/music">music</a><a href="#/web">web</a><a href="#/about">about</a><a href="#/contact">contact</a>
    </nav>
    <span>© 2026 · made loud in CZ</span>
  </footer>`;

export const pageHead = (title, text, extra = '') => `
  <section class="head">
    <h1 class="glitch head__title" data-enter>${title}</h1>
    <p class="head__text rv">${text}</p>
    ${extra}
  </section>`;

/** Animace společné pro všechny stránky. Vrací cleanup. */
export function mountCommon(app) {
  const stops = [...app.querySelectorAll('.glitch')].map(glitch);

  // slova se při scrollu „rozsvěcují“
  app.querySelectorAll('.sp').forEach((el) => {
    gsap.to(splitWords(el), {
      color: 'var(--fg)', stagger: 0.08, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 55%', scrub: true },
    });
  });

  // ručně psané popisky se nakreslí, když dorazí do obrazu
  ScrollTrigger.batch(app.querySelectorAll('.scribble'), {
    start: 'top 92%',
    onEnter: (els) => els.forEach((e) => e.classList.add('is-drawn')),
  });

  // obecné vyjetí prvků – z rozostření
  app.querySelectorAll('.rv').forEach((el) => {
    gsap.from(el, { y: 40, opacity: 0, filter: 'blur(8px)', duration: 1.2, ease: 'expo.out', clearProps: 'filter', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });

  // obrázky se odkryjí zespodu (clip-path)
  app.querySelectorAll('.card__media, .hs__img').forEach((el) => {
    gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, {
      clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 90%' },
    });
  });

  app.querySelectorAll('[data-magnetic], .deck__play, .track__btn, .contact__soc a, .cta__big').forEach((el) => magnetic(el, el.classList.contains('cta__big') ? 0.12 : 0.35));

  // velké CTA se při hoveru „rozsype“ a složí
  app.querySelectorAll('[data-scramble]').forEach((el) => el.addEventListener('pointerenter', scramble(el)));

  // karty se naklání za kurzorem
  if (matchMedia('(hover: hover)').matches) app.querySelectorAll('.card').forEach((c) => tilt(c));

  return () => stops.forEach((s) => s());
}

export const cta = () => `
  <section class="cta">
    ${scribble('got an idea?', 'cta__hand')}
    <a href="#/contact" class="cta__big" data-scramble>let's make noise.</a>
  </section>`;
