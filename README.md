# chudejsem. — music · web · visuals

**Live: https://chudej21.github.io/creative-studio-demo/** — nasazuje se automaticky při každém pushi do `main` (`.github/workflows/deploy.yml`).

Osobní web: hudba (saurus21), weby a vizuály – převlečený do retro operačního systému **chudejsem 98** (šedá 3D okna, modré lišty, tyrkysová plocha, nabídka Start a hlavní panel s hodinami).

## Spuštění

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # produkční build do dist/ (relativní cesty – funguje i na GitHub Pages)
```

## Jak to funguje

1. **BIOS** – černá obrazovka s výpisem; libovolná klávesa / klik = start se zvukem, „bez zvuku“ = potichu.
2. **Úvodní obrazovka** s točící se deskou.
3. **Plocha** – ikony (dvojklik otevře, na mobilu stačí ťuknout), okna jdou přesouvat za lištu, zvětšit dvojklikem, zmenšit do lišty a měnit jim velikost v pravém dolním rohu. Na mobilu jsou okna přes celou obrazovku.

## Okna (aplikace)

| Route | Okno | Soubor |
|---|---|---|
| `#/` | Vítejte – rozcestník, tipy | `src/apps/welcome.js` |
| `#/music` | Hudba – průzkumník s tracklistem | `src/apps/music.js` |
| `#/player` | Přehrávač – LCD displej, vizualizér, hlasitost | `src/apps/mediaplayer.js` |
| `#/web` | Průvodce tvorbou webu (4 kroky) + projekty | `src/apps/web.js` |
| `#/photos` | Fotky – náhledy a prohlížeč | `src/apps/photos.js` |
| `#/about` | Vlastnosti systému – o mně, služby, nástroje | `src/apps/about.js` |
| `#/contact` | Nová zpráva – otevře e-mail (**doplň vlastní e-mail a sítě**) | `src/apps/contact.js` |
| – | Koš (easter egg) | `src/apps/trash.js` |

Adresa v prohlížeči sleduje okno v popředí, takže jde poslat odkaz třeba přímo na `#/music`.

## Kód

| Co | Soubor |
|---|---|
| BIOS, plocha, nabídka Start, hodiny, routy | `src/main.js` |
| Správce oken (fokus, tažení, minimalizace, dialogy) | `src/wm.js` |
| Přehrávání + napojení ovládání (`data-eng-*`) | `src/audio.js`, `src/player.js` |
| Pixelové ikony (inline SVG) | `src/icons.js` |
| Vzhled (3D okraje přes `box-shadow` tokeny) | `src/style.css` |

## Hudba

Tracky jsou v `public/audio/*.mp3`. Nový track = přidej mp3 a řádek do `TRACKS` v `src/audio.js`
(název, soubor, fotka obalu). Délky se načtou automaticky.

## Fotky

`public/photos/*.jpg` – vlastní fotky + `cover-*.jpg` a `banner.jpg` z YouTube kanálu SAURUS21. Zmenšené na max. 1400 px a **bez EXIF/GPS metadat**.

## Stack

[Vite](https://vite.dev) · vanilla JS · Web Audio API · písmo VT323 (BIOS a LCD)
