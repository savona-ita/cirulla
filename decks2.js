/* Mazzi a tema con semi e figure originali: marinaro, pixel, spaziale, fantasy, cucina, notturno.
   Ogni mazzo si registra con CardArt.addDeck(chiave, impostazioni, simboli SVG). */
{
const A = window.CardArt;
const IDX = ['A', '2', '3', '4', '5', '6', '7', 'F', 'D', 'R'];
const LN = 'stroke="#1d1d1f" stroke-width="1.3" stroke-linejoin="round"';
const sym = (id, vb, body, extra = '') => `<symbol id="${id}" viewBox="${vb}" overflow="visible" ${extra}>${body}</symbol>`;
const S = '-.5 -.5 1 1', F = '0 0 72 112';

// figura generica: gambe, corpo, braccia, testa; i dettagli arrivano da o
const person = o => `
  <path d="M26 92V106M46 92V106" stroke="${o.legs || '#2c3a4d'}" stroke-width="8" stroke-linecap="round"/>
  <path d="M19 107h12M41 107h12" stroke="#1d1d1f" stroke-width="5" stroke-linecap="round"/>
  ${o.back || ''}
  <path d="M12 96C10 74 18 60 36 60C54 60 62 74 60 96Z" fill="${o.body}" ${LN}/>${o.bodyX || ''}
  <path d="M16 68C8 76 8 86 11 91M56 68C64 76 64 86 61 91" stroke="${o.arm || o.body}" stroke-width="8" fill="none" stroke-linecap="round"/>
  <circle cx="11" cy="92" r="4" fill="${o.skin}" ${LN}/><circle cx="61" cy="92" r="4" fill="${o.skin}" ${LN}/>
  <rect x="31" y="50" width="10" height="12" fill="${o.skin}" ${LN}/>
  ${o.hairBack || ''}<circle cx="36" cy="38" r="16" fill="${o.skin}" ${LN}/>${o.hair || ''}
  <circle cx="30.5" cy="38" r="${o.eye || 1.8}" fill="${o.eyeCol || '#1d1d1f'}"/><circle cx="41.5" cy="38" r="${o.eye || 1.8}" fill="${o.eyeCol || '#1d1d1f'}"/>
  ${o.mouth !== undefined ? o.mouth : '<path d="M31 45Q36 49 41 45" stroke="#1d1d1f" stroke-width="1.4" fill="none" stroke-linecap="round"/>'}
  ${o.face || ''}${o.hat || ''}${o.hand || ''}`;
const SK = '#f3c9a5';

// ===== Marinaro ligure =====
{
  const C = { C: '#e0532f', Q: '#c98a12', F: '#7a4a22', P: '#1d3f6e' };
  const suits = {
    C: `<path d="M-.44 0C-.22-.32.18-.32.3 0C.18.32-.22.32-.44 0Z" fill="${C.C}" stroke="#7a2412" stroke-width=".04"/><path d="M.27 0L.5-.24V.24Z" fill="${C.C}" stroke="#7a2412" stroke-width=".04"/><circle cx="-.24" cy="-.05" r=".055" fill="#fff"/><path d="M-.05-.18Q.05 0-.05.18" stroke="#7a2412" stroke-width=".04" fill="none"/>`,
    Q: `<path d="M0 .44L-.44-.04C-.44-.36-.2-.48 0-.48C.2-.48.44-.36.44-.04Z" fill="#f4c24a" stroke="#8a5d08" stroke-width=".04"/><path d="M0 .44L-.3-.36M0 .44L-.1-.46M0 .44L.1-.46M0 .44L.3-.36" stroke="#8a5d08" stroke-width=".035"/><path d="M-.14.44H.14L.1.5H-.1Z" fill="#8a5d08"/>`,
    F: `<circle r=".25" fill="none" stroke="${C.F}" stroke-width=".08"/><circle r=".08" fill="${C.F}"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<g transform="rotate(${a})"><path d="M0-.08V-.42" stroke="${C.F}" stroke-width=".06"/><circle cy="-.45" r=".055" fill="${C.F}"/></g>`).join('')}`,
    P: `<circle cy="-.38" r=".08" fill="none" stroke="${C.P}" stroke-width=".06"/><path d="M0-.3V.4M-.2-.18H.2" stroke="${C.P}" stroke-width=".08" stroke-linecap="round"/><path d="M-.38.1Q-.3.42 0 .42Q.3.42.38.1" stroke="${C.P}" stroke-width=".08" fill="none"/><path d="M-.45.16L-.36.02L-.28.18ZM.45.16L.36.02L.28.18Z" fill="${C.P}"/>`
  };
  const stripes = [66, 74, 82, 90].map(y => `<path d="M13 ${y}H59" stroke="#1d3f6e" stroke-width="3.5"/>`).join('');
  const figs = {
    F: person({ skin: SK, body: '#fff', bodyX: stripes, arm: '#fff', legs: '#1d3f6e',
      hair: '<path d="M21 34C22 22 50 22 51 34C46 30 26 30 21 34Z" fill="#6b3b1a"/>',
      hat: '<path d="M20 28C22 18 50 18 52 28Z" fill="#fff" ' + LN + '/><path d="M20 28H52V31H20Z" fill="#1d3f6e"/>',
      hand: '<path d="M62 92C66 100 60 104 64 110" stroke="#c9a46a" stroke-width="2.5" fill="none"/>' }),
    D: person({ skin: SK, body: '#f2c200', arm: '#f2c200', legs: '#2c3a4d',
      hairBack: '<path d="M18 40C16 56 22 60 26 58L22 40ZM54 40C56 56 50 60 46 58L50 40Z" fill="#8a3b1a"/>',
      hat: '<path d="M16 32C18 18 54 18 56 32L62 36H10Z" fill="#f2c200" ' + LN + '/>',
      bodyX: '<path d="M36 62V96" stroke="#c99a00" stroke-width="1.5"/><circle cx="36" cy="72" r="1.5" fill="#1d1d1f"/><circle cx="36" cy="82" r="1.5" fill="#1d1d1f"/>',
      hand: `<g transform="translate(62 96) rotate(70) scale(18)">${suits.C}</g>` }),
    R: person({ skin: SK, body: '#1d3f6e', arm: '#1d3f6e', legs: '#1d3f6e',
      bodyX: [70, 78, 86].map(y => `<circle cx="31" cy="${y}" r="1.6" fill="#f2c14e"/><circle cx="41" cy="${y}" r="1.6" fill="#f2c14e"/>`).join(''),
      face: '<path d="M21 40C22 56 50 56 51 40C48 48 24 48 21 40Z" fill="#e9e4dc" ' + LN + '/><path d="M30 46Q36 44 42 46" stroke="#1d1d1f" stroke-width="1.3" fill="none"/><path d="M44 47H54V51H44Z" fill="#5b3a1e"/><path d="M54 45V51" stroke="#5b3a1e" stroke-width="3"/>',
      mouth: '',
      hat: '<path d="M18 30C18 16 54 16 54 30Z" fill="#1d3f6e" ' + LN + '/><path d="M16 30H56L52 34H20Z" fill="#1d1d1f"/><g transform="translate(36 23) scale(9)">' + suits.P.replace(/#1d3f6e/g, '#f2c14e') + '</g>' })
  };
  A.addDeck('marinaro', {
    name: 'Marinaro', style: 'm', idx: IDX, colors: C, back: ['#1d3f6e', '#2f6aa8'], flip: false, pipSize: 24,
    names: { C: 'pesci', Q: 'conchiglie', F: 'timoni', P: 'ancore' }, fig: ['Mozzo', 'Pescatrice', 'Capitano'], bust: ['F', 'D', 'R'],
    face: '<rect x=".5" y=".5" width="99" height="139" rx="9" fill="#f5f1e6" stroke="#9db8c9"/><path d="M4 128Q16 122 28 128T52 128T76 128T96 128" stroke="#9db8c9" stroke-width="1.4" fill="none"/><path d="M4 133Q16 127 28 133T52 133T76 133T96 133" stroke="#c9dbe6" stroke-width="1.2" fill="none"/>',
    figBg: '<rect x="17" y="13" width="66" height="104" rx="30" fill="#dfeef5" stroke="#9db8c9"/>'
  }, Object.entries(suits).map(([k, v]) => sym('sm' + k, S, v)).join('') + Object.entries(figs).map(([k, v]) => sym('fm' + k, F, v)).join(''));
}

// ===== Pixel art 8 bit =====
{
  const PAL = { Y: '#ffd23f', S: '#ffc999', K: '#1d1d1f', B: '#7a4522', R: '#e8283c', D: '#2f6bff', O: '#ff8a1f', P: '#ff5fa8', W: '#ffffff', G: '#2fbf4a', H: '#5b3a1e', M: '#c9d3dc', V: '#8a3bff' };
  const px = (rows, col) => rows.map((r, y) => [...r].map((ch, x) => ch === '.' ? '' : `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${ch === 'X' ? col : PAL[ch]}"/>`).join('')).join('');
  const C = { C: '#e8283c', Q: '#ff8a1f', F: '#2fbf4a', P: '#2f6bff' };
  const shapes = {
    C: ['.XX.XX.', 'XWXXXXX', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'],
    Q: ['...X...', '..XWX..', '.XXXXX.', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'],
    F: ['..XXX..', '..XWX..', 'XXXXXXX', 'XWXXXXX', 'XX.X.XX', '...X...', '..XXX..'],
    P: ['...X...', '..XXX..', '.XWXXX.', 'XXXXXXX', 'XXXXXXX', '..XXX..', '..XXX..']
  };
  const figs = {
    R: ['..Y.Y..Y.Y..', '..YYYYYYYY..', '..YRYYYYRY..', '..SSSSSSSS..', '..SKSSSSKS..', '..SSSSSSSS..', '..BBSRRSBB..', '...BBBBBB...',
      '.RRRRRRRRRR.', 'RRRRYRRYRRRR', 'SRRRYRRYRRRS', 'RRRRRRRRRRRR', '.RRRRRRRRRR.', '..DD....DD..', '..DD....DD..', '.KKK....KKK.'],
    D: ['....YYYY....', '...YPYYPY...', '..OOOOOOOO..', '.OOSSSSSSOO.', '.OSKSSSSKSO.', '.OSSSSSSSSO.', '.OSSSPPSSSO.', '.OO.SSSS.OO.',
      '..PPPPPPPP..', '.PPPPPPPPPP.', 'SPPWPPPPWPPS', 'PPPPPPPPPPPP', 'PPPPPPPPPPPP', 'PPPPPPPPPPPP', '..SS....SS..', '..KK....KK..'],
    F: ['...GGGGGG...', '..GGGGGGGG..', '..HSSSSSSH.M', '..SKSSSSKS.M', '..SSSSSSSS.M', '...SSRRSS..M', '...SSSSSS..M', '.GGGGGGGGGYM',
      'GGGGBBGGGGY.', 'SGGGBBGGGS..', 'GGGGGGGGGG..', '.GGGGGGGGG..', '..BB...BB...', '..BB...BB...', '.KKK...KKK..', '............']
  };
  A.addDeck('pixel', {
    name: 'Pixel', style: 'x', idx: IDX, colors: C, back: ['#3b1f7a', '#6a3bd8'], flip: false, pipSize: 22,
    fig: ['Eroe', 'Principessa', 'Re'], bust: ['F', 'D', 'R'], font: "'Press Start 2P',Rubik,monospace",
    face: '<rect x=".5" y=".5" width="99" height="139" rx="4" fill="#f4f4f8" stroke="#1d1d1f" stroke-width="2"/><rect x="4" y="4" width="92" height="132" fill="none" stroke="#c9c9d6" stroke-width="2" stroke-dasharray="4 4"/>',
    figBg: '<rect x="16" y="12" width="68" height="106" fill="#dff3ff" stroke="#1d1d1f" stroke-width="2"/>'
  }, Object.entries(shapes).map(([k, v]) => sym('sx' + k, '0 0 7 7', px(v, C[k]), 'shape-rendering="crispEdges"')).join('') +
     Object.entries(figs).map(([k, v]) => sym('fx' + k, '0 0 12 16', px(v, '#000'), 'shape-rendering="crispEdges"')).join(''));
}

// ===== Spaziale =====
{
  const C = { C: '#ff8a5c', Q: '#ffd23f', F: '#5ee0ff', P: '#e6ecff' };
  const suits = {
    C: `<circle r=".3" fill="#ff8a5c" stroke="#7a2412" stroke-width=".03"/><path d="M-.3-.06Q0 .06.3-.06" stroke="#c84a1f" stroke-width=".05" fill="none"/><ellipse rx=".5" ry=".13" fill="none" stroke="#ffd23f" stroke-width=".06" transform="rotate(-20)"/><path d="M-.3-.1A.3.3 0 0 1 .3-.1" fill="#ff8a5c" transform="rotate(-20)"/>`,
    Q: `<path d="M0-.5L.12-.16H.48L.19.06L.3.42L0 .2L-.3.42L-.19.06L-.48-.16H-.12Z" fill="#ffd23f" stroke="#a86a00" stroke-width=".035"/>`,
    F: `<path d="M.18-.18L-.5.38L-.4.2L-.46.1Z" fill="#5ee0ff" opacity=".5"/><path d="M.12-.06L-.42.46L-.12.0Z" fill="#5ee0ff" opacity=".7"/><circle cx=".2" cy="-.2" r=".2" fill="#bff4ff" stroke="#1f8fb3" stroke-width=".035"/>`,
    P: `<path d="M0-.52C.18-.36.2-.06.16.22H-.16C-.2-.06-.18-.36 0-.52Z" fill="#e6ecff" stroke="#6b7a99" stroke-width=".035"/><circle cy="-.16" r=".07" fill="#5ee0ff" stroke="#6b7a99" stroke-width=".02"/><path d="M-.16.04L-.3.3L-.14.24ZM.16.04L.3.3L.14.24Z" fill="#ff4f5e"/><path d="M-.08.24L0 .5L.08.24Z" fill="#ffb02e"/>`
  };
  const stars = [[12, 40], [86, 30], [20, 100], [80, 104], [50, 128], [90, 70], [8, 70]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? .8 : 1.2}" fill="#fff" opacity=".8"/>`).join('');
  const figs = {
    F: person({ skin: SK, body: '#e6ecff', arm: '#e6ecff', legs: '#c9d3e6',
      bodyX: '<rect x="28" y="70" width="16" height="10" rx="2" fill="#5ee0ff" ' + LN + '/><circle cx="32" cy="75" r="1.5" fill="#ff4f5e"/><circle cx="40" cy="75" r="1.5" fill="#ffd23f"/>',
      hair: '<path d="M22 34C23 24 49 24 50 34Z" fill="#6b3b1a"/>',
      hat: '<circle cx="36" cy="38" r="21" fill="#5ee0ff" opacity=".28" stroke="#e6ecff" stroke-width="3"/><path d="M24 26Q30 20 38 20" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>' }),
    D: person({ skin: '#8fe39a', body: '#8a3bff', arm: '#8a3bff', legs: '#5b22b3', eye: 3.2, eyeCol: '#14101f',
      hair: '<path d="M28 24L22 8M44 24L50 8" stroke="#8fe39a" stroke-width="2.5"/><circle cx="22" cy="7" r="3" fill="#ffd23f"/><circle cx="50" cy="7" r="3" fill="#ffd23f"/>',
      bodyX: '<path d="M14 96L24 64H48L58 96Z" fill="#b48cff" opacity=".5"/><path d="M22 62Q36 72 50 62" stroke="#ffd23f" stroke-width="2" fill="none"/>' }),
    R: person({ skin: '#a9b6d6', body: '#3b1f7a', arm: '#3b1f7a', legs: '#1d1340',
      back: '<path d="M6 100C2 76 12 58 36 56C60 58 70 76 66 100Z" fill="#c8102e" ' + LN + '/>',
      bodyX: '<path d="M22 60L16 48L30 58ZM50 60L56 48L42 58Z" fill="#c8102e" ' + LN + '/><circle cx="36" cy="76" r="4" fill="#ffd23f"/>',
      face: '<path d="M30 49H42" stroke="#1d1d1f" stroke-width="1.3"/>', mouth: '',
      hat: '<path d="M22 24L26 14L31 21L36 10L41 21L46 14L50 24Z" fill="#ffd23f" ' + LN + '/>',
      hand: '<path d="M62 92V56" stroke="#c9d3dc" stroke-width="2.5"/><circle cx="62" cy="52" r="5" fill="#ff8a5c" ' + LN + '/>' })
  };
  A.addDeck('spaziale', {
    name: 'Spaziale', style: 's', idx: IDX, colors: C, back: ['#0b1030', '#22306e'], flip: false,
    names: { C: 'pianeti', Q: 'stelle', F: 'comete', P: 'razzi' }, fig: ['Astronauta', 'Regina aliena', 'Imperatore'], bust: ['F', 'D', 'R'], font: 'Orbitron,Rubik,sans-serif',
    face: `<rect x=".5" y=".5" width="99" height="139" rx="9" fill="url(#gSpace)" stroke="#3b4a8a"/>${stars}`,
    figBg: '<circle cx="50" cy="60" r="34" fill="#22306e" opacity=".6"/>'
  }, '<radialGradient id="gSpace" cx=".5" cy=".35" r=".85"><stop offset="0" stop-color="#26337a"/><stop offset="1" stop-color="#0b1030"/></radialGradient>' +
     Object.entries(suits).map(([k, v]) => sym('ss' + k, S, v)).join('') + Object.entries(figs).map(([k, v]) => sym('fs' + k, F, v)).join(''));
}

// ===== Medievale fantasy =====
{
  const C = { C: '#b0207a', Q: '#c98a12', F: '#2f5aa8', P: '#4b4b55' };
  const suits = {
    C: `<path d="M-.08-.48H.08V-.24C.3-.16.4 0 .38.16C.34.4.16.48 0 .48C-.16.48-.34.4-.38.16C-.4 0-.3-.16-.08-.24Z" fill="#f3e9f7" stroke="#5b0f3d" stroke-width=".04"/><path d="M-.36.1C-.2.04.2.16.36.08C.34.36.14.46 0 .46C-.14.46-.34.36-.36.1Z" fill="#b0207a"/><rect x="-.11" y="-.52" width=".22" height=".07" rx=".02" fill="#7a4522"/><circle cx="-.1" cy=".24" r=".05" fill="#fff" opacity=".7"/>`,
    Q: `<path d="M-.28-.3H.28L.46-.08L0 .48L-.46-.08Z" fill="#f4c24a" stroke="#8a5d08" stroke-width=".04"/><path d="M-.46-.08H.46M-.28-.3L-.12-.08L0 .48L.12-.08L.28-.3M-.12-.08L0-.3L.12-.08" stroke="#8a5d08" stroke-width=".03" fill="none"/>`,
    F: `<path d="M-.4-.42H.4V0C.4.26.2.42 0 .5C-.2.42-.4.26-.4 0Z" fill="#2f5aa8" stroke="#13244a" stroke-width=".045"/><path d="M0-.36V.4M-.32-.06H.32" stroke="#f2c14e" stroke-width=".09"/>`,
    P: `<path d="M0-.52L.07-.42V.14H-.07V-.42Z" fill="#d7dde4" stroke="#2a2a33" stroke-width=".03"/><path d="M-.24.14H.24V.21H-.24Z" fill="#c98a12"/><rect x="-.04" y=".21" width=".08" height=".2" fill="#5b3a1e"/><circle cy=".45" r=".06" fill="#c98a12"/>`
  };
  const figs = {
    F: person({ skin: SK, body: '#9aa6b5', arm: '#9aa6b5', legs: '#6b7787',
      bodyX: '<path d="M14 76H58" stroke="#6b7787" stroke-width="2"/><path d="M36 62V96" stroke="#6b7787" stroke-width="2"/>',
      hat: '<path d="M19 40C18 18 54 18 53 40H48C48 28 24 28 24 40Z" fill="#9aa6b5" ' + LN + '/><path d="M36 20C40 8 52 6 56 2C54 12 46 18 38 22Z" fill="#c8102e" ' + LN + '/>',
      hand: `<g transform="translate(62 82) scale(30)">${suits.P}</g>` }),
    D: person({ skin: SK, body: '#5b22b3', arm: '#5b22b3', legs: '#3b1670',
      hairBack: '<path d="M19 38C16 58 22 64 28 62L24 38ZM53 38C56 58 50 64 44 62L48 38Z" fill="#e9e4dc"/>',
      hat: '<path d="M16 30L36 -6L56 30Z" fill="#5b22b3" ' + LN + '/><path d="M12 30H60L56 34H16Z" fill="#3b1670"/><path d="M33 12l1.2 2.6 2.8.3-2.1 1.9.6 2.8-2.5-1.4-2.5 1.4.6-2.8-2.1-1.9 2.8-.3z" fill="#ffd23f"/>',
      bodyX: '<path d="M18 96L30 62H42L54 96Z" fill="#8a3bff" opacity=".45"/>',
      hand: '<path d="M62 96V50" stroke="#7a4522" stroke-width="2.5"/><circle cx="62" cy="47" r="5" fill="#5ee0ff" ' + LN + '/>' }),
    R: person({ skin: '#7cc576', body: '#c8102e', arm: '#7cc576', legs: '#2f6b3a',
      back: '<path d="M14 70L-4 50L4 76L-2 84ZM58 70L76 50L68 76L74 84Z" fill="#2f6b3a" ' + LN + '/>',
      bodyX: '<path d="M30 62L36 72L42 62" fill="#ffd23f"/>', eyeCol: '#c8102e',
      face: '<path d="M30 46L33 44L36 46L39 44L42 46" stroke="#1d1d1f" stroke-width="1.2" fill="none"/>', mouth: '',
      hat: '<path d="M24 26L18 14L26 22ZM48 26L54 14L46 22Z" fill="#e9e4dc" ' + LN + '/><path d="M26 24L29 15L33 21L36 12L39 21L43 15L46 24Z" fill="#ffd23f" ' + LN + '/>' })
  };
  A.addDeck('fantasy', {
    name: 'Fantasy', style: 'y', idx: IDX, colors: C, back: ['#3b2414', '#5b3a1e'], flip: false,
    names: { C: 'pozioni', Q: 'gemme', F: 'scudi', P: 'spade' }, fig: ['Cavaliere', 'Maga', 'Re drago'], bust: ['F', 'D', 'R'], font: 'Cinzel,Georgia,serif',
    face: '<rect x=".5" y=".5" width="99" height="139" rx="9" fill="url(#gParch)" stroke="#8a6a3a"/><rect x="4" y="4" width="92" height="132" rx="6" fill="none" stroke="#b89a64" stroke-width=".8"/>',
    figBg: '<path d="M18 116V40Q18 14 50 14Q82 14 82 40V116Z" fill="#efe0bd" stroke="#8a6a3a"/>'
  }, '<radialGradient id="gParch" cx=".5" cy=".45" r=".8"><stop offset="0" stop-color="#fbf1d6"/><stop offset="1" stop-color="#e6cf9c"/></radialGradient>' +
     Object.entries(suits).map(([k, v]) => sym('sy' + k, S, v)).join('') + Object.entries(figs).map(([k, v]) => sym('fy' + k, F, v)).join(''));
}

// ===== Cucina italiana =====
{
  const C = { C: '#d62828', Q: '#b8741a', F: '#2e8b3a', P: '#6b1f3a' };
  const suits = {
    C: `<circle cy=".06" r=".4" fill="#e63b2e" stroke="#7a1410" stroke-width=".04"/><path d="M0-.32L.08-.2L.24-.26L.14-.12L.26-.02L.06-.08L0 .04L-.06-.08L-.26-.02L-.14-.12L-.24-.26L-.08-.2Z" fill="#2e8b3a"/><ellipse cx="-.18" cy=".06" rx=".07" ry=".12" fill="#fff" opacity=".45"/>`,
    Q: `<rect x="-.44" y="-.34" width=".88" height=".68" rx=".16" fill="#e8b45a" stroke="#8a5212" stroke-width=".04"/>${[[-.22, -.14], [.02, -.16], [.24, -.12], [-.12, .1], [.14, .12], [-.28, .16]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".05" fill="#b8741a"/>`).join('')}<path d="M.3-.2L.34-.24" stroke="#2e8b3a" stroke-width=".05"/>`,
    F: `<path d="M0 .46C-.42.2-.38-.3 0-.48C.38-.3.42.2 0 .46Z" fill="#3fa34d" stroke="#1d5a26" stroke-width=".04"/><path d="M0 .44V-.4M0-.1L-.18-.24M0 .1L.18-.04M0 .2L-.16.1" stroke="#1d5a26" stroke-width=".035"/>`,
    P: `<path d="M-.26-.48H.26C.28-.16.16.02 0 .04C-.16.02-.28-.16-.26-.48Z" fill="#f4eef2" stroke="#4a1428" stroke-width=".035"/><path d="M-.25-.28H.25C.22-.08.12.0 0 .0C-.12.0-.22-.08-.25-.28Z" fill="#7a1f3a"/><path d="M0 .04V.4M-.18.44H.18" stroke="#4a1428" stroke-width=".05" stroke-linecap="round"/>`
  };
  const apron = '<path d="M24 66H48V96H24Z" fill="#fff" ' + LN + '/><path d="M24 66L18 60M48 66L54 60" stroke="#fff" stroke-width="2"/>';
  const figs = {
    F: person({ skin: SK, body: '#2e8b3a', arm: '#fff', legs: '#2c3a4d', bodyX: apron,
      hair: '<path d="M22 34C23 25 49 25 50 34Z" fill="#3b2414"/>',
      hat: '<path d="M22 28C20 16 52 16 50 28Z" fill="#fff" ' + LN + '/>',
      hand: '<path d="M62 92V64" stroke="#b8741a" stroke-width="3"/><ellipse cx="62" cy="60" rx="5" ry="6" fill="#b8741a" ' + LN + '/>' }),
    D: person({ skin: SK, body: '#d62828', arm: '#fff', legs: '#2c3a4d', bodyX: apron + '<path d="M28 76H44M28 84H44" stroke="#d62828" stroke-width="1" stroke-dasharray="2 2"/>',
      hairBack: '<path d="M20 40C18 52 22 56 26 54ZM52 40C54 52 50 56 46 54Z" fill="#3b2414"/>',
      hat: '<path d="M19 32C18 18 54 18 53 32C46 26 26 26 19 32Z" fill="#d62828" ' + LN + '/><circle cx="24" cy="24" r="1.5" fill="#fff"/><circle cx="34" cy="21" r="1.5" fill="#fff"/><circle cx="44" cy="22" r="1.5" fill="#fff"/>',
      hand: '<path d="M54 98L70 86" stroke="#c9a46a" stroke-width="6" stroke-linecap="round"/><path d="M52 100L56 96M68 88L72 84" stroke="#8a5212" stroke-width="3" stroke-linecap="round"/>' }),
    R: person({ skin: SK, body: '#fff', arm: '#fff', legs: '#2c3a4d',
      bodyX: [70, 78, 86].map(y => `<circle cx="31" cy="${y}" r="1.4" fill="#1d1d1f"/><circle cx="41" cy="${y}" r="1.4" fill="#1d1d1f"/>`).join('') + '<path d="M26 62L36 70L46 62" fill="#d62828"/>',
      face: '<path d="M26 46C30 42 34 44 36 46C38 44 42 42 46 46C42 48 38 47 36 46C34 47 30 48 26 46Z" fill="#3b2414"/>', mouth: '',
      hat: '<path d="M22 28H50V34H22Z" fill="#fff" ' + LN + '/><path d="M22 28C14 24 16 4 26 8C28 -2 44 -2 46 8C56 4 58 24 50 28Z" fill="#fff" ' + LN + '/>',
      hand: `<g transform="translate(62 90) scale(22)">${suits.Q}</g>` })
  };
  A.addDeck('cucina', {
    name: 'Cucina', style: 'k', idx: IDX, colors: C, back: ['#d62828', '#ffffff'], flip: false,
    names: { C: 'pomodori', Q: 'focacce', F: 'basilico', P: 'vino' }, fig: ['Aiuto cuoco', 'Cuoca', 'Chef'], bust: ['F', 'D', 'R'], font: 'Fredoka,Rubik,sans-serif',
    face: '<rect x=".5" y=".5" width="99" height="139" rx="9" fill="#fffdf6" stroke="#d9a3a3"/><rect x="1" y="1" width="98" height="5" rx="2" fill="url(#gCheck)"/><rect x="1" y="134" width="98" height="5" rx="2" fill="url(#gCheck)"/>',
    figBg: '<rect x="17" y="13" width="66" height="104" rx="10" fill="#fff1e6" stroke="#e8b4a0"/>'
  }, '<pattern id="gCheck" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fff"/><rect width="3" height="3" fill="#d62828"/><rect x="3" y="3" width="3" height="3" fill="#d62828"/></pattern>' +
     Object.entries(suits).map(([k, v]) => sym('sk' + k, S, v)).join('') + Object.entries(figs).map(([k, v]) => sym('fk' + k, F, v)).join(''));
}

// ===== Notturno al neon =====
{
  const C = { C: '#ff4f8b', Q: '#ffd23f', F: '#3dffb5', P: '#4fc3ff' };
  const neon = (d, col) => `<g filter="url(#glow)"><path d="${d}" fill="none" stroke="${col}" stroke-width=".085" stroke-linejoin="round"/></g>`;
  const suits = {
    C: neon('M0 .42C-.9-.1-.5-.72 0-.28C.5-.72.9-.1 0 .42Z', C.C),
    Q: neon('M0-.48L.36 0L0 .48L-.36 0Z', C.Q),
    F: `<g filter="url(#glow)" fill="none" stroke="${C.F}" stroke-width=".08"><circle cy="-.24" r=".18"/><circle cx="-.24" cy=".08" r=".18"/><circle cx=".24" cy=".08" r=".18"/><path d="M0 .1V.46M-.14.46H.14"/></g>`,
    P: neon('M0-.48C-.85.04-.44.56-.05.2L-.13.46H.13L.05.2C.44.56.85.04 0-.48Z', C.P)
  };
  const L = 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
  const head = `<circle cx="36" cy="40" r="14" ${L}/><path d="M31 39h.1M41 39h.1" ${L} stroke-width="3.4"/><path d="M14 104C14 76 22 62 36 62C50 62 58 76 58 104" ${L}/>`;
  const figs = {
    F: `<g filter="url(#glowF)">${head}<path d="M31 46Q36 50 41 46" ${L}/><path d="M20 30C22 18 50 18 52 30H20Z" ${L}/><path d="M52 30L62 32" ${L}/></g>`,
    D: `<g filter="url(#glowF)">${head}<path d="M31 46Q36 50 41 46" ${L}/><path d="M22 40C18 56 22 62 28 60M50 40C54 56 50 62 44 60" ${L}/><path d="M28 24L32 18L36 23L40 18L44 24" ${L}/><path d="M22 104L28 74H44L50 104" ${L}/></g>`,
    R: `<g filter="url(#glowF)">${head}<path d="M26 48C28 58 44 58 46 48" ${L}/><path d="M24 26L26 14L31 21L36 11L41 21L46 14L48 26Z" ${L}/><path d="M36 62V104M24 80H48" ${L}/></g>`
  };
  A.addDeck('notturno', {
    name: 'Notturno', style: 'n', idx: IDX, colors: C, back: ['#0b0d16', '#1b1f33'], flip: true, font: 'Audiowide,Orbitron,Rubik,sans-serif',
    fig: ['Fante', 'Donna', 'Re'], bust: ['F', 'D', 'R'],
    face: '<rect x=".5" y=".5" width="99" height="139" rx="9" fill="#11131c" stroke="#2a2f45"/><rect x="4" y="4" width="92" height="132" rx="6" fill="none" stroke="#2a2f45"/>',
    figBg: '<rect x="17" y="13" width="66" height="104" rx="8" fill="#161a28" stroke="#2a2f45"/>'
  }, '<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation=".04" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
     '<filter id="glowF" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
     Object.entries(suits).map(([k, v]) => sym('sn' + k, S, v)).join('') + Object.entries(figs).map(([k, v]) => sym('fn' + k, F, v)).join(''));
}
}
