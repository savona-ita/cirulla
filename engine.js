/* Cirulla: motore di gioco (regole, punteggi, giocatore computer).
   Funziona sia nel browser (window.Cirulla) sia in Node (module.exports). */
(function (root) {
  'use strict';

  const SUITS = ['C', 'Q', 'F', 'P']; // cuori, quadri (denari), fiori, picche
  const SYM = { C: '♥\uFE0E', Q: '♦\uFE0E', F: '♣\uFE0E', P: '♠\uFE0E' };
  const SUIT_NAME = { C: 'cuori', Q: 'quadri', F: 'fiori', P: 'picche' };
  const RANKS = ['A', '2', '3', '4', '5', '6', '7', 'F', 'D', 'R']; // fante, donna, re
  const PRIM = { 1: 16, 2: 12, 3: 13, 4: 14, 5: 15, 6: 18, 7: 21, 8: 10, 9: 10, 10: 10 };
  const DEN = 'Q';

  const mk = (s, v) => ({ id: s + v, s, v });
  const newDeck = () => SUITS.flatMap(s => Array.from({ length: 10 }, (_, i) => mk(s, i + 1)));
  function shuffle(a, rnd) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const label = c => RANKS[c.v - 1] + SYM[c.s];
  const teamOf = seat => seat % 2;
  const isMatta = (st, c) => !!st.mattaSuit && c.s === st.mattaSuit && c.v === 7;
  const val = c => c.pv || c.v; // valore in gioco: la Matta dopo la bussata tiene il valore dichiarato
  const sum = a => a.reduce((t, c) => t + val(c), 0);

  function newGame(o) {
    o = o || {};
    const n = o.mode === 2 ? 4 : 2;
    const st = {
      ver: 1, n, mode: n === 4 ? 2 : 1,
      mattaSuit: o.mattaSuit === undefined ? 'C' : o.mattaSuit,
      target: o.target || 51,
      score: [0, 0], dealer: Math.floor((o.rnd || Math.random)() * n),
      manual: !!o.manual, level: o.level || null, rules: o.rules ? Object.assign({}, o.rules) : null, handNo: 0, phase: 'play', events: [], winner: null, lastScore: null
    };
    st.dealer = (st.dealer + n - 1) % n; // startHand avanza il mazziere
    startHand(st, o.rnd);
    return st;
  }

  // Somma della tavola iniziale: 30, 15 oppure 0 (la Matta vale ciò che serve)
  function initialTable(st, table) {
    const fixed = sum(table.filter(c => !isMatta(st, c)));
    const m = table.some(c => isMatta(st, c));
    if (!m) return fixed === 30 ? 30 : fixed === 15 ? 15 : 0;
    for (const t of [30, 15]) if (fixed + 1 <= t && t <= fixed + 10) return t;
    return 0;
  }

  function startHand(st, rnd) {
    rnd = rnd || Math.random;
    st.handNo++;
    st.dealer = (st.dealer + 1) % st.n;
    st.events = [];
    let deck, table, redeals = 0;
    for (;;) {
      deck = shuffle(newDeck(), rnd);
      table = deck.splice(0, 4);
      if (table.filter(c => c.v === 1).length < 2) break;
      redeals++;
    }
    if (redeals) st.events.push({ type: 'monte', n: redeals });
    const h = {
      deck, table,
      hands: Array.from({ length: st.n }, () => []),
      piles: [[], []], scope: [0, 0], buone: [0, 0], buoneLog: [], revealed: {},
      lastTaker: null, turn: (st.dealer + 1) % st.n, plays: 0, lastMove: null, round: 0
    };
    st.hand = h;
    st.phase = 'play';
    // capotùn: quattro carte uguali in tavola (o tre uguali più la Matta) e chi dà vince la partita
    const nm = table.filter(c => !isMatta(st, c));
    if (rule(st, 'capotun') && nm.every(c => c.v === nm[0].v) && nm.length >= 3) {
      dealRound(st);
      st.phase = 'gameOver'; st.winner = teamOf(st.dealer); st.capotun = true;
      st.lastScore = { rows: [], tot: [0, 0], capotto: null };
      st.events.push({ type: 'capotun', seat: st.dealer, cards: table.slice() });
      return;
    }
    const s = initialTable(st, table);
    if (s) {
      const t = teamOf(st.dealer), sc = s === 30 ? 2 : 1;
      h.piles[t].push(...table);
      h.scope[t] += sc;
      h.lastTaker = st.dealer;
      st.events.push({ type: 'tavola', seat: st.dealer, sum: s, scope: sc, cards: table.slice() });
      h.lastTake = { seat: st.dealer, card: null, taken: table.slice(), kind: 'tavola', sum: s, scope: sc, scopa: true };
      h.table = [];
    }
    dealRound(st);
  }

  // Bàrsega (somma < 10) = 3 punti, decino (tris) = 10 punti. La Matta fa da jolly.
  function buona(st, cards) {
    if (cards.length !== 3) return null;
    const others = cards.filter(c => !isMatta(st, c));
    const m = cards.length - others.length;
    if (others.every(c => c.v === others[0].v)) return { kind: 'decino', pts: 10, mv: others.length ? others[0].v : 1 };
    if (sum(others) + m < 10) return { kind: 'barsega', pts: 3, mv: 1 };
    return null;
  }

  function dealRound(st) {
    const h = st.hand;
    h.round++;
    for (let i = 0; i < st.n; i++) {
      const seat = (st.dealer + 1 + i) % st.n;
      h.hands[seat] = h.deck.splice(0, 3);
    }
    for (let i = 0; i < st.n; i++) {
      const seat = (st.dealer + 1 + i) % st.n;
      const b = buona(st, h.hands[seat]);
      if (seat === 0 && st.manual) h.pending = b;     // il giocatore deve bussare da sé
      else if (b) applyBuona(st, seat, b);
    }
    if (h.round > 1) st.events.push({ type: 'deal', round: h.round });
    h.turn = (st.dealer + 1) % st.n;
  }

  function applyBuona(st, seat, b) {
    const h = st.hand;
    h.buone[teamOf(seat)] += b.pts;
    h.hands[seat].forEach(c => {
      h.revealed[c.id] = true;
      if (isMatta(st, c) && b.mv !== 7) c.pv = b.mv;   // la Matta resta con il valore dichiarato
    });
    const e = { type: 'buona', seat, kind: b.kind, pts: b.pts, cards: h.hands[seat].slice() };
    h.buoneLog.push(e);
    st.events.push(e);
  }

  // Il giocatore bussa: vale solo con tre carte in mano, prima di giocarne una.
  function canKnock(st, seat) {
    const h = st.hand;
    return st.phase === 'play' && h.turn === seat && h.hands[seat].length === 3 && h.knocked !== h.round;
  }
  function knock(st, seat) {
    const h = st.hand;
    if (!canKnock(st, seat)) return null;
    h.knocked = h.round;
    const b = h.pending;
    h.pending = null;
    if (b) applyBuona(st, seat, b);
    return b || false;
  }

  function subsets(table, target, minSize) {
    const out = [], n = table.length;
    for (let m = 1; m < (1 << n); m++) {
      let s = 0;
      const ids = [];
      for (let i = 0; i < n; i++) if (m >> i & 1) { s += val(table[i]); ids.push(table[i].id); }
      if (s === target && ids.length >= minSize) out.push(ids);
    }
    return out;
  }

  // Tutte le prese possibili con la carta c. Se l'elenco non è vuoto, prendere è obbligatorio.
  // regole personalizzabili; senza indicazioni valgono quelle classiche
  const RULES = { presa: 'uguale', asso: true, ultimaScopa: false, capotto: true, capotun: false };
  const rule = (st, k) => (st.rules && st.rules[k] !== undefined ? st.rules[k] : RULES[k]);

  function options(st, c) {
    const T = st.hand.table;
    if (!T.length) return [];
    const cv = val(c);
    if (rule(st, 'asso') && cv === 1 && !T.some(x => val(x) === 1)) return [{ ids: T.map(x => x.id), kind: 'asso' }];
    const out = [];
    const eq = T.filter(x => val(x) === cv);
    eq.forEach(x => out.push({ ids: [x.id], kind: 'valore' }));
    if (!eq.length || rule(st, 'presa') === 'libera') subsets(T, cv, 2).forEach(ids => out.push({ ids, kind: 'somma' }));
    if (cv < 15) subsets(T, 15 - cv, 1).forEach(ids => out.push({ ids, kind: '15' }));
    return out;
  }

  function play(st, seat, cardId, optIdx) {
    const h = st.hand;
    if (st.phase !== 'play' || h.turn !== seat) throw new Error('Non è il turno di ' + seat);
    const hand = h.hands[seat];
    const i = hand.findIndex(c => c.id === cardId);
    if (i < 0) throw new Error('Carta non in mano: ' + cardId);
    const card = hand[i];
    const opts = options(st, card);
    hand.splice(i, 1);
    delete h.revealed[card.id];
    if (seat === 0 && h.pending) {                     // non ha bussato: la buona è persa
      st.events.push({ type: 'persa', kind: h.pending.kind, pts: h.pending.pts });
      h.pending = null;
    }
    const last = h.deck.length === 0 && h.hands.every(x => x.length === 0);
    const mv = { seat, card, taken: [], scopa: false, kind: null, last };
    if (opts.length) {
      const o = opts[Math.max(0, Math.min(opts.length - 1, optIdx | 0))];
      const t = teamOf(seat);
      mv.taken = h.table.filter(c => o.ids.includes(c.id));
      h.table = h.table.filter(c => !o.ids.includes(c.id));
      h.piles[t].push(card, ...mv.taken);
      h.lastTaker = seat;
      mv.kind = o.kind;
      h.lastTake = mv;
      if (!h.table.length && (!last || rule(st, 'ultimaScopa'))) { h.scope[t]++; mv.scopa = true; }
    } else {
      h.table.push(card);
    }
    h.plays++;
    h.lastMove = mv;
    if (h.hands.every(x => x.length === 0)) {
      if (h.deck.length) dealRound(st);
      else endHand(st);
    } else {
      h.turn = (h.turn + 1) % st.n;
    }
    return mv;
  }

  function primiera(pile) {
    let tot = 0;
    for (const s of SUITS) {
      const best = Math.max(0, ...pile.filter(c => c.s === s).map(c => PRIM[c.v]));
      if (!best) return 0;
      tot += best;
    }
    return tot;
  }

  function scoreHand(st) {
    const h = st.hand, P = h.piles;
    const has = (p, id) => p.some(c => c.id === id);
    const rows = [];
    const add = (name, val, pts) => rows.push({ name, val, pts });
    const cmp = (a, b, min) => a > b && a >= min ? [1, 0] : b > a && b >= min ? [0, 1] : [0, 0];
    add('Scope', h.scope.slice(), h.scope.slice());
    add('Bussate', h.buone.map(x => x ? '+' + x : '–'), h.buone.slice());
    const nc = P.map(p => p.length);
    add('Carte', nc, cmp(nc[0], nc[1], 21));
    const nd = P.map(p => p.filter(c => c.s === DEN).length);
    add('Denari', nd, cmp(nd[0], nd[1], 6));
    add('Settebello', P.map(p => has(p, 'Q7') ? '✓' : '–'), P.map(p => has(p, 'Q7') ? 1 : 0));
    const pr = P.map(primiera);
    add('Primiera', pr, cmp(pr[0], pr[1], 1));
    const grande = P.map(p => ['Q8', 'Q9', 'Q10'].every(id => has(p, id)) ? 5 : 0);
    add('Grande', grande.map(x => x ? '✓' : '–'), grande);
    const piccola = P.map(p => {
      if (!['Q1', 'Q2', 'Q3'].every(id => has(p, id))) return 0;
      let pts = 3;
      for (let v = 4; v <= 7 && has(p, 'Q' + v); v++) pts++;
      return pts;
    });
    add('Piccola', piccola.map(x => x ? x : '–'), piccola);
    const tot = [0, 1].map(t => rows.reduce((a, r) => a + r.pts[t], 0));
    const capotto = !rule(st, 'capotto') ? null : nd[0] === 10 ? 0 : nd[1] === 10 ? 1 : null;
    return { rows, tot, capotto };
  }

  function endHand(st) {
    const h = st.hand;
    if (h.table.length && h.lastTaker !== null) {
      const t = teamOf(h.lastTaker);
      h.rest = { team: t, cards: h.table.slice() };
      h.piles[t].push(...h.table);
      h.table = [];
    }
    const sc = scoreHand(st);
    st.lastScore = sc;
    st.score = st.score.map((x, t) => x + sc.tot[t]);
    if (sc.capotto !== null) {
      st.phase = 'gameOver'; st.winner = sc.capotto; st.capotto = true;
    } else if (Math.max(...st.score) >= st.target && st.score[0] !== st.score[1]) {
      st.phase = 'gameOver'; st.winner = st.score[0] > st.score[1] ? 0 : 1;
    } else {
      st.phase = 'handEnd';
    }
  }

  // ---------- Giocatore computer ----------
  function cardWorth(c) {
    let w = 1;
    if (c.s === DEN) w += 1.5;
    if (c.id === 'Q7') w += 10;
    if (c.v === 7) w += 3; else if (c.v === 6) w += 1.5; else if (c.v === 1) w += 1.2;
    if (c.s === DEN && [1, 2, 3, 8, 9, 10].includes(c.v)) w += 2;
    return w;
  }

  // Probabilità che il prossimo giocatore spazzi la tavola lasciata così
  function sweepRisk(st, seat, table, known, peek) {
    if (!table.length) return 0;
    const h = st.hand, nx = (seat + 1) % st.n;
    const S = sum(table), vals = new Set();
    if (S <= 10) vals.add(S);
    if (S < 15 && 15 - S <= 10) vals.add(15 - S);
    if (rule(st, 'asso') && !table.some(c => val(c) === 1)) vals.add(1);
    let size = h.hands[nx].length;
    const lastRoundEnd = h.hands.every((x, i) => i === seat ? x.length <= 1 : x.length === 0);
    if (lastRoundEnd) { if (!h.deck.length) return 0; size = 3; }
    const rev = peek ? h.hands[nx].filter(c => h.revealed[c.id]) : [];   // le carte scoperte le guarda solo chi sa farlo
    if (rev.some(c => vals.has(val(c)))) return 1;
    const hidden = size - (lastRoundEnd ? 0 : rev.length);
    const pool = newDeck().filter(c => !known.has(c.id));
    const u = pool.length, k = pool.filter(c => vals.has(c.v)).length;
    let none = 1;
    for (let i = 0; i < hidden; i++) none *= Math.max(0, (u - k - i)) / Math.max(1, (u - i));
    return 1 - none;
  }

  // Valore atteso delle carte che il prossimo giocatore può prendere dalla tavola lasciata così
  function exposure(st, seat, table, known) {
    if (!table.length) return 0;
    const h = st.hand, nx = (seat + 1) % st.n;
    if (!h.hands[nx].length && !h.deck.length) return 0;
    const rev = h.hands[nx].filter(c => h.revealed[c.id]);
    const hidden = Math.max(0, (h.hands[nx].length || 3) - rev.length);
    const pool = newDeck().filter(c => !known.has(c.id)), u = pool.length;
    const n = table.length, ace = !rule(st, 'asso') || table.some(c => val(c) === 1), all = table.reduce((a, c) => a + cardWorth(c), 0);
    const best = new Array(11).fill(0);
    for (let m = 1; m < (1 << n); m++) {
      let sv = 0, w = 0;
      for (let i = 0; i < n; i++) if (m & (1 << i)) { sv += val(table[i]); w += cardWorth(table[i]); }
      if (sv <= 10) best[sv] = Math.max(best[sv], w);
      if (sv < 15 && 15 - sv <= 10) best[15 - sv] = Math.max(best[15 - sv], w);
    }
    if (!ace) best[1] = all;
    const items = [];
    for (let v = 1; v <= 10; v++) {
      if (!best[v]) continue;
      let p;
      if (rev.some(c => val(c) === v)) p = 1;
      else { const k = pool.filter(c => c.v === v).length; let none = 1; for (let i = 0; i < hidden; i++) none *= Math.max(0, u - k - i) / Math.max(1, u - i); p = 1 - none; }
      items.push([best[v], p]);
    }
    items.sort((a, b) => b[0] - a[0]);
    let e = 0, miss = 1;
    for (const [g, p] of items) { e += g * p * miss; miss *= 1 - p; }
    return e;
  }

  // livelli del computer: quanto rumore nella scelta, quanto teme di lasciare scope, se guarda le carte scoperte
  const LEVELS = {
    facile: { noise: 9, risk: 2, sweep: 6, peek: false, look: 0 },
    normale: { noise: 3, risk: 6, sweep: 10, peek: false, look: 0 },
    difficile: { noise: 0.2, risk: 12, sweep: 12, peek: true, look: 1 }
  };
  function chooseMove(st, seat, rnd, level) {
    rnd = rnd || Math.random;
    const L = LEVELS[level || st.level] || LEVELS.difficile;
    const h = st.hand, hand = h.hands[seat];
    const known = new Set();
    hand.forEach(c => known.add(c.id));
    h.table.forEach(c => known.add(c.id));
    h.piles.forEach(p => p.forEach(c => known.add(c.id)));
    if (L.peek) h.hands.forEach((hh, i) => { if (i !== seat) hh.forEach(c => { if (h.revealed[c.id]) known.add(c.id); }); });
    const last = h.deck.length === 0 && h.hands.every((x, i) => i === seat ? x.length === 1 : x.length === 0);
    let best = null;
    for (const c of hand) {
      const opts = options(st, c);
      const cands = opts.length ? opts.map((o, i) => ({ o, i })) : [{ o: null, i: 0 }];
      for (const { o, i } of cands) {
        let score;
        if (o) {
          const taken = h.table.filter(x => o.ids.includes(x.id));
          const rest = h.table.filter(x => !o.ids.includes(x.id));
          score = cardWorth(c) + taken.reduce((a, x) => a + cardWorth(x), 0);
          if (!rest.length && (!last || rule(st, 'ultimaScopa'))) score += L.sweep;
          score -= L.risk * sweepRisk(st, seat, rest, known, L.peek);
          if (L.look) score -= L.look * exposure(st, seat, rest, known);
        } else {
          const rest = h.table.concat([c]);
          score = -0.8 * cardWorth(c) - L.risk * sweepRisk(st, seat, rest, known, L.peek) - 0.05 * (10 - c.v);
          if (L.look) score -= L.look * exposure(st, seat, rest, known);
        }
        score += rnd() * L.noise;
        if (!best || score > best.score) best = { cardId: c.id, opt: i, score };
      }
    }
    return best;
  }

  const api = {
    SUITS, SYM, SUIT_NAME, RANKS, label, teamOf, isMatta, newGame, startHand,
    val, options, play, chooseMove, LEVELS, RULES, canKnock, knock, scoreHand, buona, initialTable, primiera
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Cirulla = api;
})(typeof window !== 'undefined' ? window : this);
