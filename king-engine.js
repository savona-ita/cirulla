/* King: regole, punteggi e giocatore computer. Nessun accesso al documento, testabile in Node.
   Espone window.King52.
   Carte: { id, s, n } con s = C Q F P (cuori quadri fiori picche) e n = 1..13 (asso, 2-10, fante, donna, re).
   Posti 0..3: si gioca in senso antiorario, 1 è alla destra di 0. */
(function (root) {
  'use strict';
  const SUITS = ['C', 'Q', 'F', 'P'];
  // le 13 smazzate, nell'ordine
  const HANDS = ['kj', 'q', 'q8', 'kh', 'cuori', 'ultime', 'prese', 'domino', 'dich', 'dich', 'dich', 'dich', 'sa'];
  const LEVELS = ['facile', 'normale', 'difficile'];
  const RULES = {
    primaMano: false,  // vero: Re, Fanti e Donne non si scartano nella prima presa delle loro smazzate
    asta: true         // vero: nelle dichiarazioni il mazziere può vendere la scelta del seme
  };
  const MAX_PRICE = 9;
  const rank = c => c.n === 1 ? 14 : c.n; // nelle prese l'asso è la carta più alta
  const next = s => (s + 1) % 4;
  const zeros = () => [0, 0, 0, 0];
  const isPos = t => t === 'dich' || t === 'sa';

  // quanti punti porta una singola carta presa
  function cardPts(type, c) {
    switch (type) {
      case 'kj': return c.n === 13 || c.n === 11 ? -2 : 0;
      case 'q': return c.n === 12 ? -3 : 0;
      case 'q8': return c.s === 'Q' && c.n === 8 ? -8 : 0;
      case 'kh': return c.s === 'C' && c.n === 13 ? -8 : 0;
      case 'cuori': return c.s === 'C' ? -1 : 0;
    }
    return 0;
  }
  // quanti punti porta la presa in sé (no = 0..12)
  function trickPts(type, no) {
    switch (type) {
      case 'ultime': return no >= 11 ? -4 : 0;
      case 'prese': return -1;
      case 'dich': return 1;
      case 'sa': return 2;
    }
    return 0;
  }
  const TOTAL = { kj: -16, q: -12, q8: -8, kh: -8, cuori: -13, ultime: -8, prese: -13, domino: 0, dich: 13, sa: 26 };

  function newDeck() {
    const d = [];
    for (const s of SUITS) for (let n = 1; n <= 13; n++) d.push({ id: s + n, s, n });
    return d;
  }
  function shuffle(a, rnd) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  function newGame(o = {}) {
    const rnd = o.rnd || Math.random;
    const st = { ver: 1, level: o.level || 'normale', rules: Object.assign({}, RULES, o.rules), score: zeros(), history: [],
      handNo: 0, dealer: Math.floor(rnd() * 4), phase: 'handEnd', hand: null };
    startHand(st, rnd);
    return st;
  }
  function startHand(st, rnd = Math.random) {
    if (st.handNo) st.dealer = next(st.dealer);
    st.handNo++;
    const type = HANDS[st.handNo - 1], deck = shuffle(newDeck(), rnd);
    const hands = [0, 1, 2, 3].map(i => deck.slice(i * 13, i * 13 + 13));
    st.hand = { type, trump: null, hands, turn: next(st.dealer), trick: [], no: 0, tricks: zeros(), pts: zeros(), broken: false,
      seen: 0, lacks: [{}, {}, {}, {}], rows: { C: null, Q: null, F: null, P: null }, last: null, passed: null,
      auction: null, sold: null };
    st.phase = 'play';
    if (type === 'domino') st.hand.turn = hands.findIndex(h => h.some(c => c.id === 'Q7'));
    if (type === 'dich') { st.phase = 'declare'; st.hand.turn = st.dealer; }
    return st;
  }
  function declare(st, suit) {
    if (st.phase !== 'declare' || !SUITS.includes(suit)) return false;
    st.hand.trump = suit; st.hand.turn = next(st.dealer); st.phase = 'play';
    return true;
  }

  // ---------- asta: il mazziere chiede un prezzo in prese, gli altri comprano o rilanciano a turno ----------
  const canSell = st => st.phase === 'declare' && !!st.rules.asta && !st.hand.auction && st.hand.turn === st.dealer;
  function sell(st, price) {
    if (!canSell(st) || !(price >= 1 && price <= MAX_PRICE)) return false;
    const out = [false, false, false, false]; out[st.dealer] = true;
    st.hand.auction = { min: price, best: null, out }; // min = offerta più bassa ancora valida
    st.phase = 'bid'; st.hand.turn = next(st.dealer);
    return true;
  }
  // offerta di chi è di turno: 0 = passo, e chi passa esce dall'asta
  function bid(st, seat, price) {
    const h = st.hand, a = h.auction;
    if (st.phase !== 'bid' || h.turn !== seat) return false;
    if (price) {
      if (price < a.min || price > MAX_PRICE) return false;
      a.best = seat; a.min = price + 1; h.sold = { buyer: seat, price };
    } else a.out[seat] = true;
    let t = next(seat);
    while (t !== seat && (a.out[t] || t === a.best)) t = next(t);
    if (t === seat || a.min > MAX_PRICE) { st.phase = 'declare'; h.turn = h.sold ? h.sold.buyer : st.dealer; } // chiusa: sceglie chi ha comprato, o il mazziere
    else h.turn = t;
    return true;
  }
  // punti che il compratore deve al mazziere: le sue prime prese fino al prezzo e, a fine smazzata, 2 per ogni presa mancante
  function owed(h, final) {
    if (!h.sold) return 0;
    const made = h.tricks[h.sold.buyer], p = h.sold.price;
    return Math.min(made, p) + (final ? 2 * Math.max(0, p - made) : 0);
  }

  // seme con cui non si può uscire finché qualcuno non lo ha scartato
  const lockedSuit = h => h.type === 'kh' || h.type === 'cuori' ? 'C' : h.type === 'q8' ? 'Q' : h.type === 'dich' ? h.trump : null;

  function fits(h, c) {
    const r = h.rows[c.s];
    if (!r) return c.n === 7 && (c.s === 'Q' || !!h.rows.Q);
    return c.n === r[0] - 1 || c.n === r[1] + 1;
  }
  function legal(st, seat) {
    const h = st.hand, mine = h.hands[seat];
    if (h.type === 'domino') return mine.filter(c => fits(h, c));
    const or = (a, b) => a.length ? a : b;
    if (!h.trick.length) {
      const lock = lockedSuit(h);
      return lock && !h.broken ? or(mine.filter(c => c.s !== lock), mine) : mine.slice();
    }
    const follow = mine.filter(c => c.s === h.trick[0].card.s);
    if (follow.length) return follow;
    if (h.no === 0 && (h.type === 'cuori' || (st.rules.primaMano && (h.type === 'kj' || h.type === 'q'))))
      return or(mine.filter(c => !cardPts(h.type, c)), mine);
    return mine.slice();
  }

  function beats(h, a, b) { // a batte b, che al momento vince
    if (a.s === b.s) return rank(a) > rank(b);
    return !!h.trump && a.s === h.trump;
  }
  function winning(h) {
    let w = h.trick[0];
    for (const t of h.trick) if (beats(h, t.card, w.card)) w = t;
    return w;
  }

  // gioca una carta; id nullo = passo (solo nel domino, se non c'è niente da attaccare)
  function play(st, seat, id) {
    const h = st.hand;
    if (st.phase !== 'play' || h.turn !== seat) return null;
    const can = legal(st, seat);
    if (h.type === 'domino') return playDomino(st, seat, id, can);
    const card = can.find(c => c.id === id);
    if (!card) return null;
    const lead = h.trick.length ? h.trick[0].card.s : null;
    if (!st.sim && lead && card.s !== lead) for (let n = 1; n <= 13; n++) h.lacks[seat][lead + n] = 1;
    if (card.s === lockedSuit(h) && card.s !== lead) h.broken = true;
    h.hands[seat].splice(h.hands[seat].indexOf(card), 1);
    h.trick.push({ seat, card });
    const mv = { seat, card, end: null };
    if (h.trick.length < 4) { h.turn = next(seat); return mv; }
    const w = winning(h).seat;
    let p = trickPts(h.type, h.no);
    for (const t of h.trick) { const q = cardPts(h.type, t.card); p += q; h.seen += q; }
    h.pts[w] += p; h.tricks[w]++; h.no++;
    mv.end = h.last = { winner: w, cards: h.trick, pts: p };
    h.trick = []; h.turn = w;
    // finite le carte, o cadute tutte quelle che contano, la smazzata è chiusa
    if (h.no === 13 || (h.seen && h.seen === TOTAL[h.type])) finish(st);
    return mv;
  }
  function playDomino(st, seat, id, can) {
    const h = st.hand;
    if (!can.length) {
      if (id) return null;
      // chi passa non ha nessuna delle carte che si potevano attaccare (nelle prove del computer non serve ricordarlo)
      if (!st.sim) for (const s of SUITS) { const r = h.rows[s]; if (r) { h.lacks[seat][s + (r[0] - 1)] = 1; h.lacks[seat][s + (r[1] + 1)] = 1; } else h.lacks[seat][s + 7] = 1; }
      h.passed = seat; h.turn = next(seat);
      return { seat, card: null, end: null };
    }
    const card = can.find(c => c.id === id);
    if (!card) return null;
    h.hands[seat].splice(h.hands[seat].indexOf(card), 1);
    const r = h.rows[card.s];
    if (!r) h.rows[card.s] = [7, 7]; else if (card.n < r[0]) r[0] = card.n; else r[1] = card.n;
    h.passed = null; h.turn = next(seat);
    if (!h.hands[seat].length) {
      h.hands.forEach((x, i) => { h.pts[i] -= x.length; h.pts[seat] += x.length; });
      finish(st);
    }
    return { seat, card, end: null };
  }
  function finish(st) {
    const h = st.hand;
    st.phase = 'handEnd';
    if (h.sold) { const o = owed(h, true); h.pts[h.sold.buyer] -= o; h.pts[st.dealer] += o; }
    if (st.sim) return;
    h.pts.forEach((p, i) => { st.score[i] += p; });
    st.history.push({ type: h.type, trump: h.trump, dealer: st.dealer, pts: h.pts.slice(), sold: h.sold && Object.assign({ made: h.tricks[h.sold.buyer] }, h.sold) });
    if (st.handNo === HANDS.length) {
      st.phase = 'gameOver';
      const m = Math.max(...st.score);
      st.winners = [0, 1, 2, 3].filter(i => st.score[i] === m);
    }
  }

  // ---------- giocatore computer ----------
  const by = (a, f) => a.reduce((m, c) => f(c) > f(m) ? c : m);
  // scelta a buon senso: usata dal livello normale e per immaginare come va a finire la smazzata
  function instinct(st, seat) {
    const h = st.hand, can = legal(st, seat), mine = h.hands[seat];
    if (!can.length) return null;
    if (can.length === 1) return can[0];
    const count = s => mine.reduce((k, c) => k + (c.s === s), 0);
    if (h.type === 'domino') // apre la strada alle proprie carte, tiene chiuse quelle degli altri
      return by(can, c => {
        const up = c.n >= 7, down = c.n <= 7;
        let k = 0;
        for (const x of mine) if (x.s === c.s && x !== c) { if (up && x.n > c.n) k += x.n - 6; if (down && x.n < c.n) k += 8 - x.n; }
        if (c.n === 1 || c.n === 13) k += 1.5;
        return k;
      });
    const t = h.type, cost = c => -cardPts(t, c);
    if (isPos(t)) {
      if (!h.trick.length) return by(can, c => rank(c) + (c.s === h.trump ? .5 : 0) + count(c.s) * .2);
      const w = winning(h).card, win = can.filter(c => beats(h, c, w));
      const cheap = c => -rank(c) - (c.s === h.trump ? 20 : 0);
      if (!win.length) return by(can, cheap);
      if (h.trick.length === 3 || win[0].s === h.trump) return by(win, cheap);
      const top = by(win, rank);
      return rank(top) >= 12 ? top : by(can, cheap);
    }
    if (t === 'ultime' && h.no < 9) return by(can, rank); // finché non conta, via le carte alte
    if (!h.trick.length) return by(can, c => -rank(c) - cost(c) * 3 - (t === 'q8' && c.s === 'Q' && rank(c) > 8 ? 6 : 0));
    const lead = h.trick[0].card.s;
    if (can[0].s !== lead) // scarto: prima le carte che costano, poi le più pericolose
      return by(can, c => cost(c) * 10 + rank(c) + (c.s === lockedSuit(h) ? 3 : 0) - count(c.s) * .3);
    const w = winning(h).card, under = can.filter(c => !beats(h, c, w));
    if (under.length) return by(under, c => cost(c) * 10 + rank(c));
    if (h.trick.length === 3) return by(can, c => rank(c) - cost(c) * 10);
    return by(can, c => -rank(c) - cost(c) * 10);
  }

  // immagina le carte degli altri, rispettando quello che il gioco ha già rivelato
  function imagine(st, seat, rnd) {
    const h = st.hand, others = [1, 2, 3].map(k => (seat + k) % 4);
    const pool = others.flatMap(s => h.hands[s]);
    const ok = c => others.filter(s => !h.lacks[s][c.id]);
    let best = null;
    for (let tries = 0; tries < 8 && !best; tries++) {
      const room = zeros(), out = [[], [], [], []];
      others.forEach(s => { room[s] = h.hands[s].length; });
      const cards = shuffle(pool.slice(), rnd).map(c => [c, ok(c)]).sort((a, b) => a[1].length - b[1].length);
      let good = true;
      for (const [c, who] of cards) {
        const free = who.filter(s => room[s] > 0);
        if (!free.length) { good = false; break; }
        let r = rnd() * free.reduce((k, s) => k + room[s], 0), to = free[free.length - 1];
        for (const s of free) { r -= room[s]; if (r < 0) { to = s; break; } }
        out[to].push(c); room[to]--;
      }
      if (good) best = out;
    }
    if (!best) { // caso raro: si rinuncia ai vincoli, mai alle quantità
      const cards = shuffle(pool.slice(), rnd); best = [[], [], [], []];
      others.forEach(s => { best[s] = cards.splice(0, h.hands[s].length); });
    }
    best[seat] = h.hands[seat].slice();
    return best;
  }
  function copy(st, hands) {
    const h = st.hand, rows = {};
    for (const s of SUITS) rows[s] = h.rows[s] && h.rows[s].slice();
    return { sim: true, rules: st.rules, dealer: st.dealer, phase: st.phase, hand: { type: h.type, trump: h.trump, hands: hands.map(x => x.slice()), turn: h.turn,
      trick: h.trick.slice(), no: h.no, tricks: h.tricks.slice(), pts: h.pts.slice(), broken: h.broken, seen: h.seen, lacks: [{}, {}, {}, {}], rows, sold: h.sold, auction: h.auction } };
  }
  function rollout(s) {
    while (s.phase === 'play') { const t = s.hand.turn, c = instinct(s, t); play(s, t, c && c.id); }
    return s.hand.pts;
  }
  // prova ogni scelta su tante distribuzioni possibili e tiene la migliore in media
  function ponder(st, seat, options, apply, o = {}) {
    const rnd = o.rnd || Math.random, sum = options.map(() => 0), end = Date.now() + (o.ms || 220);
    for (let k = 0; k < (o.samples || 40) && (k < 6 || Date.now() < end); k++) {
      const hands = imagine(st, seat, rnd);
      options.forEach((x, i) => { const s = copy(st, hands); apply(s, x); sum[i] += rollout(s)[seat]; });
    }
    return options[sum.indexOf(Math.max(...sum))];
  }

  function chooseMove(st, seat, level, o = {}) {
    const rnd = o.rnd || Math.random, can = legal(st, seat);
    if (!can.length) return null;
    if (can.length === 1) return can[0].id;
    if (level === 'facile' && rnd() < .4) return can[Math.floor(rnd() * can.length)].id;
    if (level !== 'difficile') return instinct(st, seat).id;
    return ponder(st, seat, can, (s, c) => play(s, seat, c.id), o).id;
  }
  function chooseTrump(st, seat, level, o = {}) {
    if (level === 'difficile') return ponder(st, seat, SUITS, (s, x) => declare(s, x), o);
    return bestSuit(st.hand.hands[seat]);
  }
  function bestSuit(mine) {
    return SUITS.map(s => [s, mine.filter(c => c.s === s).reduce((k, c) => k + 3 + Math.max(0, rank(c) - 9) * .6, 0)]).sort((a, b) => b[1] - a[1])[0][0];
  }

  // smazzata immaginata: chi dichiara sceglie il suo seme migliore, senza vendita; restituisce le prese di ciascuno
  function tricksIf(st, hands, who) {
    const s = copy(st, hands);
    s.phase = 'declare'; s.hand.sold = null; declare(s, bestSuit(hands[who])); rollout(s);
    return s.hand.tricks;
  }
  const net = (made, p) => made - Math.min(made, p) - 2 * Math.max(0, p - made); // quanto resta a chi compra
  const deals = (st, seat, o) => {
    const rnd = o.rnd || Math.random, end = Date.now() + (o.ms || 220), out = [];
    for (let k = 0; k < (o.samples || 40) && (k < 8 || Date.now() < end); k++) out.push(imagine(st, seat, rnd));
    return out;
  };
  // quanto chiede il mazziere; 0 = tiene per sé la dichiarazione
  function choosePrice(st, seat, level, o = {}) {
    const rnd = o.rnd || Math.random;
    if (level === 'facile' && rnd() < .4) return rnd() < .5 ? 0 : 1 + Math.floor(rnd() * 3);
    const runs = deals(st, seat, o).map(h => ({ keep: tricksIf(st, h, seat), by: [1, 2, 3].map(k => { const j = (seat + k) % 4; return [j, tricksIf(st, h, j)]; }) }));
    const keep = runs.reduce((k, r) => k + r.keep[seat], 0) / runs.length;
    let best = 0, top = keep + .3;
    for (let p = 1; p <= MAX_PRICE; p++) {
      let v = 0;
      for (const r of runs) {
        const buyer = r.by.filter(([j, t]) => net(t[j], p) > r.keep[j]).sort((a, b) => b[1][b[0]] - a[1][a[0]])[0];
        v += buyer ? buyer[1][seat] + p : r.keep[seat];
      }
      v /= runs.length;
      if (v > top) { top = v; best = p; }
    }
    return best;
  }
  // offerta del computer: compra al prezzo minimo se gli conviene rispetto a lasciare la scelta a un altro
  function chooseBid(st, seat, level, o = {}) {
    const rnd = o.rnd || Math.random, p = st.hand.auction.min;
    const rival = st.hand.sold ? st.hand.sold.buyer : st.dealer;
    let buy = 0, pass = 0;
    const list = deals(st, seat, o);
    for (const h of list) { buy += net(tricksIf(st, h, seat)[seat], p); pass += tricksIf(st, h, rival)[seat]; }
    const gain = (buy - pass) / list.length + (level === 'facile' ? rnd() * 4 - 2 : 0);
    return gain > 0 ? p : 0;
  }

  const api = { MAX_PRICE, lockedSuit, canSell, sell, bid, owed, choosePrice, chooseBid, HANDS, SUITS, LEVELS, RULES, TOTAL, rank, isPos, cardPts, trickPts, newGame, startHand, declare, legal, play, winning, chooseMove, chooseTrump, imagine, next };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.King52 = api;
})(typeof window !== 'undefined' ? window : this);
