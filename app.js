{
const E = window.Cirulla;
const $ = id => document.getElementById(id);
const KEY = 'cirulla-v1';
let st = null;                 // stato della partita (JSON puro)
let prefs = { mode: 1, matta: 'C', target: 51, deck: 'genovesi', sound: 'all', level: 'normale', bg: '', rules: null, game: 'cirulla', kingRules: null };
const RULE_DEF = () => ({ presa: 'uguale', asso: true, ultimaScopa: false, capotto: true, capotun: false, bussa: 'manuale' });
const rules = () => Object.assign(RULE_DEF(), prefs.rules || {});
const engineRules = () => { const r = rules(); return { presa: r.presa, asso: r.asso, ultimaScopa: r.ultimaScopa, capotto: r.capotto, capotun: r.capotun }; };
// sfondo: quello del mazzo, a meno che il giocatore ne abbia scelto un altro
function applyBg() { document.documentElement.dataset.bg = CardArt.DECKS[prefs.bg] ? prefs.bg : (CardArt.DECKS[prefs.deck] ? prefs.deck : 'genovesi'); }
// ---------- statistiche (salvate a parte, sopravvivono alle nuove partite) ----------
const SKEY = 'cirulla-stats';
const LEVEL_NAME = { facile: 'Facile', normale: 'Normale', difficile: 'Difficile' };
const blankStats = () => ({ played: 0, won: 0, hands: 0, scope: 0, bussate: 0, bussPts: 0, capotti: 0, bestHand: 0, streak: 0, bestStreak: 0,
  lv: { facile: [0, 0], normale: [0, 0], difficile: [0, 0] }, md: { 1: [0, 0], 2: [0, 0] } });
let stats = blankStats();
try { stats = Object.assign(blankStats(), JSON.parse(localStorage.getItem(SKEY)) || {}); } catch (e) {}
function saveStats() { try { localStorage.setItem(SKEY, JSON.stringify(stats)); } catch (e) {} }
const ui = { sel: null, pick: [], anim: null, timer: null, pre: null, preOn: false, moving: false };

const SEATS2 = ['Tu', 'Computer'];
const SEATS4 = ['Tu', 'Est', 'Compagno', 'Ovest'];
const seatName = s => (st.n === 4 ? SEATS4 : SEATS2)[s];
const teamNames = () => st.n === 4 ? ['Noi', 'Loro'] : ['Tu', 'Computer'];
const lab = c => CardArt.label(c) + (c.pv ? ` (vale ${CardArt.idx()[c.pv - 1]})` : '');
const nCards = n => n === 1 ? '1 carta' : n + ' carte', nScope = n => n === 1 ? '1 scopa' : n + ' scope';
const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

function cardHTML(c, cls = '', tag = 'div', attrs = '') {
  const name = CardArt.cardName(c);
  if (cls.includes('mini')) return `<div class="card mini open-mini" aria-label="${name}">${CardArt.mini(c)}</div>`;
  const pv = c.pv ? `<span class="pv">vale ${CardArt.idx()[c.pv - 1]}</span>` : '';
  return `<${tag} class="card ${cls}" ${attrs} aria-label="${name}${c.pv ? ', vale ' + c.pv : ''}">${CardArt.svg(c, st && E.isMatta(st, c))}${pv}</${tag}>`;
}
const backHTML = cls => cls.includes('mini') ? `<div class="card back ${cls}"></div>` : `<div class="card ${cls}">${CardArt.back()}</div>`;

function save() {
  try { localStorage.setItem(KEY, JSON.stringify({ st, prefs })); } catch (e) {}
}
function load() {
  const hd = window.claude?.hot?.data;
  if (hd && hd.st) return hd;
  try { const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
}
window.claude?.hot?.snapshot?.(() => ({ st, prefs }));

// ---------- disegno ----------
function seatHTML(seat) {
  const h = st.hand, cards = h.hands[seat].slice();
  if (ui.anim && ui.anim.seat === seat) {
    const i = cards.findIndex(c => c.id === ui.anim.card.id);
    if (i >= 0) cards.splice(i, 1);
  }
  const minis = cards.map(c => h.revealed[c.id] ? cardHTML(c, 'mini') : backHTML('mini')).join('');
  const t = seat % 2;
  const stTxt = st.n === 4 ? '' : `<div class="st">${nCards(h.piles[t].length)} · ${nScope(h.scope[t])}</div>`;
  return `<div class="nm">${seatName(seat)}${seat === st.dealer ? ' <span class="dl" title="Dà le carte">M</span>' : ''}</div><div class="minis">${minis}</div>${stTxt}`;
}

function render() {
  if (!st) return;
  const h = st.hand, tn = teamNames();
  $('score').innerHTML = [0, 1].map(t => `<span class="pill ${t === 0 ? 'us' : ''}"><small>${tn[t]}</small>${st.score[t]}</span>`).join('') + `<span class="pill"><small>a</small>${st.target}</span>`;
  const four = st.n === 4;
  $('mid').className = four ? '' : 'two';
  $('left').hidden = $('right').hidden = !four;
  const topSeat = four ? 2 : 1;
  const turn = st.phase === 'play' ? (ui.anim ? ui.anim.seat : h.turn) : -1;
  $('top').innerHTML = seatHTML(topSeat);
  $('top').classList.toggle('turn', turn === topSeat);
  if (four) {
    $('right').innerHTML = seatHTML(1); $('right').classList.toggle('turn', turn === 1);
    $('left').innerHTML = seatHTML(3); $('left').classList.toggle('turn', turn === 3);
  }
  // tavola
  const myTurn = st.phase === 'play' && h.turn === 0 && !ui.anim && !ui.pre;
  const selCard = myTurn && ui.sel ? h.hands[0].find(x => x.id === ui.sel) : null;
  const opts = selCard ? E.options(st, selCard) : [];
  const comp = compatible(opts);
  const can = new Set(comp.flatMap(o => o.ids));
  let tbl;
  if (ui.pre) {
    tbl = ui.pre.map(c => cardHTML(c, ui.preOn ? 'take' : '', 'div', `data-t="${c.id}"`)).join('');
  } else if (ui.anim) {
    const take = new Set(ui.anim.ids);
    tbl = h.table.map(c => cardHTML(c, take.has(c.id) ? 'take' : '', 'div', `data-t="${c.id}"`)).join('') +
      cardHTML(ui.anim.card, 'inc', 'div', `data-t="${ui.anim.card.id}"`);
  } else {
    tbl = h.table.map(c => {
      let k = '';
      if (selCard && opts.length) k = ui.pick.includes(c.id) ? 'take' : can.has(c.id) ? 'can' : 'no';
      return cardHTML(c, k, 'button', `data-t="${c.id}" ${selCard && can.has(c.id) ? '' : 'tabindex="-1"'}`);
    }).join('');
  }
  $('table').innerHTML = tbl || '<div class="empty">Tavola vuota</div>';
  $('table').classList.toggle('drop', !!selCard && !opts.length);
  fitTable();
  $('deckN').textContent = h.deck.length;
  $('deck').classList.toggle('empty', !h.deck.length);
  $('deck').title = `${h.deck.length} carte ancora da distribuire`;
  $('lastBtn').disabled = !h.lastTake;
  // mia mano
  const mine = h.hands[0].filter(c => !(ui.anim && ui.anim.seat === 0 && ui.anim.card.id === c.id));
  $('hand').innerHTML = mine.map(c => cardHTML(c, 'hand' + (ui.sel === c.id ? ' sel' : '') + (h.revealed[c.id] ? ' open' : ''), 'button', `data-id="${c.id}" ${myTurn ? '' : 'disabled'}`)).join('');
  const open = mine.some(c => h.revealed[c.id]);
  $('mine').classList.toggle('open', open);
  $('openTag').hidden = !open;
  $('mine').classList.toggle('turn', turn === 0);
  const np = h.piles[0].length;
  const mySt = [...(st.dealer === 0 ? ['dai tu le carte'] : []), np === 1 ? '1 carta presa' : `${np} carte prese`, nScope(h.scope[0])];
  if (h.buone[0]) mySt.push(`bussate +${h.buone[0]}`);
  if (four) mySt.push(`avversari: ${nCards(h.piles[1].length)}, ${nScope(h.scope[1])}`);
  $('mineSt').textContent = mySt.join(' · ');
  // azioni
  // con la bussata automatica il pulsante serve solo per una buona distribuita prima di cambiare regola
  let act = myTurn && !ui.moving && (st.manual !== false || h.pending) && E.canKnock(st, 0) ? `<button class="chip knockBtn" data-knock="1">${FIST}Bussa</button>` : '';
  if (selCard) {
    if (!opts.length) act += `<span class="hint">Niente da prendere: tocca la tavola per calare ${lab(selCard)}</span>`;
    else {
      const exact = comp.find(o => sameSet(o.ids, ui.pick));
      if (exact) act += `<button class="chip" data-go="1">${optLabel(exact)}</button><span class="hint">oppure tocca altre carte</span>`;
      else act += `<span class="hint">Tocca le carte da prendere in tavola</span>`;
    }
  } else if (myTurn) act += '<span class="hint">Tocca una carta da giocare</span>';
  $('actions').innerHTML = act;
}

const sameSet = (a, b) => a.length === b.length && a.every(x => b.includes(x));
function compatible(opts) { return opts.filter(o => ui.pick.every(id => o.ids.includes(id))); }

function optLabel(o) {
  const cs = o.ids.map(id => st.hand.table.find(c => c.id === id)).map(lab);
  if (o.kind === 'asso') return 'L’asso prende tutto';
  if (o.kind === '15') return `Fai 15 con ${cs.join(' + ')}`;
  return `Prendi ${cs.join(' + ')}`;
}

// le carte in tavola diventano le più grandi che ci stanno
function fitTable() {
  const t = $('table'), n = t.querySelectorAll('.card').length;
  if (!n) return;
  const W = t.clientWidth - 20, H = t.clientHeight - 20, g = 8;
  let best = 40;
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols);
    const w = Math.min((W - g * (cols - 1)) / cols, (H - g * (rows - 1)) / rows / 1.4);
    if (w > best) best = w;
  }
  t.style.setProperty('--tw', Math.floor(Math.min(best, 118)) + 'px');
}
const tableRO = new ResizeObserver(fitTable);
tableRO.observe($('table'));

function showLast() {
  const m = st && st.hand.lastTake;
  if (!m) return;
  const who = m.seat === 0 ? 'Hai preso' : `${esc(seatName(m.seat))} ha preso`;
  if (m.kind === 'tavola') return openPanel(`<h2>Ultima presa</h2><p>Le quattro carte in tavola all’inizio facevano ${m.sum}: ${m.seat === 0 ? 'le hai prese tu' : esc(seatName(m.seat)) + ' le ha prese'}, perché ${m.seat === 0 ? 'davi' : 'dava'} le carte, e ${m.scope === 2 ? 'sono due scope' : 'è scopa'}.</p>
    <div class="last">${m.taken.map(c => cardHTML(c)).join('')}</div><button class="big" data-act="close">Torna al gioco</button>`);
  const how = m.kind === 'asso' ? 'con l’asso che piglia tutto' : m.kind === '15' ? 'facendo 15' : '';
  openPanel(`<h2>Ultima presa</h2><p>${who} ${how} giocando ${lab(m.card)}${m.scopa ? ', ed è scopa' : ''}.</p>
    <div class="last">${cardHTML(m.card, 'played')}${m.taken.map(c => cardHTML(c)).join('')}</div>
    <p class="muted">La carta bordata è quella giocata.</p><button class="big" data-act="close">Torna al gioco</button>`);
}

function setInfo(html) { $("info").innerHTML = `<span>${html}</span>`; }

function describe(mv) {
  const me = mv.seat === 0, who = esc(seatName(mv.seat));
  let s = me ? `Hai giocato ${lab(mv.card)}` : `${who} gioca ${lab(mv.card)}`;
  const pr = me ? 'prendi' : 'prende';
  if (mv.taken.length) s += mv.kind === 'asso' ? ` e ${pr} tutto` : ` e ${pr} ${mv.taken.map(lab).join(' ')}`;
  if (mv.kind === '15') s += ' (15)';
  if (mv.scopa) s += ' · <b>Scopa!</b>';
  else if (mv.last && mv.taken.length && !st.hand.table.length) s += ' (ultima carta, niente scopa)';
  return s;
}

let toastQ = [], toastOn = false;
function toast(msg) { toastQ.push(msg); if (!toastOn) nextToast(); }
function nextToast() {
  const m = toastQ.shift();
  if (!m) { toastOn = false; return; }
  toastOn = true;
  const d = document.createElement('div');
  d.className = 'toast'; d.innerHTML = m;
  document.body.appendChild(d);
  setTimeout(() => { d.remove(); nextToast(); }, 1900);
}

function drainEvents() {
  for (const e of st.events) {
    const k = e.kind === 'decino' ? 'il decino' : 'la bàrsega';
    if (e.type === 'persa') toast(`Non hai bussato: ${k} persa (${e.pts} punti)`);
    else if (e.type === 'buona' && e.seat !== 0) { knockFx(e.seat); toast(`${esc(seatName(e.seat))} ha ${k} (+${e.pts}): ${e.cards.map(lab).join(' ')}`); }
    else if (e.type === 'monte') toast('Due assi in tavola: carte a monte e nuova distribuzione');
    else if (e.type === 'deal') toast('Nuove carte');
  }
  st.events = [];
}

// ---------- bussata: una mano che fa toc toc toc ----------
function audio() { Sfx.unlock(); }
function tocSound() { Sfx.play('knock'); }
const SK = 'fill="#f6d7b8" stroke="#14110f" stroke-width="2.2" stroke-linejoin="round"';
const FIST = `<svg viewBox="0 0 120 100" aria-hidden="true">
  <rect x="2" y="30" width="30" height="42" rx="3" fill="#1f4fa3" stroke="#14110f" stroke-width="2.2"/>
  <path d="M5 36h24M5 66h24" stroke="#e9b425" stroke-width="3.5"/>
  <rect x="26" y="24" width="62" height="56" rx="20" ${SK}/>
  ${[0, 1, 2, 3].map(i => `<rect x="68" y="${26 + i * 13}" width="38" height="15" rx="7.5" ${SK}/>`).join('')}
  <rect x="44" y="18" width="50" height="16" rx="8" ${SK} transform="rotate(-6 69 26)"/>
  <path d="M100 30v2M100 43v2M100 56v2M100 69v2" stroke="#c98f6a" stroke-width="3" stroke-linecap="round"/>
</svg>`;
function knockFx(seat, el) {
  const box = el || (seat === 0 ? $('table') : seatEl(seat));
  const r = box.getBoundingClientRect();
  const d = document.createElement('div');
  d.className = 'knock';
  d.innerHTML = FIST + '<span class="toc">toc</span>';
  const size = seat === 0 ? 120 : 76;
  d.style.width = size + 'px';
  d.style.left = (r.left + r.width / 2 - size / 2) + 'px';
  d.style.top = (r.top + r.height / 2 - size * .6) + 'px';
  document.body.appendChild(d);
  const fist = d.querySelector('svg'), toc = d.querySelector('.toc');
  if (RM) { setTimeout(() => d.remove(), 900); [0, 1, 2].forEach(i => setTimeout(tocSound, i * 260)); return; }
  d.animate([{ opacity: 0, transform: 'translateY(-24px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: EASE_OUT });
  const up = 'rotate(-28deg) translate(-4px,-14px)';
  fist.animate([
    { transform: up, offset: 0 }, { transform: 'none', offset: .12, easing: 'ease-in' }, { transform: up, offset: .26 },
    { transform: 'none', offset: .40, easing: 'ease-in' }, { transform: up, offset: .54 },
    { transform: 'none', offset: .68, easing: 'ease-in' }, { transform: up, offset: .86 }, { transform: up, offset: 1 }
  ], { duration: 1150, delay: 200, fill: 'both', easing: 'ease-out' });
  [.12, .40, .68].forEach(k => setTimeout(() => {
    tocSound();
    toc.animate([{ opacity: 1, transform: 'translate(-50%,0) scale(.8)' }, { opacity: 0, transform: 'translate(-50%,-26px) scale(1.15)' }], { duration: 420, easing: 'ease-out' });
  }, 200 + 1150 * k));
  d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, delay: 1450, fill: 'forwards' }).finished.then(() => d.remove());
}

// ---------- animazioni (FLIP: ogni carta scivola dalla posizione vecchia alla nuova) ----------
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pause = ms => new Promise(r => setTimeout(r, RM ? Math.min(ms, 150) : ms));
const EASE_OUT = 'cubic-bezier(.2,.8,.2,1)', EASE_IN = 'cubic-bezier(.55,0,.8,.3)';
const keyOf = e => e.dataset.t ? 't' + e.dataset.t : 'h' + e.dataset.id;
const tracked = () => document.querySelectorAll('#table [data-t], #hand [data-id]');
function rects() { const m = new Map(); tracked().forEach(e => m.set(keyOf(e), e.getBoundingClientRect())); return m; }
const center = r => [r.left + r.width / 2, r.top + r.height / 2];
function flip(old, o = {}) {
  if (RM) return;
  const deck = st && st.phase === 'play' ? dealerRect() : $('deck').getBoundingClientRect();
  let k = 0;
  tracked().forEach(e => {
    const key = keyOf(e);
    if (key === o.skip) return;
    const n = e.getBoundingClientRect(), r = old.get(key);
    if (r) {
      const [ox, oy] = center(r), [nx, ny] = center(n), s = r.width / n.width;
      if (Math.abs(ox - nx) < 1 && Math.abs(oy - ny) < 1 && Math.abs(s - 1) < .01) return;
      e.animate([{ transform: `translate(${ox - nx}px,${oy - ny}px) scale(${s})` }, { transform: 'none' }], { duration: o.dur || 340, easing: EASE_OUT });
    } else if (o.deal) {
      const [ox, oy] = center(deck), [nx, ny] = center(n);
      e.animate([{ transform: `translate(${ox - nx}px,${oy - ny}px) scale(${deck.width / n.width}) rotate(-10deg)`, opacity: .4 }, { transform: 'none', opacity: 1 }],
        { duration: o.slow ? 700 : 420, delay: (o.slow ? 170 : 70) * k++, easing: EASE_OUT, fill: 'backwards' });
    }
  });
}
function dealerRect() {
  const el = seatEl(st.dealer), r = el.getBoundingClientRect();
  const m = st.dealer === 0 ? null : el.querySelector('.nm');
  return m ? m.getBoundingClientRect() : { left: r.left + r.width / 2 - 20, top: r.top + 10, width: 40, height: 56 };
}
// chi dà le carte: compare un mazzetto sul suo posto, si mescola e da lì partono le carte
async function dealerFx() {
  if (RM) return;
  const r = seatEl(st.dealer).getBoundingClientRect();
  const d = document.createElement('div');
  d.className = 'dealer';
  d.innerHTML = `<div class="dk"><i></i><i></i></div><span>${st.dealer === 0 ? 'Dai tu le carte' : esc(seatName(st.dealer)) + ' dà le carte'}</span>`;
  document.body.appendChild(d);
  const w = d.offsetWidth, hgt = d.offsetHeight;
  let x = r.left + r.width / 2 - w / 2, y = r.top + r.height / 2 - hgt / 2;
  x = Math.max(6, Math.min(innerWidth - w - 6, x)); y = Math.max(6, Math.min(innerHeight - hgt - 6, y));
  d.style.left = x + 'px'; d.style.top = y + 'px';
  d.animate([{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'scale(1.08)', offset: .7 }, { opacity: 1, transform: 'none' }], { duration: 280, easing: EASE_OUT });
  const [a, b] = d.querySelectorAll('.dk i');
  const sh = (el, dx) => el.animate([{ transform: 'none' }, { transform: `translateX(${dx}px) rotate(${dx / 2}deg)` }, { transform: 'none' }], { duration: 260, iterations: 2, delay: 260, easing: 'ease-in-out' });
  sh(a, -14); sh(b, 14);
  await pause(820);
  await d.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.85)' }], { duration: 180, fill: 'forwards' }).finished;
  d.remove();
}
function seatEl(seat) {
  if (seat === 0) return $('mine');
  if (st.n === 2) return $('top');
  return seat === 1 ? $('right') : seat === 2 ? $('top') : $('left');
}
function scopaFx(text = 'Scopa!') {
  Sfx.play('scopa');
  const t = $('table');
  t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash');
  if (navigator.vibrate) try { navigator.vibrate([40, 40, 60]); } catch (e) {}
  if (RM) return;
  const [x, y] = center(t.getBoundingClientRect());
  const d = document.createElement('div');
  d.className = 'scopa'; d.textContent = text;
  d.style.left = x + 'px'; d.style.top = y + 'px';
  document.body.appendChild(d);
  d.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(.4) rotate(-8deg)' },
    { opacity: 1, transform: 'translate(-50%,-50%) scale(1.1) rotate(-3deg)', offset: .3 },
    { opacity: 1, transform: 'translate(-50%,-50%) scale(1) rotate(-3deg)', offset: .75 },
    { opacity: 0, transform: 'translate(-50%,-80%) scale(1) rotate(-3deg)' }], { duration: 1300, easing: 'ease-out' }).finished.then(() => d.remove());
}

// inizio smazzata: carte distribuite dal mazzo; se la tavola fa 15 o 30 si vede il mazziere che la prende
async function beginHand() {
  const ev = st.events.find(e => e.type === 'tavola'), game = st;
  ui.moving = true;
  try {
    if (ev) { ui.pre = ev.cards; ui.preOn = false; }
    $('app').classList.add('dealing'); render();
    await dealerFx(); if (st !== game) return;
    $('app').classList.remove('dealing');
    flip(new Map(), { deal: true, slow: true }); drainEvents();
    Sfx.play('deal', document.querySelectorAll('#table .card, #hand .card').length, .17);
    await pause(700 + 170 * document.querySelectorAll('#table .card, #hand .card').length); if (st !== game) return;
    if (ev) {
      setInfo(`In tavola fa <b>${ev.sum}</b>: ${ev.seat === 0 ? 'dai tu le carte e prendi' : esc(seatName(ev.seat)) + ' dà le carte e prende'} tutto`);
      await pause(900); if (st !== game) return;
      ui.preOn = true; render();
      scopaFx(ev.sum + (ev.scope === 2 ? '! Due scope' : '! Scopa'));
      await pause(1300); if (st !== game) return;
      const dest = center(seatEl(ev.seat).getBoundingClientRect());
      await Promise.all([...$('table').querySelectorAll('.card')].map((e, i) => {
        const [x, y] = center(e.getBoundingClientRect());
        return RM ? null : e.animate([{ transform: 'none', opacity: 1 },
          { transform: `translate(${dest[0] - x}px,${dest[1] - y}px) scale(.38) rotate(${i % 2 ? 8 : -8}deg)`, opacity: .15 }],
          { duration: 460, delay: i * 50, easing: EASE_IN, fill: 'forwards' }).finished;
      }));
      if (st !== game) return;
    }
  } finally { if (st === game) { $('app').classList.remove('dealing'); ui.pre = null; ui.moving = false; render(); } }
  step();
}

async function doMove(seat, cardId, optIdx) {
  if (ui.moving) return;
  const game = st;
  ui.moving = true;
  // se intanto è iniziata un'altra partita, tavolo e turni sono suoi: qui non si tocca più niente
  try { await animateMove(seat, cardId, optIdx); } finally { if (st === game) { ui.moving = false; render(); } }
  if (st === game) step();
}
async function animateMove(seat, cardId, optIdx) {
  const game = st, h = st.hand, c = h.hands[seat].find(x => x.id === cardId);
  const opts = E.options(st, c);
  const ids = opts.length ? opts[Math.min(optIdx, opts.length - 1)].ids : [];
  // 1. da dove parte la carta: dalla mano o dal posto dell'avversario
  const old = rects();
  let src = old.get('h' + cardId);
  if (seat !== 0) { const el = seatEl(seat), m = el.querySelector('.minis .card:last-child'); src = (m || el).getBoundingClientRect(); }
  ui.sel = null; ui.pick = [];
  ui.anim = { seat, card: c, ids };
  render();
  flip(old, { skip: 't' + c.id });
  // 2. la carta scivola sulla tavola, con una leggera rotazione che si raddrizza
  const inc = $('table').querySelector(`[data-t="${c.id}"]`);
  Sfx.play('card');
  // con una presa la carta giocata si posa sopra la prima carta presa, un po' storta (come nel tutorial)
  const tgt0 = ids.length ? $('table').querySelector(`[data-t="${ids[0]}"]`) : null;
  let land = 'none', home = null;
  if (inc) home = center(inc.getBoundingClientRect());
  if (inc && tgt0) { const [tx, ty] = center(tgt0.getBoundingClientRect()); land = `translate(${tx - home[0] + 14}px,${ty - home[1] + 10}px) rotate(6deg)`; }
  if (inc && src && !RM) {
    const n = inc.getBoundingClientRect(), [sx, sy] = center(src), [nx, ny] = center(n);
    await inc.animate([{ transform: `translate(${sx - nx}px,${sy - ny}px) scale(${src.width / n.width}) rotate(${seat === 0 ? -7 : 9}deg)` },
      { transform: land }], { duration: seat === 0 ? 380 : 460, easing: EASE_OUT, fill: 'forwards' }).finished;
  } else await pause(200);
  if (st !== game) return;
  // 3. pausa: la carta giocata e quelle prese si illuminano insieme
  if (ids.length) {
    const taken = ids.map(id => $('table').querySelector(`[data-t="${id}"]`)).filter(Boolean);
    inc && inc.classList.add('take'); taken.forEach(e => e.classList.add('take'));
    await pause(seat === 0 ? 420 : 560);
    if (st !== game) return;
    // 4. le carte prese scivolano tutte assieme verso chi ha preso
    const dest = center(seatEl(seat).getBoundingClientRect());
    Sfx.play('capture', ids.length + 1);
    const els = [inc, ...taken].filter(Boolean);
    await Promise.all(els.map((e, i) => {
      const [x, y] = e === inc ? home : center(e.getBoundingClientRect());
      e.classList.add('fly');
      return RM ? null : e.animate([{ transform: e === inc ? land : 'none', opacity: 1 },
        { transform: `translate(${dest[0] - x}px,${dest[1] - y}px) scale(.38) rotate(${i % 2 ? 8 : -8}deg)`, opacity: .15 }],
        { duration: 440, delay: i * 45, easing: EASE_IN, fill: 'forwards' }).finished;
    }));
  } else await pause(seat === 0 ? 80 : 250);
  if (st !== game) return;
  // 5. si applica la mossa; le carte rimaste si riassestano con calma
  const before = rects(), round = h.round;
  ui.anim = null;
  const mv = E.play(st, seat, cardId, optIdx);
  setInfo(describe(mv));
  save(); render();
  const dealt = st.phase === 'play' && st.hand.round !== round;
  flip(before, { dur: 420, deal: dealt });
  if (dealt) Sfx.play('deal', st.n * 3, .07);
  if (mv.scopa) scopaFx();
  if (mv.scopa && seat === 0) { stats.scope++; saveStats(); }
  drainEvents();
}

function step() {
  clearTimeout(ui.timer);
  if (!st || ui.moving || prefs.game !== 'cirulla' || Intro.open()) return;
  if (!$('ov').hidden && ui.panel !== 'end') return;   // con il menu aperto la partita resta in pausa
  if (st.phase === 'handEnd' || st.phase === 'gameOver') { ui.timer = setTimeout(showHandEnd, 700); return; }
  const t = st.hand.turn;
  if (t !== 0) ui.timer = setTimeout(() => { const m = E.chooseMove(st, t, null, t === 2 ? 'difficile' : st.level || 'difficile'); doMove(t, m.cardId, m.opt); }, 500);
}

// ---------- pannelli ----------
// con un pannello aperto il computer aspetta: alla chiusura ci pensa step() a riprendere
function openPanel(html, kind = 'menu') { clearTimeout(ui.timer); $('panel').innerHTML = html; $('ov').hidden = false; ui.panel = kind; }
function closePanel() { $('ov').hidden = true; ui.panel = null; }

const TROPHY = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 6H46V22C46 34 40 40 32 40C24 40 18 34 18 22Z" fill="#f2c14e" stroke="#8a6410" stroke-width="2.5"/><path d="M18 12H8C8 24 14 28 19 28M46 12H56C56 24 50 28 45 28" fill="none" stroke="#8a6410" stroke-width="3"/><path d="M28 40H36V50H28Z" fill="#d9a325"/><path d="M18 50H46V58H18Z" fill="#0d4b31"/><path d="M26 14L30 22" stroke="#fff" stroke-width="3" opacity=".6"/></svg>';
function showHandEnd() {
  const sc = st.lastScore, tn = teamNames(), h = st.hand;
  const rows = sc.rows.map(r => `<tr><td>${r.name}</td><td>${r.val[0]}</td><td class="p">${r.pts[0] || ''}</td><td>${r.val[1]}</td><td class="p">${r.pts[1] || ''}</td></tr>`).join('');
  let title = `Fine smazzata ${st.handNo}`, sub = '';
  if (h.rest) sub = `<p class="muted">Le ultime carte in tavola (${h.rest.cards.map(lab).join(' ')}) vanno a ${tn[h.rest.team]}.</p>`;
  let btn = '<button class="big" data-act="next">Prossima smazzata</button>';
  if (st.phase === 'gameOver') {
    const won = st.winner === 0;
    title = won ? `<span class="trophy">${TROPHY}</span>` + (st.n === 4 ? 'Avete vinto!' : 'Hai vinto!') : (st.n === 4 ? 'Hanno vinto loro' : 'Ha vinto il computer');
    if (st.capotun) {
      const tc = h.table, withM = tc.some(c => E.isMatta(st, c));
      sub += `<p><b>Capotùn:</b> all’inizio in tavola c’erano ${withM ? 'tre carte uguali e la Matta' : 'quattro carte uguali'}, e ${st.winner === 0 ? (st.n === 4 ? 'la vostra coppia' : 'tu') : (st.n === 4 ? 'la loro coppia' : 'il computer')}, che dava le carte, vince la partita.</p><div class="last" style="--tw:54px">${tc.map(c => cardHTML(c)).join('')}</div>`;
    }
    if (st.capotto) sub += `<p><b>Capotto:</b> ${tn[st.winner]} ha preso tutti i ${CardArt.suitName('Q')}.</p>`;
    btn = '<button class="big" data-act="again">Nuova partita</button><button class="big sec" data-act="home">Cambia modalità</button>';
  }
  openPanel(`<h2>${title}</h2>${sub}
    <table><thead><tr><th></th><th colspan="2">${tn[0]}</th><th colspan="2">${tn[1]}</th></tr></thead><tbody>${rows}
    <tr class="tot"><td>Smazzata</td><td></td><td class="p">${sc.tot[0]}</td><td></td><td class="p">${sc.tot[1]}</td></tr>
    <tr class="tot"><td>Totale</td><td></td><td class="p">${st.score[0]}</td><td></td><td class="p">${st.score[1]}</td></tr></tbody></table>
    <p class="muted">Si vince a ${st.target} punti.</p>${btn}`, 'end');
  recordStats(sc);
  if (st.phase === 'gameOver' && !ui.celebrated) {
    ui.celebrated = true;
    if (st.winner === 0) { Sfx.play('win'); confetti(); } else Sfx.play('lose');
  }
}
function recordStats(sc) {
  if (st.statHand === st.handNo) return;              // già contata (es. dopo un ricaricamento)
  st.statHand = st.handNo;
  stats.hands++; stats.bestHand = Math.max(stats.bestHand, sc.tot[0]);
  if (st.phase === 'gameOver') {
    const won = st.winner === 0, lv = st.level || 'difficile';
    stats.played++; stats.lv[lv][0]++; stats.md[st.mode][0]++;
    if (won) { stats.won++; stats.lv[lv][1]++; stats.md[st.mode][1]++; stats.streak++; stats.bestStreak = Math.max(stats.bestStreak, stats.streak); }
    else stats.streak = 0;
    if (won && st.capotto) stats.capotti++;
  }
  saveStats(); save();
}
const pct = (w, p) => p ? Math.round(100 * w / p) + '%' : '–';
const sbar = (l, [p, w]) => `<div class="sbar"><span>${l}</span><div><i style="width:${p ? 100 * w / p : 0}%"></i></div><em>${p ? `${w} su ${p}` : 'nessuna'}</em></div>`;
function statsHTML() {
  const S = stats, tile = (n, l) => `<div class="stile"><b>${n}</b><span>${l}</span></div>`;
  return `<h2>Statistiche</h2>
    ${S.played ? '' : '<p class="muted">Non hai ancora finito una partita: i numeri si riempiono man mano che giochi.</p>'}
    <div class="stiles">${tile(S.played, 'partite')}${tile(S.won, 'vinte')}${tile(pct(S.won, S.played), 'vittorie')}
    ${tile(S.streak, 'serie attuale')}${tile(S.bestStreak, 'serie migliore')}${tile(S.scope, 'scope fatte')}
    ${tile(S.bussate, 'bussate')}${tile(S.bestHand, 'record in una smazzata')}${tile(S.capotti, 'capotti')}</div>
    <h3>Vittorie per livello</h3>${Object.keys(LEVEL_NAME).map(k => sbar(LEVEL_NAME[k], S.lv[k])).join('')}
    <h3>Vittorie per modalità</h3>${sbar('Contro il computer', S.md[1])}${sbar('In coppia', S.md[2])}
    <button class="big" data-act="back">Indietro</button>
    <button class="tskip" data-act="resetStats">Azzera le statistiche</button>`;
}
function confetti() {
  if (RM) return;
  const cols = ['#f2c14e', '#c8102e', '#1f4fa3', '#2fbf4a', '#ff8a1f', '#fff'];
  for (let i = 0; i < 90; i++) {
    const d = document.createElement('div');
    d.className = 'confetto';
    d.style.left = Math.random() * 100 + 'vw';
    d.style.background = cols[i % cols.length];
    d.style.width = (6 + Math.random() * 6) + 'px'; d.style.height = (10 + Math.random() * 8) + 'px';
    document.body.appendChild(d);
    const dx = (Math.random() - .5) * 160, rot = (Math.random() - .5) * 1440, dur = 2600 + Math.random() * 1800;
    d.animate([{ transform: 'translate(0,-20px) rotate(0)', opacity: 1 }, { transform: `translate(${dx}px,${innerHeight + 40}px) rotate(${rot}deg)`, opacity: .9 }],
      { duration: dur, delay: Math.random() * 700, easing: 'cubic-bezier(.3,.6,.6,1)', fill: 'backwards' }).finished.then(() => d.remove());
  }
}

function deckPreview(k) {
  const cur = CardArt.deck(), curK = Object.keys(CardArt.DECKS).find(x => CardArt.DECKS[x] === cur);
  CardArt.setDeck(k);
  const html = `<span class="deckpv">${[{ s: 'Q', v: 1 }, { s: 'P', v: 7 }, { s: 'C', v: 10 }].map(c => `<span class="card">${CardArt.svg(c, false)}</span>`).join('')}</span>`;
  CardArt.setDeck(curK);
  return html;
}
const LEVEL_TIP = { facile: 'Gioca un po’ a caso e lascia spesso scope.', normale: 'Sta attento alle scope e tiene conto delle tue carte scoperte.', difficile: 'Conta le carte, guarda quelle scoperte e calcola cosa ti lascia.' };
const ICON = {
  learn: '<svg viewBox="0 0 24 24"><path d="M12 4L2 9l10 5l10-5zM6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  rules: '<svg viewBox="0 0 24 24"><path d="M5 4h10l4 4v12H5z M9 11h6M9 15h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  stats: '<svg viewBox="0 0 24 24"><path d="M5 20V12M12 20V5M19 20v-6" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  house: '<svg viewBox="0 0 24 24"><path d="M3 11l9-7l9 7M5.5 9.5V20h13V9.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M10 20v-5h4v5" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
};
function homeHTML() {
  const over = !!st && st.phase === 'gameOver', saved = st && (!over || st.statHand !== st.handNo); // finita ma col risultato ancora da vedere
  const later = st && !over && (st.level || 'difficile') !== prefs.level ? ' Vale dalla prossima partita.' : '';
  const bgK = prefs.bg || prefs.deck, bgName = prefs.bg ? 'sfondo ' + CardArt.DECKS[prefs.bg].name : 'sfondo del mazzo';
  const king = prefs.game === 'king';
  const pick = '<button class="allgames" data-act="intro"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 5l-7 7l7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>Tutti i giochi</button>';
  return `<div class="home">${pick}${king ? King.homeHTML() : `<h2>Cirulla</h2><p class="muted">La scopa genovese, con il 15 e l’asso che piglia tutto.</p>
    ${!prefs.tutDone ? `<button class="big gold" data-act="tutorial">Impara a giocare</button>` : ''}
    ${saved ? `<button class="big" data-act="resume">${over ? 'Vedi il risultato' : 'Riprendi la partita'}</button>` : ''}
    <h3>${saved ? 'Oppure inizia una nuova partita' : 'Nuova partita'}</h3>
    <div class="modes">
      <button class="mode" data-mode="1"><span class="ic">♠&#xFE0E;</span><div><b>Tu contro il computer</b><span>Uno contro uno</span></div></button>
      <button class="mode" data-mode="2"><span class="ic">♥&#xFE0E;♣&#xFE0E;</span><div><b>In coppia con il computer</b><span>Tu e il compagno contro due avversari</span></div></button>
    </div>`}
    <h3>Livello del computer</h3>
    <div class="seg">${Object.keys(LEVEL_NAME).map(k => `<button class="${prefs.level === k ? 'on' : ''}" data-level="${k}">${LEVEL_NAME[k]}</button>`).join('')}</div>
    <p class="muted lvl">${king ? King.levelTip(prefs.level, true) : LEVEL_TIP[prefs.level] + later}</p>${king ? King.hintsHTML() : ''}
    <button class="table-card" data-act="settings" data-bg="${bgK}">
      ${deckPreview(prefs.deck)}
      <span class="tc-txt"><b>${CardArt.DECKS[prefs.deck].name}</b><span>${bgName}${king ? '' : ` · Matta ${prefs.matta ? CardArt.label({ s: prefs.matta, v: 7 }) : 'nessuna'} · a ${prefs.target} punti`}</span></span>
      <span class="tc-go">${ICON.gear}Cambia</span>
    </button>
    <div class="tools${king ? ' three' : ''}">
      ${king ? '' : `<button data-act="tutorial">${ICON.learn}Tutorial</button>`}
      <button data-act="rules">${ICON.rules}Come si gioca</button>
      <button data-act="house">${ICON.house}Regole della casa${(king ? King.changedRules() : prefs.rules) ? '<i class="dot"></i>' : ''}</button>
      <button data-act="stats">${ICON.stats}Statistiche</button>
    </div></div>`;
}
function settingsHTML() {
  const m = prefs.matta, playing = st && st.phase !== 'gameOver';
  const later = changed => playing && changed ? ' Vale dalla prossima partita.' : '';
  const mOpt = (v, l) => `<button class="${m === v ? 'on' : ''}" data-matta="${v}">${l}</button>`;
  const tOpt = v => `<button class="${prefs.target === v ? 'on' : ''}" data-target="${v}">${v}</button>`;
  return `<h2>Il tuo tavolo</h2>
    <h3>Mazzo <small>${CardArt.DECKS[prefs.deck].name}</small></h3>
    <div class="hs" data-hs="deck">${Object.entries(CardArt.DECKS).map(([k, d]) => `<button class="opt dk ${prefs.deck === k ? 'on' : ''}" data-deck="${k}">${d.name}${deckPreview(k)}</button>`).join('')}</div>
    <h3>Sfondo <small>${prefs.bg ? CardArt.DECKS[prefs.bg].name : 'come il mazzo'}</small></h3>
    <div class="hs" data-hs="bg"><button class="opt bg ${prefs.bg ? '' : 'on'}" data-bgpick=""><span class="sw" data-bg="${prefs.deck}"></span>Come il mazzo</button>${Object.entries(CardArt.DECKS).map(([k, d]) => `<button class="opt bg ${prefs.bg === k ? 'on' : ''}" data-bgpick="${k}"><span class="sw" data-bg="${k}"></span>${d.name}</button>`).join('')}</div>
    ${prefs.game === 'king' ? '' : `<h3>Matta</h3><div class="seg five">${['C', 'Q', 'F', 'P'].map(x => mOpt(x, CardArt.label({ s: x, v: 7 }))).join('')}${mOpt('', 'No')}</div>
    <p class="muted lvl">Un 7 che vale la carta che ti serve per bussare e per il 15 iniziale.${later((st && st.mattaSuit || '') !== m)}</p>
    <h3>Punti per vincere</h3><div class="seg">${tOpt(31)}${tOpt(51)}${tOpt(101)}</div>${later(st && st.target !== prefs.target) ? '<p class="muted lvl">Vale dalla prossima partita.</p>' : ''}`}
    <button class="big" data-act="back">Fatto</button>`;
}
function houseHTML() {
  return `<h2>Regole della casa</h2>
    <p class="muted">Ogni tavolo ha le sue usanze: scegli come giocate voi. Valgono subito, anche nella partita in corso.</p>
    ${ruleRow('presa', 'Se in tavola c’è la carta uguale', [['uguale', 'Prendi quella'], ['libera', 'Scegli tu']],
      { uguale: 'Con una carta uguale in tavola devi prendere quella; la somma vale solo se non c’è. Il 15 si può sempre fare.', libera: 'Puoi prendere la carta uguale oppure più carte che ne fanno la somma, come preferisci.' })}
    ${ruleRow('asso', 'L’asso piglia tutto', [[true, 'Sì'], [false, 'No']],
      { true: 'Se in tavola non ci sono assi, l’asso prende tutte le carte.', false: 'L’asso vale 1 come le altre carte.' })}
    ${ruleRow('ultimaScopa', 'Scopa con l’ultima carta', [[false, 'Non vale'], [true, 'Vale']],
      { false: 'Vuotare la tavola con l’ultima carta della smazzata non conta come scopa.', true: 'Anche l’ultima carta della smazzata può fare scopa.' })}
    ${ruleRow('capotto', 'Capotto', [[true, 'Vince la partita'], [false, 'Non conta']],
      { true: `Chi prende tutti i ${CardArt.suitName('Q')} vince subito la partita.`, false: `Prendere tutti i ${CardArt.suitName('Q')} non dà niente di speciale.` })}
    ${ruleRow('capotun', 'Capotùn', [[false, 'No'], [true, 'Sì']],
      { false: 'Quattro carte uguali in tavola all’inizio non hanno niente di speciale.', true: 'Se all’inizio escono in tavola quattro carte uguali (o tre più la Matta), chi dà le carte vince subito la partita.' })}
    ${ruleRow('bussa', 'Bussata', [['manuale', 'La fai tu'], ['auto', 'Automatica']],
      { manuale: 'Devi toccare Bussa prima di giocare la prima carta, altrimenti la perdi.', auto: 'Il gioco bussa per te quando hai bàrsega o decino. Vale dalla prossima distribuzione.' })}
    ${prefs.rules ? '<button class="tskip" data-act="classicRules">Torna alle regole classiche</button>' : ''}
    <button class="big" data-act="back">Fatto</button>`;
}
function showHouse() {
  const p = $('panel'), keep = ui.panel === 'house', top = p.scrollTop;
  openPanel(houseHTML(), 'house');
  if (keep) p.scrollTop = top;
}
function ruleRow(k, title, opts, tips) {
  const v = rules()[k];
  return `<h3>${title}</h3><div class="seg two">${opts.map(([x, l]) => `<button class="${v === x ? 'on' : ''}" data-rule="${k}" data-rv="${x}">${l}</button>`).join('')}</div>
    <p class="muted lvl">${tips[v]}</p>`;
}
function applyRules() {
  const r = rules();
  if (prefs.rules && Object.keys(RULE_DEF()).every(k => r[k] === RULE_DEF()[k])) prefs.rules = null;
  ui.pick = [];
  if (st) { st.rules = engineRules(); st.manual = r.bussa !== 'auto'; }
  save();
}
function showSettings() {
  const p = $('panel'), keep = ui.panel === 'settings';
  const top = p.scrollTop, hs = {};
  if (keep) p.querySelectorAll('[data-hs]').forEach(e => hs[e.dataset.hs] = e.scrollLeft);
  openPanel(settingsHTML(), 'settings');
  if (keep) { p.scrollTop = top; p.querySelectorAll('[data-hs]').forEach(e => e.scrollLeft = hs[e.dataset.hs] || 0); }
  else p.querySelectorAll('[data-hs] .on').forEach(e => e.scrollIntoView({ inline: 'center', block: 'nearest' }));
}

const RULES = () => `<h2>Regole</h2><div class="rules">
<p>Si gioca con 40 carte: dall’asso (1) al 7 valgono il loro numero, ${CardArt.figNames().map((f, i) => f.toLowerCase() + ' ' + (8 + i)).join(', ')}. ${CardArt.deck().ita ? '' : `I ${CardArt.suitName('Q')} valgono come i denari.`} Ognuno riceve 3 carte alla volta e alla prima distribuzione vanno 4 carte scoperte in tavola: se sommano 15 il mazziere fa scopa, se sommano 30 ne fa due. Con due o più assi in tavola si ridistribuisce.</p>
<p>Prendere è obbligatorio. Si prende una carta di pari valore (o, se non c’è, più carte che ne fanno la somma), oppure si fanno 15 sommando la carta giocata a una o più carte in tavola. L’asso, se in tavola non ci sono altri assi, prende tutto. Vuotare la tavola è scopa, tranne con l’ultima carta della smazzata; le carte rimaste vanno a chi ha preso per ultimo.</p>
<p>Le buone si dichiarano bussando: quando tocca a te, prima di giocare la prima delle tre carte, tocca il pulsante Bussa. Se non bussi, la buona è persa. Le carte di chi bussa restano scoperte. Il computer bussa da solo. Bàrsega (somma minore di 10) vale 3 punti, decino (tre carte uguali) 10. La Matta vale qualsiasi carta, ma solo per le bussate e per il 15/30 iniziale. Dopo una bussata tiene il valore dichiarato anche quando la giochi: nella bàrsega vale asso (e prende tutto se in tavola non ci sono assi), nel decino vale come le altre due carte.</p>
<p>A fine smazzata: un punto per ogni scopa, per le carte (almeno 21), i denari (almeno 6), il settebello (${lab({ s: 'Q', v: 7 })}) e la primiera. La grande (${CardArt.figNames().join(', ').toLowerCase()} di ${CardArt.suitName('Q')}) vale 5; la piccola (asso, 2 e 3 di ${CardArt.suitName('Q')}) vale 3 più uno per ogni carta che segue in scala fino al 7. Chi prende tutti i ${CardArt.suitName('Q')} fa capotto e vince subito. Si vince al punteggio scelto.</p>
</div><button class="big" data-act="back">Indietro</button>`;

function showHome() { openPanel(homeHTML()); }
function startTutorial() {
  openPanel('', 'tutorial');
  Tutorial.start({ box: $('panel'), matta: prefs.matta || null, fist: FIST, knockAt: el => knockFx(0, el),
    onExit: done => { if (done) { prefs.tutDone = true; save(); } showHome(); } });
}

function newGame(mode) {
  prefs.mode = mode;
  st = E.newGame({ mode, mattaSuit: prefs.matta || null, target: prefs.target, manual: rules().bussa !== 'auto', level: prefs.level, rules: engineRules() });
  ui.sel = null; ui.pick = []; ui.anim = null; ui.pre = null; ui.celebrated = false;
  setInfo(st.hand.turn === 0 ? 'Inizi tu' : `Inizia ${esc(seatName(st.hand.turn))}`);
  closePanel(); save(); beginHand();
}

// ---------- eventi ----------
$('hand').addEventListener('click', e => {
  const b = e.target.closest('button.card');
  if (!b || b.disabled) return;
  ui.sel = ui.sel === b.dataset.id ? null : b.dataset.id;
  ui.pick = [];
  render();
});
$('actions').addEventListener('click', e => {
  if (e.target.closest('[data-knock]')) {
    if (ui.moving || ui.anim) return;
    audio();
    const r = E.knock(st, 0);
    if (r === null) return;
    knockFx(0);
    if (r) {
      st.events = []; save(); render();
      if (!RM) $('hand').querySelectorAll('.card').forEach((e, i) => e.animate([
        { transform: 'perspective(600px) rotateY(0)' }, { transform: 'perspective(600px) rotateY(90deg)', offset: .45 },
        { transform: 'perspective(600px) rotateY(-90deg)', offset: .46 }, { transform: 'perspective(600px) rotateY(0)' }],
        { duration: 520, delay: 1300 + i * 110, easing: 'ease-in-out' }));
    }
    if (r) { stats.bussate++; stats.bussPts += r.pts; saveStats(); toast(`Bussi: ${r.kind === 'decino' ? 'decino' : 'bàrsega'}, +${r.pts} punti`); }
    else { toast('Con queste carte non c’è niente da bussare'); save(); render(); }
    return;
  }
  if (!e.target.closest('[data-go]') || !ui.sel) return;
  playPick();
});
function playPick() {
  const c = st.hand.hands[0].find(x => x.id === ui.sel);
  const opts = E.options(st, c);
  const i = opts.findIndex(o => sameSet(o.ids, ui.pick));
  if (i >= 0) doMove(0, ui.sel, i);
}
$('table').addEventListener('click', e => {
  const h = st && st.hand;
  if (!h || ui.anim || ui.moving || st.phase !== 'play' || h.turn !== 0 || !ui.sel) return;
  const c = h.hands[0].find(x => x.id === ui.sel);
  const opts = E.options(st, c);
  if (!opts.length) return doMove(0, ui.sel, 0);       // calare in tavola
  const b = e.target.closest('[data-t]');
  if (!b) return;
  const id = b.dataset.t;
  if (ui.pick.includes(id)) ui.pick = ui.pick.filter(x => x !== id);
  else {
    const next = ui.pick.concat(id);
    if (!opts.some(o => next.every(x => o.ids.includes(x)))) return; // carta non utilizzabile
    ui.pick = next;
  }
  const comp = compatible(opts);
  if (ui.pick.length && comp.length === 1) { ui.pick = comp[0].ids.slice(); return playPick(); } // presa univoca
  if (comp.some(o => sameSet(o.ids, ui.pick)) && !comp.some(o => o.ids.length > ui.pick.length)) return playPick();
  render();
});
$('lastBtn').addEventListener('click', showLast);
const SND = {
  all: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  sfx: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  off: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
};
const SND_LABEL = { all: 'Musica ed effetti', sfx: 'Solo effetti', off: 'Muto' };
function showSound() { for (const b of [$('soundBtn'), $('ksound')]) { b.innerHTML = SND[prefs.sound]; b.setAttribute('aria-label', 'Suono: ' + SND_LABEL[prefs.sound]); } }
// ---------- due giochi, una sola app: si mostra un tavolo alla volta ----------
function showGame() {
  const king = prefs.game === 'king';
  if (!king) King.hide(); else clearTimeout(ui.timer);
  $('app').hidden = king; $('king').hidden = !king;
  document.title = king ? 'King' : 'Cirulla';
  if (king) King.render(); else if (st) render();
}
// pagina d'apertura: si sceglie il gioco, poi si entra nel suo menu
function showIntro() {
  clearTimeout(ui.timer); King.hide(); closePanel();
  document.title = 'Cirulla e King';
  Intro.show({ cirulla: st && st.phase !== 'gameOver' ? `In corso, ${st.score[0]} a ${st.score[1]}` : '', king: King.status() });
}
$('intro').addEventListener('click', e => {
  const b = e.target.closest('[data-enter]');
  if (!b) return;
  Sfx.play('card');
  prefs.game = b.dataset.enter; save();
  Intro.hide(); showGame(); showHome();
});
// quello che serve al King
window.App = { prefs, save, openPanel, closePanel, showHome, toast, confetti, cycleSound, TROPHY, panelKind: () => ui.panel,
  levelBars: lv => Object.keys(LEVEL_NAME).map(k => sbar(LEVEL_NAME[k], lv[k])).join('') };
function cycleSound() {
  prefs.sound = { all: 'sfx', sfx: 'off', off: 'all' }[prefs.sound] || 'all';
  Sfx.setMode(prefs.sound); Sfx.unlock(); showSound(); save(); toast(SND_LABEL[prefs.sound]);
}
$('soundBtn').addEventListener('click', cycleSound);
document.addEventListener('pointerdown', () => Sfx.unlock(), { capture: true });
$('menuBtn').addEventListener('click', () => { clearTimeout(ui.timer); showHome(); });
$('panel').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const king = prefs.game === 'king';
  if (b.dataset.king) return King.act(b);
  if (b.dataset.mode) return newGame(+b.dataset.mode);
  if (b.dataset.matta !== undefined) { prefs.matta = b.dataset.matta; save(); return showSettings(); }
  if (b.dataset.rule) {
    const raw = b.dataset.rv, v = raw === 'true' ? true : raw === 'false' ? false : raw;
    prefs.rules = Object.assign(rules(), { [b.dataset.rule]: v }); applyRules(); render(); return showHouse();
  }
  if (b.dataset.bgpick !== undefined) { prefs.bg = b.dataset.bgpick; applyBg(); save(); return showSettings(); }
  if (b.dataset.deck) { prefs.deck = b.dataset.deck; CardArt.setDeck(prefs.deck); applyBg(); save(); render(); King.render(); if (st && st.hand.lastMove) setInfo(describe(st.hand.lastMove)); return showSettings(); }
  if (b.dataset.level) { prefs.level = b.dataset.level; save(); const t = $('panel').scrollTop; showHome(); $('panel').scrollTop = t; return; }
  if (b.dataset.target) { prefs.target = +b.dataset.target; save(); return showSettings(); }
  const a = b.dataset.act;
  if (a === 'rules') openPanel(king ? King.rulesHTML() : RULES());
  else if (a === 'settings') showSettings();
  else if (a === 'classicRules') { prefs.rules = null; applyRules(); render(); showHouse(); }
  else if (a === 'house') king ? openPanel(King.houseHTML(), 'king') : showHouse();
  else if (a === 'stats') openPanel(king ? King.statsHTML() : statsHTML());
  else if (a === 'resetStats') {
    if (b.dataset.sure) { stats = blankStats(); saveStats(); openPanel(statsHTML()); toast('Statistiche azzerate'); }
    else { b.dataset.sure = 1; b.textContent = 'Tocca di nuovo per confermare'; }
  }
  else if (a === 'tutorial') startTutorial();
  else if (a === 'intro') showIntro();
  else if (a === 'back') showHome();
  else if (a === 'close' || a === 'resume') { closePanel(); king ? King.resume() : step(); }
  else if (a === 'next') { E.startHand(st); setInfo(`Smazzata ${st.handNo}: dà le carte ${esc(seatName(st.dealer))}`); closePanel(); save(); beginHand(); }
  else if (a === 'again') newGame(st.mode);
  else if (a === 'home') showHome();
});

// ---------- avvio ----------
Sfx.setMode(prefs.sound);
const saved = load();
if (saved) { if (saved.prefs) prefs = Object.assign(prefs, saved.prefs);
  CardArt.setDeck(prefs.deck); Sfx.setMode(prefs.sound || 'all'); if (saved.st && saved.st.ver === 1) st = saved.st; }
showGame();
if (st && st.phase === 'play') setInfo('Partita ripresa');
applyBg();
showIntro();
showSound();

// ---------- aggiornamenti: se online c'è una versione più nuova, ricarica una volta ----------
(function checkUpdate() {
  if (!/^https?:/.test(location.protocol)) return;
  const cur = document.querySelector('meta[name="cirulla-version"]')?.content;
  fetch('index.html', { cache: 'no-store' }).then(r => r.text()).then(t => {
    const m = t.match(/name="cirulla-version" content="(\d+)"/);
    if (!m || !cur || m[1] === cur) return;
    if (sessionStorage.getItem('cirulla-reload') === m[1]) return;   // niente ricariche a catena
    sessionStorage.setItem('cirulla-reload', m[1]);
    if (st) save();
    location.reload();
  }).catch(() => {});
})();
}
