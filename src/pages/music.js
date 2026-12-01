import gsap from 'gsap';
import { TRACKS, ARTIST } from '../audio.js';
import { playIcons, photo } from '../fx.js';
import { pageHead, cta } from './common.js';

export default {
  title: 'music — chudejsem.',
  html: () => `
  ${pageHead('music.', `Tracky, které dělám jako <b class="accent">${ARTIST}</b>. Klikni na kterýkoliv a pusť si ho – hraje dál, i když přejdeš na jinou stránku.`)}
  <section class="viz rv"><canvas data-viz="mirror" data-bars="96"></canvas></section>
  <ol class="tracks">
    ${TRACKS.map((t, i) => `
      <li class="track rv" data-play-track="${i}">
        <span class="track__n">${String(i + 1).padStart(2, '0')}</span>
        <span class="track__cover" style="background-image:url(${photo(t.photo)})"></span>
        <span class="track__title">${t.title}<span class="eq"><i></i><i></i><i></i></span></span>
        <span class="track__mood">${ARTIST}</span>
        <span class="track__len" data-dur="${i}">–:––</span>
        <span class="track__btn">${playIcons}</span>
      </li>`).join('')}
  </ol>
  <section class="strip" aria-hidden="true">
    <div class="strip__track">
      ${[...TRACKS, ...TRACKS, ...TRACKS].map((t) => `<img src="${photo(t.photo)}" alt="" loading="lazy" />`).join('')}
    </div>
  </section>
  ${cta()}`,

  mount() {
    gsap.to('.strip__track', {
      xPercent: -25, ease: 'none',
      scrollTrigger: { trigger: '.strip', start: 'top bottom', end: 'bottom top', scrub: true },
    });
  },
};
