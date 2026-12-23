/* King: tavolo, menu e svolgimento della partita. Le regole stanno in king-engine.js.
   Usa window.App (app.js) per menu, preferenze, avvisi; espone window.King. */
{
const K = window.King52;
const $ = id => document.getElementById(id);
const KEY = 'king-v1', SKEY = 'king-stats';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pause = ms => new Promise(r => setTimeout(r, RM ? Math.min(ms, 200) : ms));
const EASE = 'cubic-bezier(.2,.8,.2,1)';
const NAMES = ['Tu', 'Est', 'Nord', 'Ovest'];
const sign = n => n > 0 ? '+' + n : n < 0 ? '−' + -n : '0';
const ui = { sel: null, show: null, moving: false, timer: null };
let st = null;
try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.ver === 1) { st = x; if (st.rules.asta === undefined) st.rules.asta = true; } } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
const blank = () => ({ played: 0, won: 0, places: 0, best: null, streak: 0, bestStreak: 0, lv: { facile: [0, 0], normale: [0, 0], difficile: [0, 0] } });
let stats = blank();
try { stats = Object.assign(blank(), JSON.parse(localStorage.getItem(SKEY)) || {}); } catch (e) {}
const saveStats = () => { try { localStorage.setItem(SKEY, JSON.stringify(stats)); } catch (e) {} };

// ---------- nomi delle smazzate, secondo il mazzo in uso ----------
const PLUR = { Fante: 'Fanti', Donna: 'Donne', Cavallo: 'Cavalli' };
const plur = f => PLUR[f] || f;
function info(type, trump) {
  const [F, D, R] = CardArt.figNames(), sn = CardArt.suitName;
  return {
    kj: [`Niente ${plur(R)} e ${plur(F)}`, `Ogni ${R} e ogni ${F} che prendi costa 2 punti.`],
    q: [`Niente ${plur(D)}`, `Ogni ${D} che prendi costa 3 punti.`],
    q8: [`Niente 8 di ${sn('Q')}`, `Chi prende l’8 di ${sn('Q')} perde 8 punti.`],
    kh: [`Niente ${R} di ${sn('C')}`, `Chi prende il ${R} di ${sn('C')} perde 8 punti.`],
    cuori: [`Niente ${sn('C')}`, `Ogni carta di ${sn('C')} che prendi costa un punto.`],
    ultime: ['Niente ultime due', 'Le ultime due prese costano 4 punti ciascuna.'],
    prese: ['Niente prese', 'Ogni presa costa un punto.'],
    domino: ['Domino', `Attacca le carte in scala dal 7. Chi finisce per primo prende un punto per ogni carta rimasta agli altri.`],
    dich: [trump ? `Comanda ${sn(trump)}` : 'Dichiarazione', 'Il mazziere sceglie il seme che comanda. Ogni presa vale un punto.'],
    sa: ['Senza atout', 'Nessun seme comanda. Ogni presa vale 2 punti.']
  }[type];
}
const sym = s => `<svg class="ks" viewBox="-.55 -.55 1.1 1.1" aria-hidden="true" fill="${CardArt.deck().big ? CardArt.color(s) : s === 'C' || s === 'Q' ? '#c41a2e' : '#1d1d1f'}"><use href="#${CardArt.symId(s)}" x="-.5" y="-.5" width="1" height="1"/></svg>`;

// ---------- disegno ----------
const cardHTML = (c, cls = '', tag = 'div', attrs = '') => `<${tag} class="card ${cls}" ${attrs} aria-label="${CardArt.cardName(c)}">${CardArt.svg(c)}</${tag}>`;
const myTurn = () => st && !ui.moving && st.phase === 'play' && st.hand.turn === 0;
function plate(s) {
  const h = st.hand, turn = !ui.show && st.phase !== 'handEnd' && h.turn === s;
  const n = h.hands[s].length;
  const sub = h.type === 'domino' ? `${n} ${n === 1 ? 'carta' : 'carte'}` : `${h.tricks[s]} ${h.tricks[s] === 1 ? 'presa' : 'prese'}`;
  // con la dichiarazione venduta, le prime prese di chi ha comprato vanno subito al mazziere
  const o = h.sold && st.phase === 'play' ? K.owed(h) : 0, v = h.pts[s] + (o && s === st.dealer ? o : o && s === h.sold.buyer ? -o : 0);
  const p = h.type !== 'domino' && v ? ` <b class="${v < 0 ? 'neg' : 'pos'}">${sign(v)}</b>` : '';
  return `<div class="kplate p${s}${turn ? ' turn' : ''}" data-seat="${s}"><div class="nm">${NAMES[s]}${s === st.dealer ? ' <span class="dl" title="Dà le carte">M</span>' : ''}</div>
    <div class="st">${sub}${p}</div>${s ? `<div class="kt">${sign(st.score[s])}</div>` : ''}</div>`;
}
function order(cs) {
  const suits = ['C', 'F', 'Q', 'P'], dom = st.hand.type === 'domino';
  return cs.slice().sort((a, b) => suits.indexOf(a.s) - suits.indexOf(b.s) || (dom ? a.n - b.n : K.rank(b) - K.rank(a)));
}
function render() {
  if (!st || $('king').hidden) return;
  const h = st.hand, [name, tip] = info(h.type, h.trump), dom = h.type === 'domino';
  $('kno').innerHTML = `<small>smazzata</small>${st.handNo}/13`;
  $('kname').innerHTML = `<b>${name}</b>${h.trump ? sym(h.trump) : ''}`;
  $('ktip').textContent = h.sold && st.phase !== 'bid' ? saleTip(h.sold) : tip;
  // finché si sceglie il seme la tavola è vuota: nomi in alto e, col telefono in orizzontale, i pulsanti al suo posto
  const calling = st.phase === 'declare' || st.phase === 'bid', ask = calling && h.turn === 0 && !ui.moving;
  $('ktable').className = dom || calling ? 'dom' : '';
  $('king').classList.toggle('ask', ask);
  let mid;
  if (dom) {
    const slot = (s, n, open) => open ? cardHTML({ id: s + n, s, n }, '', 'div', `data-t="${s + n}"`) : `<div class="kghost" data-t="${s + n}">${n}${sym(s)}</div>`;
    mid = `<div class="kdom">${K.SUITS.map(s => { const r = h.rows[s];
      return `<div>${slot(s, r && r[1] > 7 ? r[1] : 8, r && r[1] > 7)}${slot(s, 7, r)}${slot(s, r && r[0] < 7 ? r[0] : 6, r && r[0] < 7)}</div>`; }).join('')}</div>`;
  } else {
    const cards = ui.show ? ui.show.cards : h.trick;
    mid = `<div class="kslots">${cards.map(t => `<div class="kslot s${t.seat}">${cardHTML(t.card, ui.show && ui.show.lit === t.seat ? 'take' : '', 'div', `data-t="${t.card.id}"`)}</div>`).join('')}</div>`;
  }
  $('ktable').innerHTML = (dom || calling ? `<div class="kseats">${plate(3)}${plate(2)}${plate(1)}</div>` : plate(1) + plate(2) + plate(3)) + mid;
  renderHand();
  const turn = myTurn(), can = turn ? new Set(K.legal(st, 0).map(c => c.id)) : null;
  $('kmine').classList.toggle('turn', (turn && !!can.size) || ((st.phase === 'declare' || st.phase === 'bid') && h.turn === 0));
  $('kme').innerHTML = plate(0) + `<div class="kt">totale ${sign(st.score[0])}</div>`;
  $('klast').disabled = !h.last || dom;
  $('kact').innerHTML = ask && st.phase === 'bid' ? bidHTML(h)
    : ask ? `<span class="hint">${h.sold ? 'Hai comprato: quale seme comanda?' : h.auction ? 'Nessuno compra: scegli tu il seme' : 'Quale seme comanda?'}</span><div class="ksuits">${K.SUITS.map(s => `<button class="chip alt" data-trump="${s}">${sym(s)}${CardArt.suitName(s)}</button>`).join('')}</div>${K.canSell(st) ? `<span class="hint">Oppure vendi la scelta. Quante prese chiedi?</span><div class="kprice">${[1, 2, 3, 4, 5, 6].map(n => `<button class="chip" data-sell="${n}" aria-label="Vendi a ${n}">${n}</button>`).join('')}</div>` : ''}`
    : `<span class="hint">${hint(turn, can)}</span>`;
}
function renderHand() {
  // la mia mano: su due file quando le carte sono tante e lo schermo è stretto
  const mine = order(st.hand.hands[0]), turn = myTurn(), can = turn ? new Set(K.legal(st, 0).map(c => c.id)) : null;
  const box = $('khand'), W = box.clientWidth, H = innerHeight, land = matchMedia('(orientation:landscape) and (max-height:640px)').matches;
  const two = W < 520 && mine.length > 7, per = two ? Math.ceil(mine.length / 2) : mine.length;
  const w = Math.round(Math.min(W * .2, land ? H * .165 : H * .125, 92)), gap = Math.min(w + 6, (W - w - 4) / Math.max(1, per - 1));
  box.style.setProperty('--hw', w + 'px');
  const row = cs => `<div class="krow">${cs.map((c, i) => cardHTML(c, 'hand' + (can && !can.has(c.id) && dim() ? ' no' : '') + (ui.sel === c.id ? ' sel' : ''), 'button',
    `data-id="${c.id}" style="margin-left:${i ? Math.round(gap - w) : 0}px"${can && (can.has(c.id) || (!dim() && can.size)) ? '' : ' disabled'}`)).join('')}</div>`;
  box.innerHTML = two ? row(mine.slice(0, per)) + row(mine.slice(per)) : row(mine);
  box.classList.toggle('two', two);
}
const prese = n => n === 1 ? '1 presa' : n + ' prese';
function saleTip({ buyer, price }) {
  const d = st.dealer;
  return buyer === 0 ? `Hai comprato a ${price}: ${price === 1 ? 'la tua prima presa va' : `le tue prime ${price} prese vanno`} a ${NAMES[d]}, ogni presa mancante ti costa 2 punti.`
    : `${NAMES[buyer]} ha comprato a ${price}: ${price === 1 ? 'la sua prima presa va' : `le sue prime ${price} prese vanno`} a ${d ? NAMES[d] : 'te'}, ogni presa mancante costa 2 punti.`;
}
function bidHTML(h) {
  const m = h.auction.min, who = h.sold ? `${NAMES[h.sold.buyer]} offre ${prese(h.sold.price)}` : `${NAMES[st.dealer]} vende a ${prese(m)}`;
  return `<span class="hint">${who}. ${h.sold ? 'Rilanci?' : 'Compri?'}</span><div class="kbid"><button class="chip alt" data-bid="0">Passo</button>${[m, m + 1, m + 2].filter(n => n <= K.MAX_PRICE).map(n => `<button class="chip" data-bid="${n}">Compro a ${n}</button>`).join('')}</div>`;
}
// aiuti: frase sotto la mano e carte non giocabili scurite; si spengono uno per uno dal menu del King.
// kingHints è la vecchia scelta unica: chi l'aveva spenta voleva togliere la frase
const phrase = () => App.prefs.kingPhrase !== undefined ? App.prefs.kingPhrase : App.prefs.kingHints !== false;
const dim = () => App.prefs.kingDim !== false;
// se le carte non si scuriscono, il motivo si dice solo a chi tocca una carta non valida
function whyNot() {
  const h = st.hand, sn = CardArt.suitName;
  if (h.type === 'domino') return 'Questa carta non si può ancora attaccare';
  if (!h.trick.length) return `Non puoi ancora aprire a ${sn(K.lockedSuit(h))}`;
  const lead = h.trick[0].card.s;
  return h.hands[0].some(c => c.s === lead) ? `Devi rispondere a ${sn(lead)}` : 'Questa carta non si scarta alla prima presa';
}
function hint(turn, can) {
  if (!turn || (!phrase() && !(st.hand.type === 'domino' && !can.size))) return '';
  const h = st.hand;
  if (h.type === 'domino' && !can.size) return 'Non hai carte da attaccare: passi';
  if (ui.sel) return 'Toccala ancora, o tocca la tavola, per giocarla';
  if (h.type === 'domino') return 'Tocca una carta da attaccare';
  return h.trick.length ? (can.size && [...can][0][0] === h.trick[0].card.s ? `Rispondi a ${CardArt.suitName(h.trick[0].card.s)}` : `Non hai ${CardArt.suitName(h.trick[0].card.s)}: gioca quello che vuoi`) : 'Apri tu: tocca una carta';
}
const say = t => { $('kinfo').textContent = t; };
const seatEl = s => s ? $('ktable').querySelector(`[data-seat="${s}"]`) : $('khand');
const center = r => [r.left + r.width / 2, r.top + r.height / 2];
const visible = () => !$('king').hidden;
const paused = () => !visible() || Intro.open() || (!$('ov').hidden && App.panelKind() !== 'kend');

// ---------- svolgimento ----------
async function deal() {
  const game = st, h = st.hand;
  ui.moving = true; ui.sel = null; ui.show = null;
  render();
  say(h.type === 'domino' ? `Apre ${h.turn ? NAMES[h.turn] : 'tu'}, che ha il 7 di ${CardArt.suitName('Q')}`.replace('Apre tu, che ha', 'Apri tu, che hai') : `Dà le carte ${st.dealer ? NAMES[st.dealer] : 'il tuo posto'}`.replace('Dà le carte il tuo posto', 'Dai tu le carte'));
  Sfx.play('deal', 13, .05);
  const from = center(seatEl(st.dealer).getBoundingClientRect());
  if (!RM) $('khand').querySelectorAll('.card').forEach((e, i) => {
    const [x, y] = center(e.getBoundingClientRect());
    e.animate([{ transform: `translate(${from[0] - x}px,${from[1] - y}px) scale(.5)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, delay: i * 50, easing: EASE, fill: 'backwards' });
  });
  banner(info(h.type)[0]);
  await pause(1500);
  if (st !== game) return;
  ui.moving = false; render(); step();
}
function banner(text) {
  if (RM) return;
  const [x, y] = center($('ktable').getBoundingClientRect()), d = document.createElement('div');
  d.className = 'scopa kbanner'; d.textContent = text; d.style.left = x + 'px'; d.style.top = y + 'px';
  document.body.appendChild(d);
  d.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(.6)' }, { opacity: 1, transform: 'translate(-50%,-50%)', offset: .2 }, { opacity: 1, transform: 'translate(-50%,-50%)', offset: .8 }, { opacity: 0, transform: 'translate(-50%,-70%)' }],
    { duration: 1700, easing: 'ease-out' }).finished.then(() => d.remove());
}
async function move(seat, id) {
  if (ui.moving) return;
  const game = st, srcEl = seat ? seatEl(seat) : $('khand').querySelector(`[data-id="${id}"]`), src = srcEl && srcEl.getBoundingClientRect();
  const mv = K.play(st, seat, id);
  if (!mv) return;
  ui.moving = true; ui.sel = null;
  save();
  try {
    if (!mv.card) { say(seat ? `${NAMES[seat]} passa` : 'Passi'); render(); await pause(450); return; }
    ui.show = mv.end ? { cards: mv.end.cards } : null;
    render();
    say(`${seat ? NAMES[seat] + ' gioca' : 'Hai giocato'} ${CardArt.label(mv.card)}`);
    Sfx.play('card');
    const el = $('ktable').querySelector(`[data-t="${mv.card.id}"]`);
    if (el && src && !RM) {
      const n = el.getBoundingClientRect(), [sx, sy] = center(src), [nx, ny] = center(n);
      const k = seat ? .5 : src.width / n.width;
      await el.animate([{ transform: `translate(${sx - nx}px,${sy - ny}px) scale(${k}) rotate(${seat ? 8 : -5}deg)`, opacity: seat ? .3 : 1 }, { transform: 'none', opacity: 1 }], { duration: 340, easing: EASE }).finished;
    }
    if (st !== game || !mv.end) return;
    const e = mv.end;
    ui.show.lit = e.winner; render();
    say(`${e.winner ? NAMES[e.winner] + ' prende' : 'Prendi tu'}${e.pts ? ': ' + sign(e.pts) : ''}`);
    await pause(e.pts && !K.isPos(st.hand.type) ? 1050 : 750);
    if (st !== game || !visible()) return;
    Sfx.play('capture', 4);
    const to = center(seatEl(e.winner).getBoundingClientRect());
    if (!RM) await Promise.all([...$('ktable').querySelectorAll('.kslot .card')].map((c, i) => {
      const [x, y] = center(c.getBoundingClientRect());
      return c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${to[0] - x}px,${to[1] - y}px) scale(.35)`, opacity: .1 }], { duration: 380, delay: i * 30, easing: 'cubic-bezier(.55,0,.8,.3)', fill: 'forwards' }).finished;
    }));
  } finally {
    if (st === game) { ui.moving = false; ui.show = null; render(); step(); }
  }
}
function step() {
  clearTimeout(ui.timer);
  if (!st || ui.moving || paused()) return;
  const h = st.hand, t = h.turn, wait = (f, ms) => { ui.timer = setTimeout(() => { if (!paused() && !ui.moving) f(); }, ms); };
  if (st.phase === 'handEnd' || st.phase === 'gameOver') return wait(showEnd, 500);
  if (st.phase === 'declare') {
    if (!t) return;
    if (!K.canSell(st)) { say(h.sold ? `${NAMES[t]} compra a ${h.sold.price} e sceglie il seme` : `${NAMES[t]} sceglie il seme che comanda`); return wait(() => trump(K.chooseTrump(st, t, st.level)), 1300); }
    say(`${NAMES[t]} guarda le sue carte`);
    return wait(() => { const p = K.choosePrice(st, t, st.level); p ? sell(p) : trump(K.chooseTrump(st, t, st.level)); }, 1100);
  }
  if (st.phase === 'bid') { if (t) wait(() => offer(t, K.chooseBid(st, t, st.level)), 1000); return; }
  if (t) return wait(() => move(t, K.chooseMove(st, t, st.level)), h.type === 'domino' ? 420 : 380);
  const can = K.legal(st, 0);
  if (!can.length) return wait(() => move(0, null), 1100);
  if (h.hands[0].length === 1 && h.type !== 'domino') return wait(() => move(0, can[0].id), 450); // ultima carta: va da sé
}
function sell(price) {
  if (!K.sell(st, price)) return;
  Sfx.play('knock'); save(); render();
  const t = st.dealer;
  say(`${t ? NAMES[t] + ' vende' : 'Vendi'} la scelta a ${prese(price)}`);
  banner(`${t ? NAMES[t] + ' vende' : 'Vendi'} a ${price}`);
  step();
}
function offer(seat, price) {
  if (!K.bid(st, seat, price)) return;
  Sfx.play(price ? 'knock' : 'click'); save(); render();
  say(price ? `${seat ? NAMES[seat] + ' compra' : 'Compri'} a ${prese(price)}` : `${seat ? NAMES[seat] + ' passa' : 'Passi'}`);
  step();
}
function trump(s) {
  const t = st.hand.turn;
  if (!K.declare(st, s)) return;
  Sfx.play('knock'); save(); render();
  say(`${t ? NAMES[t] + ' ha scelto' : 'Hai scelto'} ${CardArt.suitName(s)}. ${st.hand.turn ? 'Apre ' + NAMES[st.hand.turn] : 'Apri tu'}`);
  banner(`Comanda ${CardArt.suitName(s)}`);
  step();
}

// ---------- pannelli ----------
function sheet() {
  const cell = p => `<td class="${p < 0 ? 'kn' : 'p'}">${p ? sign(p) : '0'}</td>`;
  return `<table class="ksheet"><thead><tr><th></th>${NAMES.map(n => `<th>${n}</th>`).join('')}</tr></thead><tbody>
    ${K.HANDS.map((t, i) => { const r = st.history[i], n = info(t, r && r.trump)[0];
      return `<tr class="${r ? '' : 'todo'}"><td>${n}</td>${r ? r.pts.map(cell).join('') : '<td></td>'.repeat(4)}</tr>`; }).join('')}
    <tr class="tot"><td>Totale</td>${st.score.map(cell).join('')}</tr></tbody></table>`;
}
const showSheet = () => App.openPanel(`<h2>Segnapunti</h2>${sheet()}<button class="big" data-act="close">Torna al gioco</button>`, 'king');
function showEnd() {
  const r = st.history[st.history.length - 1], over = st.phase === 'gameOver';
  let head, foot;
  if (over) {
    const w = st.winners, me = w.includes(0), place = 1 + st.score.filter(p => p > st.score[0]).length;
    head = me ? `<h2><span class="trophy">${App.TROPHY}</span>${w.length > 1 ? 'Primo posto a pari merito!' : 'Hai vinto!'}</h2>`
      : `<h2>${w.length > 1 ? 'Vincono' : 'Vince'} ${w.map(i => NAMES[i]).join(' e ')}</h2><p>Sei arrivato ${['', '', 'secondo', 'terzo', 'quarto'][place]} con ${sign(st.score[0])}.</p>`;
    head += sheet();
    foot = '<button class="big" data-king="new">Nuova partita</button><button class="big sec" data-act="home">Menu</button>';
    if (!st.counted) {
      st.counted = true; save();
      stats.played++; stats.places += place; stats.lv[st.level][0]++;
      stats.best = stats.best === null ? st.score[0] : Math.max(stats.best, st.score[0]);
      if (me) { stats.won++; stats.lv[st.level][1]++; stats.streak++; stats.bestStreak = Math.max(stats.bestStreak, stats.streak); } else stats.streak = 0;
      saveStats();
      if (me) { Sfx.play('win'); App.confetti(); } else Sfx.play('lose');
    }
  } else {
    const [n, tip] = info(K.HANDS[st.handNo]);
    const x = r.sold, nm = i => i ? NAMES[i] : 'te';
    head = `<h2>${info(r.type, r.trump)[0]}</h2><p class="muted">Smazzata ${st.handNo} di 13</p>
      ${x ? `<p>${x.buyer ? NAMES[x.buyer] + ' ha' : 'Hai'} comprato da ${nm(r.dealer)} a ${x.price} e ${x.buyer ? 'ha' : 'hai'} fatto ${prese(x.made)}${x.made < x.price ? `: ne ${x.price - x.made === 1 ? 'manca 1' : 'mancano ' + (x.price - x.made)}, a 2 punti ${x.price - x.made === 1 ? '' : 'l’una'}`.trimEnd() : ''}.</p>` : ''}
      <table><thead><tr><th></th><th>Smazzata</th><th>Totale</th></tr></thead><tbody>${NAMES.map((x, i) => `<tr><td>${x}</td><td class="${r.pts[i] < 0 ? 'kn' : 'p'}">${sign(r.pts[i])}</td><td><b>${sign(st.score[i])}</b></td></tr>`).join('')}</tbody></table>
      <div class="knext"><span>Adesso</span><b>${n}</b><p>${tip}</p></div>`;
    foot = '<button class="big" data-king="next">Gioca</button>';
  }
  App.openPanel(head + foot, 'kend');
}
function homeHTML() {
  const over = !!st && st.phase === 'gameOver', saved = st && (!over || !st.counted); // finita ma col risultato ancora da vedere
  return `<h2>King</h2><p class="muted">Tredici smazzate, ognuna con la sua regola: prima si evita, poi si prende.</p>
    ${saved ? `<button class="big" data-act="resume">${over ? 'Vedi il risultato' : `Riprendi, smazzata ${st.handNo} di 13`}</button>` : ''}
    <h3>${saved ? 'Oppure inizia una nuova partita' : 'Nuova partita'}</h3>
    <div class="modes"><button class="mode" data-king="new"><span class="ic">♚&#xFE0E;</span><div><b>Tu contro tre computer</b><span>Ognuno per sé, vince chi ha più punti</span></div></button></div>`;
}
const TIP = { facile: 'Ogni tanto gioca carte a caso.', normale: 'Gioca con buon senso, ma non fa calcoli.', difficile: 'Ricorda chi è rimasto senza un seme e prova molte partite possibili prima di giocare.' };
const levelTip = (k, chosen) => TIP[k] + (chosen && st && st.phase !== 'gameOver' && st.level !== k ? ' Vale dalla prossima partita.' : '');
function rulesHTML() {
  const sn = CardArt.suitName, [F, D, R] = CardArt.figNames();
  return `<h2>Regole del King</h2><div class="rules">
    <p>Si gioca in quattro, ognuno per sé, con 52 carte: tredici a testa. L’asso è la più alta, poi ${R}, ${D}, ${F}, 10 e giù fino al 2. Chi sta alla destra del mazziere apre; gli altri rispondono con lo stesso seme e, se non ce l’hanno, giocano quello che vogliono. Prende la carta più alta del seme di apertura, e chi prende apre la presa dopo.</p>
    <p>La partita è fatta di tredici smazzate, sempre in quest’ordine. Le prime sette fanno perdere punti, l’ottava è il domino, le ultime cinque li fanno guadagnare. Alla fine la somma dei quattro punteggi fa sempre zero.</p>
    <table class="ksheet"><tbody>${K.HANDS.filter((t, i, a) => a.indexOf(t) === i).map(t => { const [n, tip] = info(t); return `<tr><td><b>${n}</b>${t === 'dich' ? ' (quattro, una per mazziere)' : ''}<br>${tip}</td></tr>`; }).join('')}</tbody></table>
    <p>Quando contano i ${sn('C')}, il ${R} di ${sn('C')} o l’8 di ${sn('Q')}, non si può aprire con quel seme finché qualcuno non lo ha scartato, a meno di avere solo quello. Lo stesso vale per il seme che comanda nelle dichiarazioni. Nella smazzata senza ${sn('C')} non si scartano ${sn('C')} alla prima presa.</p>
    <p>Nelle dichiarazioni il mazziere può vendere la scelta del seme, chiedendo un certo numero di prese. Gli altri, a partire dalla sua destra, comprano a quel prezzo, rilanciano o passano; chi passa esce dall’asta. Chi offre di più sceglie il seme e le sue prime prese, fino al prezzo, valgono per il mazziere. Per ogni presa che manca paga al mazziere 2 punti. Se nessuno compra, sceglie il mazziere. Apre sempre chi sta alla destra del mazziere.</p>
    <p>Nel domino comincia chi ha il 7 di ${sn('Q')}. Si mettono gli altri 7 o si continua una scala dello stesso seme, in su fino al ${R} e in giù fino all’asso. Chi può giocare deve farlo, altrimenti passa. Il primo che finisce prende un punto per ogni carta rimasta in mano agli altri.</p>
    <p>Quando tutte le carte che contano sono cadute, la smazzata si chiude subito.</p>
    </div><button class="big" data-act="back">Indietro</button>`;
}
function houseHTML() {
  const R0 = Object.assign({}, K.RULES, App.prefs.kingRules), v = R0.primaMano, [F, D, R] = CardArt.figNames();
  const b = (x, l, k = 'primaMano') => `<button class="${R0[k] === x ? 'on' : ''}" data-king="rule" data-k="${k}" data-v="${x}">${l}</button>`;
  return `<h2>Regole della casa</h2><p class="muted">Valgono subito, anche nella partita in corso.</p>
    <h3>Dichiarazioni</h3><div class="seg two">${b(true, 'Con l’asta', 'asta')}${b(false, 'Senza asta', 'asta')}</div>
    <p class="muted lvl">${R0.asta ? 'Il mazziere può vendere la scelta del seme in cambio di prese.' : 'Il seme lo sceglie sempre il mazziere.'}</p>
    <h3>${R}, ${F} e ${D} alla prima presa</h3><div class="seg two">${b(false, 'Si scartano')}${b(true, 'Non si scartano')}</div>
    <p class="muted lvl">${v ? `Nelle prime due smazzate, alla prima presa, chi non ha il seme non può liberarsi delle figure che costano, se ha altro.` : 'Chi non ha il seme di apertura può liberarsi subito delle figure che costano.'}</p>
    <button class="big" data-act="back">Fatto</button>`;
}
function statsHTML() {
  const S = stats, tile = (n, l) => `<div class="stile"><b>${n}</b><span>${l}</span></div>`;
  return `<h2>Statistiche del King</h2>${S.played ? '' : '<p class="muted">Non hai ancora finito una partita: i numeri si riempiono man mano che giochi.</p>'}
    <div class="stiles">${tile(S.played, 'partite')}${tile(S.won, 'vinte')}${tile(S.played ? (S.places / S.played).toFixed(1).replace('.', ',') : '–', 'posto medio')}
    ${tile(S.streak, 'serie attuale')}${tile(S.bestStreak, 'serie migliore')}${tile(S.best === null ? '–' : sign(S.best), 'record di punti')}</div>
    <h3>Vittorie per livello</h3>${App.levelBars(S.lv)}
    <button class="big" data-act="back">Indietro</button><button class="tskip" data-king="reset">Azzera le statistiche</button>`;
}
// aiuti durante il gioco, nel menu principale del King: due interruttori indipendenti
function hintsHTML() {
  const row = (k, on, t, d) => `<button class="switch" role="switch" aria-checked="${on}" data-king="help" data-k="${k}"><span><b>${t}</b><small>${d}</small></span><i></i></button>`;
  return `<h3>Aiuti</h3>${row('kingPhrase', phrase(), 'Frase sotto la mano', 'Ti ricorda cosa fare, come «Rispondi a fiori»')}
    ${row('kingDim', dim(), 'Scurisci le carte non giocabili', 'Restano chiare solo quelle che puoi giocare')}`;
}
function newGame() {
  clearTimeout(ui.timer);
  st = K.newGame({ level: App.prefs.level, rules: App.prefs.kingRules || {} });
  save(); App.closePanel(); deal();
}
function act(b) {
  const a = b.dataset.king;
  if (a === 'new') newGame();
  else if (a === 'next') { K.startHand(st); save(); App.closePanel(); deal(); }
  else if (a === 'help') { App.prefs[b.dataset.k] = b.getAttribute('aria-checked') !== 'true'; App.save(); render(); const p = $('panel'), y = p.scrollTop; App.showHome(); p.scrollTop = y; }
  else if (a === 'rule') {
    App.prefs.kingRules = Object.assign({}, App.prefs.kingRules, { [b.dataset.k]: b.dataset.v === 'true' });
    if (st) { st.rules = Object.assign({}, K.RULES, App.prefs.kingRules); save(); }
    App.save(); render(); App.openPanel(houseHTML(), 'king');
  } else if (a === 'reset') {
    if (b.dataset.sure) { stats = blank(); saveStats(); App.openPanel(statsHTML(), 'king'); App.toast('Statistiche azzerate'); }
    else { b.dataset.sure = 1; b.textContent = 'Tocca di nuovo per confermare'; }
  }
}

// ---------- eventi ----------
function playSel() { const id = ui.sel; if (id && myTurn()) move(0, id); }
$('khand').addEventListener('click', e => {
  const b = e.target.closest('button.card');
  if (!b || b.disabled || !myTurn()) return;
  if (!K.legal(st, 0).some(c => c.id === b.dataset.id)) {
    if (!RM) b.animate([0, -6, 6, -4, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 260 });
    say(whyNot()); return;
  }
  if (ui.sel === b.dataset.id) return playSel();
  ui.sel = b.dataset.id; Sfx.play('click'); render();
});
$('ktable').addEventListener('click', playSel);
$('kact').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || ui.moving || st.hand.turn !== 0) return;
  if (b.dataset.trump) trump(b.dataset.trump);
  else if (b.dataset.sell) sell(+b.dataset.sell);
  else if (b.dataset.bid) offer(0, +b.dataset.bid);
});
$('kmenu').addEventListener('click', () => { clearTimeout(ui.timer); App.showHome(); });
$('ksound').addEventListener('click', () => App.cycleSound());
$('kpts').addEventListener('click', () => { if (st) { clearTimeout(ui.timer); showSheet(); } });
$('klast').addEventListener('click', () => {
  const l = st && st.hand.last; if (!l) return;
  clearTimeout(ui.timer);
  App.openPanel(`<h2>Ultima presa</h2><p>${l.winner ? NAMES[l.winner] + ' ha preso' : 'Hai preso tu'}${l.pts ? ', ' + sign(l.pts) + (Math.abs(l.pts) === 1 ? ' punto' : ' punti') : ''}.</p>
    <div class="last klastc">${l.cards.map(t => `<div>${cardHTML(t.card, t.seat === l.winner ? 'played' : '')}<span>${NAMES[t.seat]}</span></div>`).join('')}</div><button class="big" data-act="close">Torna al gioco</button>`, 'king');
});
// schermo girato, o telefono pieghevole aperto e chiuso: la mano si risistema anche a metà di una mossa
new ResizeObserver(() => { if (!st || $('king').hidden) return; ui.moving ? renderHand() : render(); }).observe($('king'));

window.King = {
  changedRules: () => { const r = App.prefs.kingRules || {}; return Object.keys(K.RULES).some(k => r[k] !== undefined && r[k] !== K.RULES[k]); },
  hintsHTML,
  homeHTML, rulesHTML, houseHTML, statsHTML, levelTip, act, render,
  status: () => st && st.phase !== 'gameOver' ? `In corso, ${st.handNo} di 13` : '', resume() { render(); step(); }, hide() { clearTimeout(ui.timer); }
};
}
