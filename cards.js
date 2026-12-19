/* Carte disegnate in SVG, quattro mazzi: genovesi, francesi, napoletane, piacentine.
   Gli id dei semi restano C, Q, F, P (cuori/coppe, quadri/denari, fiori/bastoni, picche/spade).
   Espone window.CardArt. */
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

// ---- semi italiani: coppe, denari, bastoni, spade (disegni a colori) ----
const ITA = {
  C: `<path d="M-.33-.38H.33C.33-.02.13.06.06.1V.27C.06.33.22.36.27.44H-.27C-.22.36-.06.33-.06.27V.1C-.13.06-.33-.02-.33-.38Z" fill="${GOLD}" stroke="#8a1222" stroke-width=".045"/><ellipse cx="0" cy="-.38" rx=".33" ry=".08" fill="${RED}" stroke="#8a1222" stroke-width=".04"/><path d="M-.26-.2H.26" stroke="${RED}" stroke-width=".05"/>`,
  Q: `<circle r=".45" fill="${GOLD}" stroke="#8a5d08" stroke-width=".045"/><circle r=".31" fill="none" stroke="${RED}" stroke-width=".06"/><path d="M0-.2L.06-.06L.2 0L.06.06L0 .2L-.06.06L-.2 0L-.06-.06Z" fill="${RED}"/>`,
  F: `<g transform="rotate(32)"><path d="M-.1-.5C.06-.52.13-.42.11-.32L.07.45C.07.51-.07.51-.07.45L-.13-.32C-.15-.42-.13-.49-.1-.5Z" fill="#8a5426" stroke="#3b2414" stroke-width=".04"/><path d="M.1-.18l.14-.07-.02.13zM-.12.02l-.14-.07.02.13zM.09.2l.14-.07-.02.13z" fill="#2f7d3a" stroke="#1d4d24" stroke-width=".02"/></g>`,
  P: `<g transform="rotate(-32)"><path d="M0-.52L.07-.4V.2H-.07V-.4Z" fill="#c9d3dc" stroke="${BLUE}" stroke-width=".035"/><path d="M0-.4V.18" stroke="${BLUE}" stroke-width=".02"/><rect x="-.21" y=".19" width=".42" height=".07" rx=".03" fill="${GOLD}" stroke="#8a5d08" stroke-width=".02"/><rect x="-.045" y=".26" width=".09" height=".17" fill="${RED}"/><circle cy=".47" r=".055" fill="${GOLD}"/></g>`
};
// ---- figure intere (un solo verso) per i mazzi italiani ----
const legs = (c1, c2) => `<path d="M24 86L22 106H33L35 88ZM48 86L50 106H39L37 88Z" fill="${c1}" ${LINE}/><path d="M18 106H35V110H16ZM54 106H37V110H56Z" fill="#3b2414"/><path d="M20 58C18 70 18 80 22 90H50C54 80 54 70 52 58Z" fill="${c2}" ${LINE}/>`;
const FULLFIG = {
  R: legs(BLUE, RED) + `<path d="M14 62C10 80 10 96 12 104H60C62 96 62 80 58 62Z" fill="${RED}" ${LINE}/><path d="M36 62V104" stroke="${GOLD}" stroke-width="3"/><path d="M14 80H58" stroke="${GOLD}" stroke-width="2.5"/><use href="#bu-R" x="0" y="6" width="72" height="56"/>`,
  C: `<path d="M64 74C72 80 70 92 66 100" stroke="#3b2414" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M20 92V108M28 94V108M50 94V108M58 92V108" stroke="#6b3b1a" stroke-width="5" stroke-linecap="round"/>
  <path d="M18 108h5M26 108h5M48 108h5M56 108h5" stroke="${INK}" stroke-width="3"/>
  <ellipse cx="40" cy="82" rx="26" ry="13" fill="#8a5426" ${LINE}/>
  <path d="M20 80C12 70 10 58 13 50L6 45C3 41 6 37 11 39L23 44C28 52 29 64 31 74Z" fill="#8a5426" ${LINE}/>
  <path d="M14 48C18 56 20 66 24 76" stroke="#3b2414" stroke-width="3" fill="none"/>
  <circle cx="10.5" cy="42" r="1.3" fill="${INK}"/><path d="M8 40L18 50" stroke="${GOLD}" stroke-width="1.2"/>
  <path d="M30 66H58V86H30Z" fill="${RED}" ${LINE}/><path d="M30 82H58" stroke="${GOLD}" stroke-width="2"/>
  <use href="#bu-C" x="10" y="12" width="64" height="50"/>`,
  F: legs(RED, GOLD) + `<path d="M16 60C14 72 16 82 20 90H52C56 82 58 72 56 60Z" fill="${GOLD}" ${LINE}/><path d="M20 76H52" stroke="${BLUE}" stroke-width="3"/><use href="#bu-F" x="0" y="6" width="72" height="56"/>`
};
// busto del cavaliere: elmo con pennacchio
BUST.C = robe(BLUE, GOLD, RED) + face(`<path d="M28.6 25C27.5 17 44.5 17 43.6 25L43 28C41 21 31 21 29 28Z" fill="#3b2414" ${LINE}/>`) + `<path d="M27 19C27 8 45 8 45 19L45 21H27Z" fill="#b9c2cc" ${LINE}/><path d="M36 9C40 0 50 2 52 -1C50 8 44 10 37 11Z" fill="${RED}" ${LINE}/>`;

const DECKS = {
  genovesi: { name: 'Genovesi', ita: false, idx: ['A', '2', '3', '4', '5', '6', '7', 'F', 'D', 'R'], back: ['#8e1b24', '#a8262f'],
    fig: ['Fante', 'Donna', 'Re'], bust: ['F', 'D', 'R'] },
  francesi: { name: 'Francesi', ita: false, idx: ['A', '2', '3', '4', '5', '6', '7', 'J', 'Q', 'K'], back: ['#1f3f8a', '#2b55b0'],
    fig: ['Fante', 'Donna', 'Re'], bust: ['F', 'D', 'R'], alt: true },
  napoletane: { name: 'Napoletane', ita: true, idx: ['1', '2', '3', '4', '5', '6', '7', 'F', 'C', 'R'], back: ['#1f4fa3', '#e9eef7'],
    fig: ['Fante', 'Cavallo', 'Re'], bust: ['F', 'C', 'R'] },
  piacentine: { name: 'Piacentine', ita: true, idx: ['A', '2', '3', '4', '5', '6', '7', 'F', 'C', 'R'], back: ['#2f6b3a', '#3f8a4c'],
    fig: ['Fante', 'Cavallo', 'Re'], bust: ['F', 'C', 'R'], frame: true }
};
const SNAME = { fr: { C: 'cuori', Q: 'quadri', F: 'fiori', P: 'picche' }, it: { C: 'coppe', Q: 'denari', F: 'bastoni', P: 'spade' } };
const SSYM = { C: '♥\uFE0E', Q: '♦\uFE0E', F: '♣\uFE0E', P: '♠\uFE0E' };
let D = DECKS.genovesi;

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
const ALT = { R: robe(BLUE, RED, GOLD) , D: robe(RED, GOLD, BLUE), F: robe('#2f7d3a', RED, GOLD) };
const altBust = k => BUST[k].replace(robe(k === 'R' ? RED : k === 'D' ? BLUE : GOLD, k === 'R' ? GOLD : k === 'D' ? RED : BLUE, k === 'R' ? BLUE : k === 'D' ? GOLD : RED), ALT[k]);
defs.innerHTML = '<defs>' +
  Object.entries(SUIT).map(([s, p]) => `<symbol id="su${s}" viewBox="-.5 -.5 1 1" overflow="visible">${p}</symbol>`).join('') +
  Object.entries(ITA).map(([s, p]) => `<symbol id="si${s}" viewBox="-.5 -.5 1 1" overflow="visible">${p}</symbol>`).join('') +
  Object.entries(BUST).map(([k, p]) => `<symbol id="bu${k}" viewBox="0 0 72 56">${p}</symbol><symbol id="bu-${k}" viewBox="0 0 72 56" overflow="visible">${p}</symbol>`).join('') +
  ['R', 'D', 'F'].map(k => `<symbol id="ba${k}" viewBox="0 0 72 56">${altBust(k)}</symbol>`).join('') +
  Object.entries(FULLFIG).map(([k, p]) => `<symbol id="ff${k}" viewBox="0 0 72 112" overflow="visible">${p}</symbol>`).join('') +
  '</defs>';
document.body.prepend(defs);

const pip = (s, x, y, size, flip) =>
  `<use href="#${D.ita ? 'si' : 'su'}${s}" x="${x - size / 2}" y="${y - size / 2}" width="${size}" height="${size}"${flip ? ` transform="rotate(180 ${x} ${y})"` : ''}/>`;

function svg(c, matta) {
  const col = D.ita ? INK : (c.s === 'C' || c.s === 'Q' ? RED : INK);
  const ix = D.idx[c.v - 1];
  const idx = `<text x="10" y="19" text-anchor="middle" font-size="16" font-weight="800" font-family="Rubik,system-ui,sans-serif">${ix}</text>${pip(c.s, 10, 28, D.ita ? 12 : 10)}`;
  let body = '';
  if (c.v === 1) {
    body = D.ita ? `<circle cx="50" cy="70" r="30" fill="none" stroke="${GOLD}" stroke-width="1.5" opacity=".7"/>${pip(c.s, 50, 70, 50)}`
      : `<circle cx="50" cy="70" r="27" fill="none" stroke="${col}" stroke-width="1.2" opacity=".5"/><circle cx="50" cy="70" r="23" fill="none" stroke="${GOLD}" stroke-width="1.5"/>${pip(c.s, 50, 70, 36)}`;
  } else if (c.v <= 7) {
    body = PIPS[c.v].map(([x, y]) => pip(c.s, x, y, D.ita ? 24 : 21, !D.ita && y > 72)).join('');
  } else if (D.ita) {
    const k = D.bust[c.v - 8];
    const fr = D.frame ? `<rect x="17" y="13" width="66" height="114" rx="3" fill="#fbf1d6" stroke="${INK}" stroke-width="1.4"/><rect x="20" y="16" width="60" height="108" rx="2" fill="none" stroke="${RED}" stroke-width=".8"/>` : '';
    body = `${fr}<use href="#ff${k}" x="${D.frame ? 22 : 16}" y="${D.frame ? 17 : 12}" width="${D.frame ? 56 : 66}" height="${D.frame ? 88 : 102}"/>${pip(c.s, 68, D.frame ? 112 : 118, 18)}`;
  } else {
    const k = D.bust[c.v - 8], sym = (D.alt ? 'ba' : 'bu') + k;
    body = `<rect x="17" y="13" width="66" height="114" rx="4" fill="#fff8e8" stroke="${INK}" stroke-width="1"/>
      <use href="#${sym}" x="18" y="14" width="64" height="56"/>
      <use href="#${sym}" x="18" y="14" width="64" height="56" transform="rotate(180 50 70)"/>
      <path d="M17 70H83" stroke="${INK}" stroke-width=".8"/>
      ${pip(c.s, 26, 23, 11)}${pip(c.s, 74, 117, 11, true)}`;
  }
  const star = matta ? `<path d="M88 6l1.8 3.9 4.2.5-3.1 2.9.8 4.2-3.7-2.1-3.7 2.1.8-4.2-3.1-2.9 4.2-.5z" fill="${GOLD}" stroke="#8a6410" stroke-width=".6"/>` : '';
  const br = D.ita ? '' : `<g transform="rotate(180 50 70)">${idx}</g>`;
  return `<svg viewBox="0 0 100 140" fill="${col}" aria-hidden="true">
    <rect x=".5" y=".5" width="99" height="139" rx="9" fill="#fffdf6" stroke="#cfc6b0"/>
    ${idx}${br}${body}${star}</svg>`;
}
const back = () => `<svg viewBox="0 0 100 140" aria-hidden="true"><rect x=".5" y=".5" width="99" height="139" rx="9" fill="#fffdf6" stroke="#cfc6b0"/><rect x="7" y="7" width="86" height="126" rx="5" style="fill:var(--b1)"/><rect x="7" y="7" width="86" height="126" rx="5" fill="url(#backPat)"/><path d="M50 50L64 70L50 90L36 70Z" fill="#f2c14e" opacity=".9"/></svg>`;

function setDeck(name) {
  D = DECKS[name] || DECKS.genovesi;
  const r = document.documentElement.style;
  r.setProperty('--b1', D.back[0]); r.setProperty('--b2', D.back[1]);
  const pat = document.getElementById('backPat');
  if (!pat) {
    defs.querySelector('defs').insertAdjacentHTML('beforeend', '<pattern id="backPat" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="12" style="fill:var(--b2)"/></pattern>');
  }
}
setDeck('genovesi');
const suitName = s => SNAME[D.ita ? 'it' : 'fr'][s];
const label = c => D.ita ? `${D.idx[c.v - 1]} di ${suitName(c.s)}` : D.idx[c.v - 1] + SSYM[c.s];
const cardName = c => `${['Asso', 'Due', 'Tre', 'Quattro', 'Cinque', 'Sei', 'Sette', ...D.fig][c.v - 1]} di ${suitName(c.s)}`;
const figNames = () => D.fig;
const short = c => D.ita ? D.idx[c.v - 1] : D.idx[c.v - 1] + SSYM[c.s];
window.CardArt = { svg, back, setDeck, label, cardName, suitName, figNames, short, DECKS, deck: () => D, idx: () => D.idx };
}
