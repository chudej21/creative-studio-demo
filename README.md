# make loud. — creative studio demo

Demo webu kreativního studia: tmavý design, výrazná typografie a animace navázané na scroll.

## Spuštění

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # produkční build do dist/
```

## Co v něm je

| Sekce | Efekt | Kde v kódu |
|---|---|---|
| Intro | „ARE YOU READY TO CREATE?“, slovo přepíná fonty, YES/NO | `main.js` § 2 |
| Smooth scroll | Lenis napojený na GSAP ticker | `main.js` § 1 |
| Navigace | Roll efekt při hoveru (text + kopie) | `main.js` § 3, `.roll` v CSS |
| Hero | Písmena naskočí po jednom, oranžová záře plyne za myší | `main.js` § 4 |
| Showreel | Sticky sekce, notebook se otevře a přiblíží, projekty se mění podle scrollu | `main.js` § 5, `scenes.js` |
| Marquee | Nekonečně běžící seznam služeb | CSS `@keyframes marquee` |
| Statement | Slova se rozsvěcují podle scrollu | `main.js` § 6 |
| Work | Náhled projektu sleduje kurzor | `main.js` § 7 |
| Grain | Animované filmové zrno přes celou stránku | `.grain` v CSS |

## Jak to přizpůsobit

- **Branding:** barvy a fonty jsou v `:root` v `src/style.css`, texty v `index.html`.
- **Skutečná videa:** v `index.html` nahraď `<canvas id="screenCanvas">` za `<video muted autoplay loop playsinline>`
  a v `setScene()` v `main.js` přepínej `video.src`. Soubor `scenes.js` pak můžeš smazat.
- **Fonty v intru:** pole `FONTS` v `main.js`, každý font je potřeba načíst v `<head>`.

## Stack

[Vite](https://vite.dev) · [GSAP + ScrollTrigger](https://gsap.com) · [Lenis](https://lenis.darkroom.engineering)
