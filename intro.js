/* Pagina d'apertura: due manifesti illustrati, uno per gioco. Disegni SVG originali.
   Espone window.Intro. */
{
const box = document.getElementById('intro');
const card = (s, n) => `<div class="card">${CardArt.svg({ s, n })}</div>`;
const fan = cs => `<div class="ifan" aria-hidden="true">${cs.map(([s, n], i) => `<div style="--i:${i - (cs.length - 1) / 2}">${card(s, n)}</div>`).join('')}</div>`;
const INK = '#2b1a2e';

// casette liguri: colore, tetto e persiane verdi
const house = (x, w, h, c) => {
  let win = '';
  const cols = Math.floor(w / 17), gx = w / cols;
  for (let r = 0; r * 22 + 34 < h; r++) for (let k = 0; k < cols; k++) {
    const wx = x + gx * (k + .5), wy = 200 - h + 12 + r * 22, lit = (r * 3 + k * 5 + w) % 7 === 0;
    win += `<path d="M${wx - 3} ${wy}h6v11h-6z" fill="${lit ? '#ffe59a' : '#4a2f45'}"/><path d="M${wx - 6} ${wy}h3v11h-3zM${wx + 3} ${wy}h3v11h-3z" fill="#2f7a55"/>`;
  }
  return `<path d="M${x} 200V${200 - h}h${w}V200z" fill="${c}"/><path d="M${x - 2} ${200 - h}l5-8h${w - 6}l5 8z" fill="#8c3b3b"/><path d="M${x + w - 5} ${200 - h}h5V200h-5z" fill="#2b1a2e" opacity=".14"/>${win}`;
};
const HOUSES = `<svg class="ihouses" viewBox="0 0 330 200" preserveAspectRatio="xMinYMax meet" aria-hidden="true">
  <path d="M0 200V70Q60 28 130 62T270 120Q310 140 330 200Z" fill="#7b4a6b"/><path d="M0 200V105Q80 70 160 110T330 200Z" fill="#5f3a5c"/>
  <path d="M58 60h7V34l4-7l4 7v26h7v18H58z" fill="#e9b98a"/><path d="M69 27v-8M66 22h6" stroke="${INK}" stroke-width="1.5"/>
  ${house(0, 36, 112, '#e8a33d')}${house(36, 34, 128, '#d9694f')}${house(70, 38, 104, '#f2c879')}${house(108, 34, 118, '#e58e73')}${house(142, 36, 92, '#f0b14a')}${house(178, 32, 76, '#cf5b52')}${house(210, 30, 58, '#f4d6a0')}
</svg>`;
// il fascio di luce è un disegno a parte: così lo muove la scheda grafica, senza ridisegnare la Lanterna a ogni fotogramma
const BEAM = `<svg class="ilanterna ibeam" viewBox="0 0 160 420" aria-hidden="true">
  <defs><linearGradient id="iBeamL" x1="1" x2="0"><stop offset="0" stop-color="#fff3b8" stop-opacity=".85"/><stop offset="1" stop-color="#fff3b8" stop-opacity="0"/></linearGradient><linearGradient id="iBeam" x1="0" x2="1"><stop offset="0" stop-color="#fff3b8" stop-opacity=".85"/><stop offset="1" stop-color="#fff3b8" stop-opacity="0"/></linearGradient></defs>
  <path d="M80 47L-300 -10V104Z" fill="url(#iBeamL)"/><path d="M80 47L460 -10V104Z" fill="url(#iBeam)"/>
</svg>`;
const LANTERNA = `<svg class="ilanterna" viewBox="0 0 160 420" aria-hidden="true">
  <path d="M0 420Q8 366 40 356L62 340H112L132 360Q156 372 160 420Z" fill="#4c3149"/><path d="M30 420Q44 384 70 380T132 392L144 420Z" fill="#6b4663"/>
  <path d="M46 346L52 214H108L114 346Z" fill="#f3dcb4"/><path d="M92 214H108L114 346H95Z" fill="#cfa57f"/>
  <path d="M42 214v-12h76v12zM46 202v-8h68v8z" fill="#e2bd8f"/><path d="M42 202h76" stroke="${INK}" stroke-width="2"/>
  <path d="M58 194L62 86H98L102 194Z" fill="#f3dcb4"/><path d="M88 86H98L102 194H90Z" fill="#cfa57f"/>
  <path d="M54 86v-9h52v9zM58 77v-6h44v6z" fill="#e2bd8f"/>
  <path d="M66 71V32H94V71Z" fill="#fff3b8"/><path d="M66 32V71M75 32V71M85 32V71M94 32V71M66 51H94" stroke="${INK}" stroke-width="2"/>
  <path d="M62 32Q64 14 80 12Q96 14 98 32Z" fill="#b8433f"/><circle cx="80" cy="9" r="4" fill="#f2c14e"/><path d="M80 5V-8" stroke="${INK}" stroke-width="2"/>
  <path d="M74 240h12v16H74zM74 280h12v16H74zM75 112h10v14H75zM75 150h10v14H75z" fill="#5a3b50"/>
  <path d="M66 312l14-5l14 5v14q-4 10-14 14q-10-4-14-14z" fill="#fff"/><path d="M77 309h6v29h-6zM66 318h28v6H66z" fill="#c8102e"/>
</svg>`;
const BOAT = `<svg class="iboat" viewBox="0 0 120 90" aria-hidden="true"><path d="M58 6V66" stroke="${INK}" stroke-width="3"/><path d="M62 8Q100 36 104 60H62Z" fill="#fff4dc"/><path d="M54 18Q34 42 26 60H54Z" fill="#e2574c"/><path d="M8 66H114Q104 86 84 86H34Q14 84 8 66Z" fill="#1f5f7a"/><path d="M8 66H114L111 72H11Z" fill="#fff4dc"/></svg>`;

const CROWN = `<svg class="icrown" viewBox="0 0 300 250" aria-hidden="true">
  <defs><linearGradient id="iGold" x1="0" x2="1"><stop offset="0" stop-color="#ffe48a"/><stop offset=".5" stop-color="#f2b632"/><stop offset="1" stop-color="#c47a12"/></linearGradient></defs>
  <path d="M52 176Q40 92 150 66Q260 92 248 176Z" fill="#5a0c25"/><path d="M96 170Q92 104 150 72Q208 104 204 170" fill="#7d1535"/>
  <path d="M40 176L18 74L84 122L104 40L150 104L196 40L216 122L282 74L260 176Z" fill="url(#iGold)" stroke="#6b3a06" stroke-width="4" stroke-linejoin="round"/>
  <path d="M40 176L18 74L84 122L60 176Z" fill="#fff" opacity=".22"/><path d="M196 40L216 122L282 74L260 176H226Z" fill="#6b3a06" opacity=".16"/>
  <path d="M150 104V60M138 72H162" stroke="#f2b632" stroke-width="10" stroke-linecap="round"/><circle cx="150" cy="52" r="8" fill="#ffe48a" stroke="#6b3a06" stroke-width="3"/>
  ${[[18, 70], [104, 36], [196, 36], [282, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#fff4dc" stroke="#6b3a06" stroke-width="3.5"/><circle cx="${x - 4}" cy="${y - 4}" r="4" fill="#fff"/>`).join('')}
  <path d="M34 172Q150 200 266 172L262 206Q150 234 38 206Z" fill="url(#iGold)" stroke="#6b3a06" stroke-width="4" stroke-linejoin="round"/>
  <path d="M150 192l15 13l-15 14l-15-14z" fill="#d11f3a" stroke="#6b3a06" stroke-width="3"/><path d="M150 192l15 13h-30z" fill="#fff" opacity=".35"/>
  <ellipse cx="94" cy="199" rx="11" ry="8" fill="#1f8a5b" stroke="#6b3a06" stroke-width="3"/><ellipse cx="206" cy="199" rx="11" ry="8" fill="#1f8a5b" stroke="#6b3a06" stroke-width="3"/><circle cx="58" cy="191" r="6" fill="#2f6fd0" stroke="#6b3a06" stroke-width="3"/><circle cx="242" cy="191" r="6" fill="#2f6fd0" stroke="#6b3a06" stroke-width="3"/>
  <path d="M36 204Q150 232 264 204L268 226Q150 256 32 226Z" fill="#fff8ea" stroke="#6b3a06" stroke-width="3"/>${[60, 96, 132, 168, 204, 240].map((x, i) => `<path d="M${x} ${[219, 226, 229, 229, 226, 219][i]}l4 10h-8z" fill="${INK}"/>`).join('')}
</svg><svg class="icrown ispark" viewBox="0 0 300 250" aria-hidden="true"><g fill="#fffbe0"><path d="M70 20l4 12l12 4l-12 4l-4 12l-4-12l-12-4l12-4z"/><path d="M238 8l3 9l9 3l-9 3l-3 9l-3-9l-9-3l9-3z"/><path d="M290 130l3 8l8 3l-8 3l-3 8l-3-8l-8-3l8-3z"/></g>
</svg>`;
const curtain = side => `<svg class="icurt ${side}" viewBox="0 0 100 400" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H100Q96 170 34 250Q62 320 52 400H0Z" fill="#b01a36"/><path d="M18 0Q22 150 8 250V400H0V0ZM52 0Q56 160 22 246L14 250Q42 150 38 0ZM84 0Q82 160 30 248Q66 150 70 0Z" fill="#7a0d26"/><path d="M28 258Q46 320 40 400H26Q30 320 18 262Z" fill="#7a0d26"/><path d="M0 238Q26 260 42 240L38 262Q20 274 0 260Z" fill="#f2b632"/></svg>`;

function poster(k, title, text, state, art, cards) {
  return `<button class="iposter i-${k}" data-enter="${k}">${art}${fan(cards)}<span class="itxt"><b>${title}</b><span>${text}</span><em>${state || 'Gioca'}</em></span></button>`;
}
function render(state) {
  box.innerHTML = `<h1 class="ihead">A che gioco giochiamo?</h1><div class="iposters">
    ${poster('cirulla', 'Cirulla', 'La scopa genovese, con il 15 e l’asso che piglia tutto', state.cirulla,
      `<i class="isun"></i><i class="isea"></i>${HOUSES}${BOAT}${BEAM}${LANTERNA}`, [['F', 1], ['P', 13], ['Q', 7], ['C', 11], ['P', 5]])}
    ${poster('king', 'King', 'Tredici smazzate: prima si evita, poi si prende', state.king,
      `<i class="irays"></i><i class="ifloor"></i>${curtain('l')}${curtain('r')}${CROWN}`, [['P', 12], ['Q', 8], ['C', 13], ['F', 11], ['P', 1]])}</div>`;
}
window.Intro = {
  open: () => !box.hidden,
  show(state) { render(state); box.hidden = false; },
  hide() { box.hidden = true; box.innerHTML = ''; }
};
}
