/* Suoni e musica generati con Web Audio, senza file esterni. Espone window.Sfx.
   Modi: 'all' (effetti e musica), 'sfx' (solo effetti), 'off' (muto). */
{
let ctx = null, master = null, sfxBus = null, musicBus = null, mode = 'all', timer = null, nextT = 0, step = 0;

function unlock() {
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.connect(ctx.destination);
      sfxBus = ctx.createGain(); sfxBus.gain.value = .9; sfxBus.connect(master);
      musicBus = ctx.createGain(); musicBus.gain.value = .0; musicBus.connect(master);
    }
    if (ctx.state !== 'running') ctx.resume().then(applyMode, () => {});   // così la musica parte già dal primo tocco
    applyMode();
  } catch (e) {}
}
const ok = () => ctx && ctx.state === 'running' && mode !== 'off';

function noise(dur, filterType, freq, q, gain, when = 0) {
  const t = ctx.currentTime + when, len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = filterType; f.frequency.value = freq; f.Q.value = q;
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  src.connect(f).connect(g).connect(sfxBus); src.start(t);
}
function tone(freq, dur, type, gain, when = 0, bus = sfxBus) {
  const t = ctx.currentTime + when, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(bus); o.start(t); o.stop(t + dur + .02);
}
const N = n => 440 * Math.pow(2, (n - 69) / 12); // nota MIDI -> Hz

const FX = {
  card() { noise(.16, 'bandpass', 2600, .7, .5); noise(.06, 'lowpass', 500, .7, .35, .05); },
  capture(n = 2) { for (let i = 0; i < Math.min(n, 5); i++) noise(.05, 'highpass', 1800, .7, .35, .06 * i); },
  deal(n = 1, gap = .17) { for (let i = 0; i < n; i++) noise(.09, 'bandpass', 3200, .9, .28, gap * i); },
  knock() {
    noise(.09, 'lowpass', 1100, .7, .9);
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(70, t + .08);
    g.gain.setValueAtTime(.7, t); g.gain.exponentialRampToValueAtTime(.001, t + .12);
    o.connect(g).connect(sfxBus); o.start(t); o.stop(t + .13);
  },
  scopa() { [72, 76, 79, 84].forEach((n, i) => tone(N(n), .35, 'triangle', .28, i * .08)); tone(N(96), .5, 'sine', .08, .32); },
  win() { [67, 72, 76, 79].forEach((n, i) => tone(N(n), .3, 'triangle', .3, i * .14)); [72, 76, 79, 84].forEach(n => tone(N(n), 1.1, 'triangle', .14, .6)); },
  lose() { [64, 60, 57].forEach((n, i) => tone(N(n), .45, 'triangle', .25, i * .22)); },
  click() { noise(.03, 'highpass', 3000, .7, .2); }
};
function play(name, ...a) { if (!ok() || !FX[name]) return; try { FX[name](...a); } catch (e) {} }

// musica: arpeggi pizzicati come un mandolino, giro Do - La minore - Fa - Sol
const CHORDS = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]];
const BEAT = 60 / 92 / 2; // ottavi a 92 bpm
function pluck(freq, when, gain) {
  const t = when, o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  o.type = 'triangle'; o2.type = 'sawtooth'; o.frequency.value = freq; o2.frequency.value = freq * 1.003;
  f.type = 'lowpass'; f.frequency.setValueAtTime(2400, t); f.frequency.exponentialRampToValueAtTime(600, t + .3);
  const g2 = ctx.createGain(); g2.gain.value = .25;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .005); g.gain.exponentialRampToValueAtTime(.001, t + .45);
  o.connect(g); o2.connect(g2).connect(g); g.connect(f).connect(musicBus);
  o.start(t); o2.start(t); o.stop(t + .5); o2.stop(t + .5);
}
function schedule() {
  while (nextT < ctx.currentTime + .25) {
    const bar = Math.floor(step / 8) % 4, i = step % 8, ch = CHORDS[bar];
    const pattern = [0, 1, 2, 1, 0, 2, 1, 2];
    pluck(N(ch[pattern[i]] + 12), nextT, .5);
    if (i === 0 || i === 4) {
      const t = nextT, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = N(ch[0] - 12);
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.5, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + BEAT * 3.5);
      o.connect(g).connect(musicBus); o.start(t); o.stop(t + BEAT * 4);
    }
    nextT += BEAT; step++;
  }
}
function applyMode() {
  if (!ctx) return;
  const t = ctx.currentTime;
  master.gain.setTargetAtTime(mode === 'off' ? 0 : 1, t, .05);
  musicBus.gain.setTargetAtTime(mode === 'all' ? .07 : 0, t, .3);
  if (mode === 'all' && !timer && ctx.state === 'running') { nextT = ctx.currentTime + .1; timer = setInterval(schedule, 60); }
  if (mode !== 'all' && timer) { clearInterval(timer); timer = null; }
}
function setMode(m) { mode = m; applyMode(); }
document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) { ctx.suspend(); if (timer) { clearInterval(timer); timer = null; } }
  else { ctx.resume().then(applyMode); }
});
window.Sfx = { unlock, play, setMode, mode: () => mode };
}
