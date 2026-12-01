import gsap from 'gsap';
import { photo, scribble } from '../fx.js';
import { pageHead, cta } from './common.js';

const TOOLS = ['FL Studio', 'Vite', 'GSAP', 'Figma', 'iPhone kamera', 'hodně kafe'];
const STRIP = ['surf', 'desert', 'lake', 'waves', 'meadow', 'tent-view', 'beach-sun', 'coffee'];

export default {
  title: 'about — chudejsem.',
  html: () => `
  ${pageHead('about.', 'Jsem Radek. Dělám hudbu, weby a vizuály – a nejradši všechno najednou.')}
  <section class="ab">
    <div class="ab__img"><img src="${photo('portrait-night')}" alt="Radek v noci nad městem" /></div>
    <div class="ab__text">
      ${scribble('hi, it\'s me', 'label')}
      <p class="sp">Večer sedím ve <em>FL Studiu</em>, přes den ladím weby do posledního pixelu a mezi tím cestuju a fotím. Všechno, co dělám, má mít <em>zvuk, rytmus a náladu</em> – ať je to beat nebo landing page.</p>
      <ul class="chips rv">${TOOLS.map((t) => `<li>${t}</li>`).join('')}</ul>
    </div>
  </section>
  <section class="strip strip--about" aria-hidden="true">
    <div class="strip__track">${[...STRIP, ...STRIP].map((p) => `<img src="${photo(p)}" alt="" loading="lazy" />`).join('')}</div>
  </section>
  ${cta()}`,

  mount() {
    gsap.fromTo('.ab__img', { clipPath: 'inset(22% 18% 22% 18%)' }, {
      clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
      scrollTrigger: { trigger: '.ab', start: 'top 85%', end: 'center center', scrub: true },
    });
    gsap.fromTo('.ab__img img', { scale: 1.35 }, {
      scale: 1, ease: 'none',
      scrollTrigger: { trigger: '.ab', start: 'top 85%', end: 'bottom top', scrub: true },
    });
    gsap.to('.strip--about .strip__track', {
      xPercent: -30, ease: 'none',
      scrollTrigger: { trigger: '.strip--about', start: 'top bottom', end: 'bottom top', scrub: true },
    });
  },
};
