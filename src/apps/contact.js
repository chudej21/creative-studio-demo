import { IC } from '../icons.js';

// TODO: doplň vlastní e-mail a odkazy na sítě (odkazy s '#' se nezobrazí)
const EMAIL = 'ahoj@chudejsem.cz';
const SOCIALS = [['Instagram', '#'], ['YouTube', '#'], ['SoundCloud', '#'], ['TikTok', '#']];

export default {
  id: 'contact',
  route: '/contact',
  label: 'Kontakt',
  title: 'Nová zpráva',
  icon: IC.mail,
  w: 520,
  html: () => {
    const links = SOCIALS.filter(([, h]) => h && h !== '#');
    return `
    <div class="toolbar">
      <button class="btn btn--tool" data-send>${IC.mail} Odeslat</button>
    </div>
    <form class="mail" data-mail>
      <label class="mail__row"><span>Komu:</span><input class="field" value="${EMAIL}" readonly /></label>
      <label class="mail__row"><span>Předmět:</span><input class="field" name="subject" value="Ahoj, mám nápad" /></label>
      <textarea class="field" name="body" rows="8" aria-label="Text zprávy" placeholder="Napiš, co máš v hlavě – hudba, web, vizuál…"></textarea>
    </form>
    <p class="mail__note"><b>let's make noise.</b> Zpráva se otevře ve tvém e-mailovém programu.
      ${links.length ? `<span class="mail__soc">${links.map(([n, h]) => `<a class="btn btn--sm" href="${h}" target="_blank" rel="noopener">${n}</a>`).join('')}</span>` : ''}</p>`;
  },
  status: () => `<span>Komu: ${EMAIL}</span>`,
  mount(body) {
    const form = body.querySelector('[data-mail]');
    const send = (e) => {
      e?.preventDefault();
      const subject = encodeURIComponent(form.subject.value);
      const text = encodeURIComponent(form.body.value);
      location.href = `mailto:${EMAIL}?subject=${subject}&body=${text}`;
    };
    form.addEventListener('submit', send);
    body.querySelector('[data-send]').addEventListener('click', send);
  },
};
