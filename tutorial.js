// Tutorial interattivo: brevi lezioni con carte vere, il giocatore prova ogni mossa.
(function () {
'use strict';
const C = (s, v) => ({ s, v });
const L = c => CardArt.label(c);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ogni lezione: testo, carte, e cosa deve fare il giocatore (ans)
function lessons(matta) {
  const fig = CardArt.figNames(), den = CardArt.suitName('Q');
  const M = matta ? C(matta, 7) : null;
  return [
    { t: 'Le carte', p: `Si gioca con 40 carte. Dall’asso al 7 valgono il loro numero, poi ${fig.map((f, i) => f.toLowerCase() + ' ' + (8 + i)).join(', ')}. Quando tocca a te giochi una carta della mano: se puoi prendere devi farlo.`,
      show: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(v => C('F', v)), small: true },
    { t: 'Prendere la carta uguale', p: `Hai in mano il ${L(C('Q', 5))}. In tavola c’è un altro 5: toccalo per prenderlo.`,
      hand: [C('Q', 5)], table: [C('C', 5), C('F', 3), C('P', 9)], ans: [[0]],
      ok: 'Presa! Quando in tavola c’è una carta dello stesso valore, la prendi con quella.' },
    { t: 'Prendere con la somma', p: `Ora hai il 7, ma in tavola non c’è un 7. Però 4 e 3 fanno 7: tocca tutte e due le carte.`,
      hand: [C('F', 7)], table: [C('Q', 4), C('C', 3), C('P', 10)], ans: [[0, 1]],
      ok: 'Bravo. Se non c’è la carta uguale puoi prendere più carte che ne fanno la somma.' },
    { t: 'Il 15', p: `Questa è la regola che fa della cirulla un gioco a parte. La carta giocata più quelle prese possono fare 15. Hai il ${L(C('C', 10))}, che vale 10: quale carta in tavola ti fa arrivare a 15?`,
      hand: [C('C', 10)], table: [C('F', 6), C('Q', 2), C('P', 5)], ans: [[2]], no: 'Quella non fa 15 con il 10: prova a contare di nuovo.',
      ok: '10 più 5 fa 15, e porti a casa il 5. Il 15 si può fare anche con più carte insieme.' },
    { t: 'Scegli tu', p: `A volte le prese possibili sono più di una. Con questo 6 puoi prendere il 6 uguale, oppure fare 15 con il 9. Scegli quella che preferisci.`,
      hand: [C('P', 6)], table: [C('C', 6), C('F', 9), C('Q', 4)], ans: [[0], [1]], no: 'Il 4 da solo non va: né è uguale al 6, né fa 15 con lui.',
      ok: 'Tutte e due erano giuste. Durante la partita conviene pensare a cosa lasci in tavola all’avversario.' },
    { t: 'L’asso piglia tutto', p: `Se in tavola non ci sono altri assi, l’asso prende tutte le carte. Gioca l’asso toccando una carta qualsiasi della tavola.`,
      hand: [C('Q', 1)], table: [C('C', 4), C('F', 8), C('P', 6), C('C', 9)], ans: 'all', scopa: true,
      ok: 'Tutta la tavola è tua, ed è anche scopa. Se però in tavola c’è già un asso, l’asso prende solo quello.' },
    { t: 'La scopa', p: `Quando prendi tutte le carte e la tavola resta vuota fai scopa, che vale un punto. Prova: tocca il 4.`,
      hand: [C('F', 4)], table: [C('C', 4)], ans: [[0]], scopa: true,
      ok: 'Scopa! Attenzione: con l’ultima carta dell’ultima mano la scopa non vale.' },
    { t: 'Calare una carta', p: `Se nessuna presa è possibile, la carta resta in tavola. Con questo 2 non prendi niente: tocca la tavola per calarlo.`,
      hand: [C('C', 2)], table: [C('F', 9), C('P', 5)], ans: 'drop',
      ok: 'La carta ora è in tavola. Cerca di non lasciare all’avversario somme comode per fare 15 o scopa.' },
    { t: 'La bussata', p: `Certe mani valgono punti subito, ma vanno dichiarate bussando. Se le tre carte sommano meno di 10 hai la bàrsega, che vale 3 punti. Qui fanno 2 + 3 + 4 = 9: tocca Bussa prima di giocare.`,
      hand: [C('Q', 2), C('F', 3), C('P', 4)], table: [C('C', 8), C('F', 10)], ans: 'knock',
      ok: 'Toc toc toc, 3 punti! Con tre carte uguali invece hai il decino, che ne vale 10. Chi bussa gioca con le carte scoperte, e se ti dimentichi di bussare la buona è persa.' },
    M ? { t: 'La Matta', p: `Il ${L(M)} è la Matta: per le bussate e per il 15 iniziale vale la carta che ti serve. Con due 4 in mano diventa un 4 e fa decino. Dopo la bussata tiene quel valore anche quando la giochi: nella bàrsega vale asso e prende tutto.`,
      show: [M, C('Q', 4), C('P', 4)], matta: true }
      : { t: 'La Matta', p: 'Nel menu puoi scegliere una Matta, cioè un 7 che vale qualsiasi carta per le bussate e per il 15 iniziale. Adesso è disattivata.', show: [] },
    { t: 'Il 15 in tavola', p: `All’inizio della smazzata vanno quattro carte in tavola. Se sommano 15 chi dà le carte le prende e fa scopa, se sommano 30 fa due scope. Qui fanno 7 + 5 + 2 + 1 = 15. Se in tavola escono due o più assi si ridistribuisce.`,
      show: [C('C', 7), C('F', 5), C('P', 2), C('Q', 1)], glow: true },
    { t: 'I punti', p: `A fine smazzata si conta. Un punto per ogni scopa, uno a chi ha più carte (almeno 21), uno a chi ha più ${den} (almeno 6), uno per il settebello, il ${L(C('Q', 7))}, e uno per la primiera. La grande (${fig.join(', ').toLowerCase()} di ${den}) vale 5, la piccola (asso, 2 e 3 di ${den}) ne vale 3, e chi prende tutti i ${den} vince subito. Vince chi arriva per primo al punteggio scelto.`,
      show: [C('Q', 7), C('Q', 8), C('Q', 9), C('Q', 10)], last: true }
  ];
}

let S = null; // { box, list, i, pick, done, onExit }
const cardEl = (c, cls, attr, matta) => `<button class="card ${cls}" ${attr} aria-label="${CardArt.cardName(c)}">${CardArt.svg(c, matta)}</button>`;

function draw() {
  const l = S.list[S.i], n = S.list.length, act = !!l.ans;
  const isM = c => S.matta && c.s === S.matta && c.v === 7;
  let body = '';
  if (l.show) body = `<div class="tshow ${l.small ? 'small' : ''} ${l.glow ? 'glow' : ''}">${l.show.map(c => cardEl(c, 'tc', 'tabindex="-1"', isM(c))).join('')}</div>`;
  if (act) body = `<div class="tfelt" data-tt="1">${l.table.map((c, k) => cardEl(c, 'tc', `data-k="${k}"`, isM(c))).join('')}</div>
    <div class="thand">${l.hand.map((c, k) => cardEl(c, 'tc ' + (l.ans === 'knock' ? '' : 'sel'), `data-h="${k}"`, isM(c))).join('')}</div>
    ${l.ans === 'knock' ? '<button class="chip knockBtn tknock" data-tk="1">' + S.fist + 'Bussa</button>' : ''}`;
  S.box.innerHTML = `<div class="tut">
    <div class="tdots">${S.list.map((_, k) => `<i class="${k < S.i ? 'd' : k === S.i ? 'c' : ''}"></i>`).join('')}</div>
    <p class="muted">Lezione ${S.i + 1} di ${n}</p>
    <h2>${l.t}</h2><p>${l.p}</p>${body}
    <p class="tfb" aria-live="polite">${S.done && l.ok ? l.ok : ''}</p>
    <div class="tnav"><button class="big sec" data-tnav="prev">${S.i ? 'Indietro' : 'Esci'}</button>
    <button class="big" data-tnav="next" ${act && !S.done ? 'disabled' : ''}>${l.last ? 'Gioca!' : 'Avanti'}</button></div>
    ${l.last ? '' : '<button class="tskip" data-tnav="skip">Salta il tutorial</button>'}</div>`;
  if (l.glow && !RM) S.box.querySelectorAll('.tshow .card').forEach((e, k) => e.animate(
    [{ transform: 'translateY(-30px) rotate(-8deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: k * 220, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  if (l.glow) setTimeout(() => { if (S && S.list[S.i] === l) { S.box.querySelectorAll('.tshow .card').forEach(e => e.classList.add('take')); Sfx.play('scopa'); } }, RM ? 100 : 1300);
}

function say(msg, bad) { const f = S.box.querySelector('.tfb'); f.textContent = msg; f.classList.toggle('bad', !!bad); }
function shake(el) { if (!RM) el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(-4px)' }, { transform: 'none' }], { duration: 320 }); }

async function capture(ids, scopa) {
  const l = S.list[S.i];
  S.done = true;
  const hand = S.box.querySelector('[data-h="0"]');
  const tgt = ids.map(k => S.box.querySelector(`[data-k="${k}"]`));
  tgt.forEach(e => e.classList.add('take'));
  Sfx.play('card');
  if (!RM) {
    const a = hand.getBoundingClientRect(), b = tgt[0].getBoundingClientRect();
    await hand.animate([{ transform: 'none' }, { transform: `translate(${b.left - a.left + 14}px,${b.top - a.top + 10}px) rotate(6deg)` }],
      { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }).finished;
    await new Promise(r => setTimeout(r, 380));
    Sfx.play('capture', ids.length + 1);
    const out = { transform: 'translateY(90px) scale(.6)', opacity: 0 };
    tgt.concat(hand).forEach(e => e.animate([{ opacity: 1 }, out], { duration: 420, easing: 'cubic-bezier(.55,0,.8,.3)', fill: 'forwards' }));
    await new Promise(r => setTimeout(r, 430));
  } else Sfx.play('capture', ids.length + 1);
  if (!S || S.list[S.i] !== l) return;
  if (scopa) { Sfx.play('scopa'); const s = document.createElement('div'); s.className = 'tscopa'; s.textContent = 'Scopa!'; S.box.querySelector('.tfelt').appendChild(s); }
  say(l.ok);
  S.box.querySelector('[data-tnav="next"]').disabled = false;
}

async function drop() {
  const l = S.list[S.i];
  S.done = true;
  const hand = S.box.querySelector('[data-h="0"]'), felt = S.box.querySelector('.tfelt');
  const a = hand.getBoundingClientRect();
  felt.appendChild(hand); hand.classList.remove('sel'); hand.removeAttribute('data-h');
  const b = hand.getBoundingClientRect();
  Sfx.play('card');
  if (!RM) await hand.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }).finished;
  if (!S || S.list[S.i] !== l) return;
  say(l.ok); S.box.querySelector('[data-tnav="next"]').disabled = false;
}

function tapTable(k, el) {
  const l = S.list[S.i];
  if (S.done || !l.ans) return;
  if (l.ans === 'knock') return say('Prima bussa: tocca il pulsante Bussa.', true);
  if (l.ans === 'drop') return drop();
  if (l.ans === 'all') return capture(l.table.map((_, j) => j), l.scopa);
  if (k == null) return say('Tocca una carta della tavola.', true);
  if (!l.ans.some(a => a.includes(k))) { shake(el); return say(hint(l), true); }
  S.pick = S.pick.includes(k) ? S.pick.filter(x => x !== k) : S.pick.concat(k);
  const fits = l.ans.filter(a => S.pick.every(x => a.includes(x)));
  if (!fits.length) { S.pick = [k]; }
  S.box.querySelectorAll('.tfelt .card').forEach(e => e.classList.toggle('take', S.pick.includes(+e.dataset.k)));
  const full = l.ans.find(a => a.length === S.pick.length && a.every(x => S.pick.includes(x)));
  if (full) capture(full, l.scopa && full.length === l.table.length);
  else { Sfx.play('click'); say('Bene, ora tocca anche l’altra carta.'); }
}
function hint(l) {
  const v = l.hand[0].v;
  return l.no || `Quella carta non va bene: cerca un ${v} o carte che sommano ${v}.`;
}

function knock() {
  const l = S.list[S.i];
  if (S.done || l.ans !== 'knock') return;
  S.done = true;
  S.knockAt(S.box.querySelector('.thand'));
  const btn = S.box.querySelector('.tknock'); btn.disabled = true;
  setTimeout(() => {
    if (!S || S.list[S.i] !== l) return;
    S.box.querySelectorAll('.thand .card').forEach(e => e.classList.add('open'));
    btn.remove(); say(l.ok); S.box.querySelector('[data-tnav="next"]').disabled = false;
  }, RM ? 300 : 1500);
}

function onClick(e) {
  if (!S) return;
  const nav = e.target.closest('[data-tnav]');
  if (nav) {
    const a = nav.dataset.tnav;
    if (a === 'next') { if (S.list[S.i].last) return exit(true); S.i++; }
    else if (a === 'prev') { if (!S.i) return exit(false); S.i--; }
    else if (a === 'skip') return exit(true);
    S.pick = []; S.done = false; Sfx.play('click'); draw(); S.box.scrollTop = 0; return;
  }
  if (e.target.closest('[data-tk]')) return knock();
  const t = e.target.closest('[data-k]');
  if (t) return tapTable(+t.dataset.k, t);
  if (e.target.closest('[data-tt]')) return tapTable(null);
  if (e.target.closest('[data-h]')) {
    const l = S.list[S.i];
    if (!S.done && l.ans === 'knock') say('Prima di giocare, tocca Bussa.', true);
    else if (!S.done && l.ans) say(l.ans === 'drop' ? 'La carta è già pronta: tocca la tavola per calarla.' : 'La carta è già pronta: ora tocca la tavola.');
  }
}
function exit(done) {
  const cb = S.onExit; S.box.removeEventListener('click', onClick, true); S = null; cb(done);
}

window.Tutorial = {
  start(o) {
    S = { box: o.box, list: lessons(o.matta), i: 0, pick: [], done: false, onExit: o.onExit, knockAt: o.knockAt, fist: o.fist, matta: o.matta };
    S.box.addEventListener('click', onClick, true);
    draw();
  },
  get active() { return !!S; }
};
})();
