// Přehrávání skutečných tracků (public/audio/*.mp3) + analyser pro vizualizéry.
// Nový track = přidej mp3 do public/audio a řádek do TRACKS.

export const ARTIST = 'saurus21';

export const TRACKS = [
  { title: 'sippin krrra', file: 'sippin-krrra', photo: 'cover-sippin' },
  { title: 'zapad slunce', file: 'zapad-slunce', photo: 'cover-zapad' },
  { title: 'kratos', file: 'kratos', photo: 'cover-kratos' },
  { title: 'azi dahaka', file: 'azi-dahaka', photo: 'cover-azi' },
  { title: 'reload', file: 'reload', photo: 'cover-kratos' },
  { title: 'solo', file: 'solo', photo: 'portrait-night' },
  { title: 'pulec', file: 'pulec', photo: 'cover-pulec' },
].map((t) => ({ ...t, dur: 0 }));

const src = (i) => `audio/${TRACKS[i].file}.mp3`;

class Engine extends EventTarget {
  track = 0;
  volume = 0.8;

  constructor() {
    super();
    const a = (this.audio = new Audio());
    a.preload = 'metadata';
    a.volume = this.volume;
    a.src = src(0);
    ['play', 'pause', 'loadedmetadata'].forEach((ev) => a.addEventListener(ev, () => this.emit()));
    a.addEventListener('loadedmetadata', () => { TRACKS[this.track].dur = a.duration; });
    a.addEventListener('ended', () => this.next());
    this.loadDurations();
  }

  get playing() { return !this.audio.paused; }
  get time() { return this.audio.currentTime || 0; }
  get dur() { return this.audio.duration || TRACKS[this.track].dur || 1; }

  /** Analyser se dá vytvořit až po kliknutí (autoplay pravidla prohlížečů). */
  ensure() {
    if (this.ctx) return;
    const c = (this.ctx = new AudioContext());
    this.analyser = c.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.82;
    c.createMediaElementSource(this.audio).connect(this.analyser);
    this.analyser.connect(c.destination);
  }

  emit() { this.dispatchEvent(new Event('change')); }

  play(i = this.track) {
    this.ensure();
    this.ctx.resume();
    if (i !== this.track) { this.track = i; this.audio.src = src(i); }
    this.audio.play().catch(() => {});
    this.emit();
  }
  pause() { this.audio.pause(); }
  toggle() { this.playing ? this.pause() : this.play(); }
  next() { this.play((this.track + 1) % TRACKS.length); }
  prev() { this.time > 3 ? this.seek(0) : this.play((this.track - 1 + TRACKS.length) % TRACKS.length); }
  seek(s) { if (isFinite(s)) this.audio.currentTime = Math.max(0, Math.min(this.dur - 0.25, s)); }
  setVolume(v) { this.volume = this.audio.volume = v; }

  /** Načte délky všech tracků (jen metadata, ne celé soubory). */
  loadDurations() {
    TRACKS.forEach((t, i) => {
      const a = new Audio();
      a.preload = 'metadata';
      a.addEventListener('loadedmetadata', () => { t.dur = a.duration; this.emit(); a.src = ''; }, { once: true });
      a.src = src(i);
    });
  }
}

export const engine = new Engine();
