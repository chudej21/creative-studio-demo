# chudejsem. — music · web · visuals

**Live: https://chudej21.github.io/creative-studio-demo/** — nasazuje se automaticky při každém pushi do `main` (`.github/workflows/deploy.yml`).

Osobní web: hudba (saurus21), weby a vizuály. Tmavý styl, výrazná typografie, přechody mezi stránkami a animace navázané na scroll.

## Spuštění

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # produkční build do dist/ (relativní cesty – funguje i na GitHub Pages)
```

## Stránky

| Route | Obsah |
|---|---|
| `#/` | hero s portrétem, notebook s přehrávačem, mozaika fotek, služby, práce |
| `#/music` | tracklist saurus21, velký vizualizér, pás fotek |
| `#/web` | horizontálně scrollovaný proces (4 kroky), projekty |
| `#/about` | portrét s clip-path odhalením, text, nástroje |
| `#/contact` | e-mail a sítě (**doplň vlastní v `src/pages/contact.js`**) |

## Efekty a kde jsou

| Efekt | Soubor |
|---|---|
| Intro: rádiový tuner – podrž tlačítko, naladí se 102.1 FM a pustí hudba | `main.js` (Intro) |
| Přechod stránek „páska“: pruhy ze střídavých stran + CRT linka | `main.js` → `tapeIn/tapeOut` |
| Glitch titulky (RGB rozpad, třes písmen) | `fx.js` → `glitch()`, CSS `.glitch` |
| Ručně psané popisky, které se nakreslí | `fx.js` → `scribble()`, CSS `.scribble` |
| Slova se rozsvěcují podle scrollu | `pages/common.js` (`.sp`) |
| Gramofon: deska vyjede z obalu, točí se při přehrávání, obal = aktuální track | `pages/home.js` (deck) |
| Polaroidy přiletí rozházené a poskládají se na nástěnku | `pages/home.js` (pola) |
| Karty se naklání za kurzorem, CTA se „rozsype“ (scramble) | `fx.js` → `tilt()`, `scramble()` |
| Horizontální scroll | `pages/web.js` |
| Plovoucí přehrávač + vizualizéry z Web Audio analyseru | `player.js`, `audio.js` |
| Roll efekt v menu, vlastní kurzor, filmové zrno | `index.html`, `main.js`, `style.css` |

## Hudba

Tracky jsou v `public/audio/*.mp3`. Nový track = přidej mp3 a řádek do `TRACKS` v `src/audio.js`
(název, soubor, fotka obalu). Délky se načtou automaticky.

## Fotky

`public/photos/*.jpg` – vlastní fotky + `cover-*.jpg` a `banner.jpg` z YouTube kanálu SAURUS21. Zmenšené na max. 1400 px a **bez EXIF/GPS metadat**.

## Stack

[Vite](https://vite.dev) · [GSAP + ScrollTrigger](https://gsap.com) · [Lenis](https://lenis.darkroom.engineering) · Web Audio API
