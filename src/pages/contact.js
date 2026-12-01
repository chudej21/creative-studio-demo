import { scribble, photo } from '../fx.js';

// TODO: doplň vlastní e-mail a odkazy na sítě
const EMAIL = 'ahoj@chudejsem.cz';
const SOCIALS = [['Instagram', '#'], ['YouTube', '#'], ['SoundCloud', '#'], ['TikTok', '#']];

export default {
  title: 'contact — chudejsem.',
  html: () => `
  <section class="contact">
    <div class="contact__bg"><img src="${photo('city-night')}" alt="" /></div>
    ${scribble('napiš mi', 'contact__hand')}
    <h1 class="glitch contact__title" data-enter>let's make noise.</h1>
    <a class="contact__mail" href="mailto:${EMAIL}" data-enter-fade>${EMAIL}</a>
    <nav class="contact__soc" data-enter-fade>
      ${SOCIALS.map(([n, h]) => `<a href="${h}"><span class="roll-wrap"><span class="roll">${n}</span><span class="roll" aria-hidden="true">${n}</span></span></a>`).join('')}
    </nav>
  </section>`,
  mount() {},
};
