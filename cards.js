/* Carte in stile genovese disegnate in SVG: semi francesi, figure a doppia testa
   (Re, Donna, Fante), indici A–7, F, D, R. Espone window.CardArt. */
{
const NS = 'http://www.w3.org/2000/svg';
const SUIT = {
  C: '<path d="M0 .48C-.95-.08-.55-.78 0-.3C.55-.78.95-.08 0 .48Z"/>',
  Q: '<path d="M0-.56L.42 0L0 .56L-.42 0Z"/>',
  P: '<path d="M0-.56C-.95.02-.5.62-.06.22L-.17.56H.17L.06.22C.5.62.95.02 0-.56Z"/>',
  F: '<circle cx="0" cy="-.27" r=".22"/><circle cx="-.26" cy=".08" r=".22"/><circle cx=".26" cy=".08" r=".22"/><path d="M-.05 0L-.16.56H.16L.05 0Z"/>'
};
const INK = '#1d1d1f', RED = '#c41a2e', GOLD = '#e9b425', BLUE = '#1f4fa3', SKIN = '#f6d7b8';
const LINE = `stroke="${INK}" stroke-width=".7" stroke-linejoin="round"`;
const face = (hair) => `
  <rect x="32" y="29" width="8" height="9" fill="${SKIN}" ${LINE}/>
  <ellipse cx="36" cy="24" rx="7.3" ry="8.8" fill="${SKIN}" ${LINE}/>
  ${hair}
  <circle cx="33.4" cy="23" r=".95" fill="${INK}"/><circle cx="38.6" cy="23" r=".95" fill="${INK}"/>
  <path d="M34 28.4Q36 29.6 38 28.4" fill="none" stroke="${RED}" stroke-width=".9"/>`;
const robe = (main, collar, trim) => `
  <path d="M3 56C5 44 17 38 28 36.5H44C55 38 67 44 69 56Z" fill="${main}" ${LINE}/>
  <path d="M12 56C14 47 20 42 28 40M60 56C58 47 52 42 44 40" fill="none" stroke="${trim}" stroke-width="2.2"/>
  <path d="M27 36.5L36 47L45 36.5Z" fill="${collar}" ${LINE}/>
  <path d="M36 47V56" stroke="${trim}" stroke-width="3"/>`;
const BUST = {
  // Re: corona, barba, scettro
  R: robe(RED, GOLD, BLUE) + `
  <path d="M60 18L55 56" stroke="${GOLD}" stroke-width="2.4"/><circle cx="60.3" cy="16.5" r="3" fill="${GOLD}" ${LINE}/>` +
  face(`<path d="M28.6 21C28 15 44 15 43.4 21L44.5 30C42 24 30 24 27.5 30Z" fill="#7a4522" ${LINE}/>
  <path d="M29.5 27C30 37 42 37 42.5 27C40 31 32 31 29.5 27Z" fill="#7a4522" ${LINE}/>`) + `
  <path d="M27.5 17L29 6L32.5 12L36 3.5L39.5 12L43 6L44.5 17Z" fill="${GOLD}" ${LINE}/>
  <circle cx="36" cy="14" r="1.3" fill="${RED}"/>`,
  // Donna: capelli biondi, diadema, fiore
  D: robe(BLUE, RED, GOLD) + `
  <path d="M15 47L19 36" stroke="#2f7d3a" stroke-width="1.4"/><circle cx="19.5" cy="34.5" r="3.4" fill="${RED}" ${LINE}/><circle cx="19.5" cy="34.5" r="1.2" fill="${GOLD}"/>` +
  face(`<path d="M27.5 27C25 11 47 11 44.5 27L47.5 38L42.5 31C44.5 17 27.5 17 29.5 31L24.5 38Z" fill="#e0a526" ${LINE}/>`) + `
  <path d="M29.5 15.5L32.5 10.5L36 14L39.5 10.5L42.5 15.5Z" fill="${GOLD}" ${LINE}/>`,
  // Fante: berretto con piuma, alabarda
  F: robe(GOLD, BLUE, RED) + `
  <path d="M61 10L58 56" stroke="#7a4522" stroke-width="1.8"/><path d="M57 9L61 2L65 9L61 13Z" fill="#b9c2cc" ${LINE}/>` +
  face(`<path d="M28.4 25C27.5 17 44.5 17 43.6 25L43 29C41 21 31 21 29 29Z" fill="#3b2414" ${LINE}/>`) + `
  <path d="M26 18C27.5 8 44.5 8 46 18Z" fill="${BLUE}" ${LINE}/>
  <path d="M44 13C52 3 59 6 63 3C60 12 51 15 45 16Z" fill="${RED}" ${LINE}/>`
};
const IDX = ['A', '2', '3', '4', '5', '6', '7', 'F', 'D', 'R'];
const PIPS = {
  1: [], 2: [[50, 32], [50, 108]], 3: [[50, 30], [50, 70], [50, 110]],
  4: [[33, 32], [67, 32], [33, 108], [67, 108]],
  5: [[33, 32], [67, 32], [50, 70], [33, 108], [67, 108]],
  6: [[33, 32], [67, 32], [33, 70], [67, 70], [33, 108], [67, 108]],
  7: [[33, 32], [67, 32], [50, 51], [33, 70], [67, 70], [33, 108], [67, 108]]
};

// definizioni condivise, inserite una volta nel documento
const defs = document.createElementNS(NS, 'svg');
defs.setAttribute('width', '0'); defs.setAttribute('height', '0'); defs.style.position = 'absolute';
defs.innerHTML = '<defs>' +
  Object.entries(SUIT).map(([s, p]) => `<symbol id="su${s}" viewBox="-.5 -.5 1 1" overflow="visible">${p}</symbol>`).join('') +
  Object.entries(BUST).map(([k, p]) => `<symbol id="bu${k}" viewBox="0 0 72 56">${p}</symbol>`).join('') +
  `<pattern id="backPat" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="#8e1b24"/><rect width="6" height="12" fill="#a8262f"/></pattern>` +
  '</defs>';
document.body.prepend(defs);

const pip = (s, x, y, size, flip) =>
  `<use href="#su${s}" x="${x - size / 2}" y="${y - size / 2}" width="${size}" height="${size}"${flip ? ` transform="rotate(180 ${x} ${y})"` : ''}/>`;

function svg(c, matta) {
  const col = c.s === 'C' || c.s === 'Q' ? RED : INK;
  const idx = `<text x="10" y="19" text-anchor="middle" font-size="16" font-weight="800" font-family="Rubik,system-ui,sans-serif">${IDX[c.v - 1]}</text>${pip(c.s, 10, 28, 10)}`;
  let body = '';
  if (c.v === 1) {
    body = `<circle cx="50" cy="70" r="27" fill="none" stroke="${col}" stroke-width="1.2" opacity=".5"/><circle cx="50" cy="70" r="23" fill="none" stroke="${GOLD}" stroke-width="1.5"/>${pip(c.s, 50, 70, 36)}`;
  } else if (c.v <= 7) {
    body = PIPS[c.v].map(([x, y]) => pip(c.s, x, y, 21, y > 72)).join('');
  } else {
    const k = IDX[c.v - 1];
    body = `<rect x="17" y="13" width="66" height="114" rx="4" fill="#fff8e8" stroke="${INK}" stroke-width="1"/>
      <use href="#bu${k}" x="18" y="14" width="64" height="56"/>
      <use href="#bu${k}" x="18" y="14" width="64" height="56" transform="rotate(180 50 70)"/>
      <path d="M17 70H83" stroke="${INK}" stroke-width=".8"/>
      ${pip(c.s, 26, 23, 11)}${pip(c.s, 74, 117, 11, true)}`;
  }
  const star = matta ? `<path d="M88 6l1.8 3.9 4.2.5-3.1 2.9.8 4.2-3.7-2.1-3.7 2.1.8-4.2-3.1-2.9 4.2-.5z" fill="${GOLD}" stroke="#8a6410" stroke-width=".6"/>` : '';
  return `<svg viewBox="0 0 100 140" fill="${col}" aria-hidden="true">
    <rect x=".5" y=".5" width="99" height="139" rx="9" fill="#fffdf6" stroke="#cfc6b0"/>
    ${idx}<g transform="rotate(180 50 70)">${idx}</g>${body}${star}</svg>`;
}
const back = () => `<svg viewBox="0 0 100 140" aria-hidden="true"><rect x=".5" y=".5" width="99" height="139" rx="9" fill="#fffdf6" stroke="#cfc6b0"/><rect x="7" y="7" width="86" height="126" rx="5" fill="url(#backPat)"/><path d="M50 50L64 70L50 90L36 70Z" fill="#f2c14e" opacity=".9"/></svg>`;

window.CardArt = { svg, back, IDX };
}
