// Partite complete di King tra computer: controlla che i conti tornino e che i livelli abbiano senso.
const K = require('../king-engine.js'), assert = require('assert');
function run(levels, opts = {}) {
  const st = K.newGame({ rules: opts.rules });
  for (;;) {
    if (st.phase === 'declare') { const t = st.hand.turn; assert(t === st.dealer); assert(K.declare(st, K.chooseTrump(st, t, levels[t], opts))); }
    let guard = 0;
    while (st.phase === 'play') {
      assert(guard++ < 400, 'smazzata senza fine');
      const t = st.hand.turn, id = K.chooseMove(st, t, levels[t], opts);
      assert(K.play(st, t, id), 'mossa non valida');
    }
    const h = st.hand, sum = h.pts.reduce((a, b) => a + b, 0);
    assert.strictEqual(sum, K.TOTAL[h.type], h.type);
    if (st.phase === 'gameOver') break;
    K.startHand(st);
  }
  assert.strictEqual(st.history.length, 13);
  assert.strictEqual(st.score.reduce((a, b) => a + b, 0), 0, 'la somma finale deve fare zero');
  return st.score;
}
const avg = (n, levels, o) => { const s = [0, 0, 0, 0]; for (let i = 0; i < n; i++) run(levels, o).forEach((p, k) => { s[k] += p / n; }); return s.map(x => +x.toFixed(1)); };
console.log('1500 partite, livello normale, punti medi:', avg(1500, ['normale', 'normale', 'normale', 'normale']));
console.log('500 con il divieto nella prima mano:', avg(500, ['normale', 'normale', 'normale', 'normale'], { rules: { primaMano: true } }));
console.log('600, un normale contro tre facili:', avg(600, ['normale', 'facile', 'facile', 'facile']));
console.log('12, un difficile contro tre normali:', avg(12, ['difficile', 'normale', 'normale', 'normale'], { samples: 20, ms: 1000 }));

// regole puntuali
const C = id => ({ id, s: id[0], n: +id.slice(1) });
const mk = (type, hands, x = {}) => ({ rules: K.RULES, phase: 'play', sim: true, hand: Object.assign({ type, trump: null, hands: hands.map(h => h.map(C)), turn: 0, trick: [], no: 1,
  tricks: [0, 0, 0, 0], pts: [0, 0, 0, 0], broken: false, seen: 0, lacks: [{}, {}, {}, {}], rows: { C: null, Q: null, F: null, P: null } }, x) });
const ids = (st, s) => K.legal(st, s).map(c => c.id).join(' ');
let s = mk('cuori', [['C2', 'F3'], [], [], []]);
assert.strictEqual(ids(s, 0), 'F3');                                   // non si esce a cuori
s.hand.broken = true; assert.strictEqual(ids(s, 0), 'C2 F3');
s = mk('kh', [['C2', 'C13'], [], [], []]); assert.strictEqual(ids(s, 0), 'C2 C13'); // solo cuori in mano
s = mk('cuori', [[], ['C5', 'P2'], [], []], { no: 0, turn: 1, trick: [{ seat: 0, card: C('F4') }] });
assert.strictEqual(ids(s, 1), 'P2');                                   // prima mano: niente cuori
s = mk('dich', [['F1'], ['P2'], ['F13'], ['F2']], { trump: 'P', no: 12 });
['F1', 'P2', 'F13', 'F2'].forEach((c, i) => assert(K.play(s, i, c)));
assert.deepStrictEqual(s.hand.pts, [0, 1, 0, 0]);                      // l'atout batte l'asso
s = mk('kh', [['F2', 'F3'], ['C13', 'P2'], ['F9', 'P3'], ['F1', 'P4']], {});
['F2', 'C13', 'F9', 'F1'].forEach((c, i) => assert(K.play(s, i, c)));
assert.deepStrictEqual([s.phase, s.hand.pts], ['handEnd', [0, 0, 0, -8]]); // caduto il re di cuori si chiude
s = mk('domino', [['F7', 'Q7', 'Q8'], ['Q1'], [], []]);
assert.strictEqual(ids(s, 0), 'Q7');                                   // si apre col 7 di quadri
assert(K.play(s, 0, 'Q7')); assert.strictEqual(ids(s, 0), 'F7 Q8');
assert.strictEqual(K.play(s, 1, 'Q1'), null); assert(K.play(s, 1, null)); // non può attaccare: passa
console.log('regole puntuali ok');
