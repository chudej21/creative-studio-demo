// Pixelové ikony 32×32 v duchu starých systémů. Všechny jsou inline SVG,
// takže se nic nenačítá a ostré hrany drží i na retina displejích.
const s = (body) => `<svg class="ic" viewBox="0 0 32 32" aria-hidden="true" shape-rendering="crispEdges">${body}</svg>`;

const page = `<path fill="#000" d="M6 2h14l6 6v22H6z"/><path fill="#fff" d="M7 3h12v6h6v20H7z"/><path fill="#c0c0c0" d="M20 4l4 4h-4z"/>`;
const folder = `<path fill="#000" d="M2 7h11l2 2h15v18H2z"/><path fill="#ffe27a" d="M3 8h9l2 2h15v16H3z"/><path fill="#c69a12" d="M3 12h26v1H3z"/><path fill="#fff6c4" d="M3 13h26v1H3z"/>`;

export const IC = {
  computer: s(`<path fill="#000" d="M4 3h24v19H4z"/><path fill="#dcdcdc" d="M5 4h22v17H5z"/><path fill="#fff" d="M5 4h22v1H5zM5 4h1v17H5z"/><path fill="#000" d="M8 7h16v11H8z"/><path fill="#008080" d="M9 8h14v9H9z"/><path fill="#7fe0e0" d="M10 9h5v1h-5z"/><path fill="#808080" d="M11 22h10v2H11z"/><path fill="#000" d="M3 25h26v5H3z"/><path fill="#c0c0c0" d="M4 26h24v3H4z"/><path fill="#808080" d="M6 27h20v1H6z"/>`),
  folder: s(folder),
  music: s(`${folder}<path fill="#000080" d="M17 15h10v3h-8v8h-2zM25 18h2v6h-2z"/><circle cx="15" cy="26" r="3" fill="#000080"/><circle cx="23" cy="24" r="3" fill="#000080"/>`),
  note: s(`<path fill="#000080" d="M12 5h14v4H14v14h-2zM24 9h2v12h-2z"/><circle cx="9" cy="24" r="4" fill="#000080"/><circle cx="21" cy="22" r="4" fill="#000080"/>`),
  doc: s(`${page}<path fill="#808080" d="M9 12h13v1H9zM9 15h13v1H9zM9 18h13v1H9zM9 21h9v1H9z"/>`),
  mail: s(`<path fill="#000" d="M2 7h28v19H2z"/><path fill="#fff" d="M3 8h26v17H3z"/><path fill="#c0c0c0" d="M3 24h26v1H3z"/><path fill="none" stroke="#000080" stroke-width="1.5" shape-rendering="auto" d="M3 8l13 10L29 8"/><path fill="#d22" d="M23 10h4v5h-4z"/>`),
  globe: s(`<circle cx="16" cy="16" r="13" fill="#000"/><circle cx="16" cy="16" r="12" fill="#2a6fdb"/><path fill="#2fb34a" d="M9 8h6v3h3v4h-4v3h-3v-3H7v-4h2zM19 17h5v3h-1v4h-3v-3h-1z"/><path fill="#9fd0ff" d="M8 13h1v1H8zM20 7h3v1h-3z"/>`),
  photos: s(`<path fill="#000" d="M3 5h26v22H3z"/><path fill="#fff" d="M4 6h24v20H4z"/><path fill="#7ec8ff" d="M6 8h20v14H6z"/><path fill="#ffd23a" d="M20 10h3v3h-3z"/><path fill="#2a8a3a" d="M6 22v-3l5-5 5 5 3-3 7 6v0z"/>`),
  player: s(`<circle cx="16" cy="16" r="13" fill="#000"/><circle cx="16" cy="16" r="12" fill="#dcdce8"/><circle cx="16" cy="16" r="9" fill="none" stroke="#a6c8ff" stroke-width="3"/><circle cx="16" cy="16" r="9" fill="none" stroke="#ffc0e0" stroke-width="1" stroke-dasharray="6 10"/><circle cx="16" cy="16" r="4" fill="#fff" stroke="#000"/><circle cx="16" cy="16" r="1.5" fill="#000"/>`),
  user: s(`<path fill="#000" d="M2 6h28v20H2z"/><path fill="#ffffe1" d="M3 7h26v18H3z"/><path fill="#000080" d="M3 7h26v3H3z"/><path fill="#808080" d="M6 13h8v9H6z"/><path fill="#f2c79b" d="M8 14h4v4H8z"/><path fill="#000080" d="M7 18h6v4H7z"/><path fill="#808080" d="M17 14h9v1h-9zM17 17h9v1h-9zM17 20h6v1h-6z"/>`),
  trash: s(`<path fill="#000" d="M12 3h8v1h-8zM12 4h1v3h-1zM19 4h1v3h-1zM6 7h20v3H6z"/><path fill="#c0c0c0" d="M13 4h6v3h-6zM7 8h18v1H7z"/><path fill="#000" d="M8 10h16l-2 19H10z"/><path fill="#e8e8e8" d="M9 11h14l-2 17H11z"/><path fill="#808080" d="M12 13h1v13h-1zM15.5 13h1v13h-1zM19 13h1v13h-1z"/>`),
  exe: s(`<path fill="#000" d="M3 6h26v20H3z"/><path fill="#c0c0c0" d="M4 7h24v18H4z"/><path fill="#000080" d="M4 7h24v3H4z"/><path fill="#fff" d="M6 12h20v11H6z"/><path fill="#808080" d="M8 14h10v1H8zM8 17h14v1H8zM8 20h7v1H8z"/>`),
  zip: s(`<path fill="#000" d="M4 6h24v22H4z"/><path fill="#9aa7d6" d="M5 7h22v20H5z"/><path fill="#000" d="M15 7h2v2h-2zM15 11h2v2h-2zM15 15h2v2h-2z"/><path fill="#fff" d="M15 9h2v2h-2zM15 13h2v2h-2z"/><path fill="#000" d="M12 18h8v7h-8z"/><path fill="#c0c0c0" d="M13 19h6v5h-6z"/>`),
  font: s(`${page}<path fill="#000080" d="M10 25l5-13h2l5 13h-3l-1-3h-4l-1 3zM14 19.5h4l-2-5z"/>`),
  mp3: s(`${page}<path fill="#000080" d="M13 11h9v3h-7v8h-2zM20 14h2v6h-2z"/><circle cx="11.5" cy="23" r="2.5" fill="#000080"/><circle cx="18.5" cy="21" r="2.5" fill="#000080"/>`),
  speaker: s(`<path fill="#000" d="M4 12h6l8-7v22l-8-7H4z"/><path fill="#c0c0c0" d="M5 13h5l7-6v18l-7-6H5z"/><path fill="none" stroke="#000" stroke-width="2" shape-rendering="auto" d="M21 11c2 3 2 7 0 10M24 8c4 5 4 11 0 16"/>`),
  bulb: s(`<circle cx="16" cy="12" r="8" fill="#000"/><circle cx="16" cy="12" r="7" fill="#ffef5c"/><path fill="#fff" d="M12 8h2v2h-2z"/><path fill="#000" d="M12 19h8v8h-8z"/><path fill="#c0c0c0" d="M13 20h6v2h-6zM13 23h6v2h-6z"/><path fill="#000" d="M14 27h4v2h-4z"/>`),
  power: s(`<circle cx="16" cy="16" r="13" fill="#000"/><circle cx="16" cy="16" r="12" fill="#c0c0c0"/><path fill="none" stroke="#c00" stroke-width="3" shape-rendering="auto" d="M11 10a8 8 0 1 0 10 0"/><path fill="#c00" d="M14.5 5h3v11h-3z"/>`),
  error: s(`<circle cx="16" cy="16" r="13" fill="#000"/><circle cx="16" cy="16" r="12" fill="#e01b1b"/><path stroke="#fff" stroke-width="3.5" shape-rendering="auto" d="M11 11l10 10M21 11L11 21"/>`),
  info: s(`<circle cx="16" cy="16" r="13" fill="#000"/><circle cx="16" cy="16" r="12" fill="#1a54c4"/><path fill="#fff" d="M14 7h4v4h-4zM13 13h5v10h2v2h-7v-2h2v-8h-2z"/>`),
  warn: s(`<path fill="#000" d="M16 2L30 28H2z"/><path fill="#ffd400" d="M16 5L28 27H4z"/><path fill="#000" d="M14.5 11h3v9h-3zM14.5 22h3v3h-3z"/>`),
  start: s(`<circle cx="16" cy="16" r="14" fill="#111"/><circle cx="16" cy="16" r="11" fill="none" stroke="#3a3a3a"/><circle cx="16" cy="16" r="8" fill="none" stroke="#3a3a3a"/><path fill="none" stroke="#8aa8ff" stroke-width="1.5" shape-rendering="auto" d="M6 11a11 11 0 0 1 6-6"/><circle cx="16" cy="16" r="5" fill="#e0442a"/><circle cx="16" cy="16" r="1.5" fill="#fff"/>`),
};
