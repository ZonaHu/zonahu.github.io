// Everything is synthesised. The tune is Auld Lang Syne (traditional, 1788), one note per firework.
import { audio } from './shell.js';

const F4 = 349.23;
const hz = (semi) => F4 * 2 ** (semi / 12);
// [semitones from F, beats, chord]; chords: 0 = F, 1 = C, 2 = Bb, 3 = Dm
export const SONG = [
  [-5, 1, 0], [0, 1.5, 0], [0, 0.5, 0], [0, 1, 0], [4, 1, 0], [2, 1.5, 1], [0, 0.5, 1], [2, 1, 1], [4, 1, 1], [0, 1.5, 0], [0, 0.5, 0], [4, 1, 0], [7, 1, 0], [9, 3, 2],
  [9, 1, 2], [7, 1.5, 0], [4, 0.5, 0], [4, 1, 0], [0, 1, 0], [2, 1.5, 1], [0, 0.5, 1], [2, 1, 1], [4, 1, 1], [0, 1.5, 3], [-3, 0.5, 3], [-3, 1, 2], [-5, 1, 1], [0, 3, 0],
  [9, 1, 2], [7, 1.5, 0], [4, 0.5, 0], [4, 1, 0], [0, 1, 0], [2, 1.5, 1], [0, 0.5, 1], [2, 1, 1], [9, 1, 1], [7, 1.5, 0], [4, 0.5, 0], [4, 1, 0], [7, 1, 0], [9, 3, 2],
  [9, 1, 2], [7, 1.5, 0], [4, 0.5, 0], [4, 1, 0], [0, 1, 0], [2, 1.5, 1], [0, 0.5, 1], [2, 1, 1], [4, 1, 1], [0, 1.5, 3], [-3, 0.5, 3], [-3, 1, 2], [-5, 1, 1], [0, 3, 0],
];
const CHORDS = [[-12, -5, 0, 4], [-17, -10, -5, -1], [-19, -7, -2, 5], [-15, -8, -3, 0]];
const LADDER = [0, 2, 4, 7, 9, 12, 14, 16, 19, 24];

// each city keeps its own time: eight steps for a low and a high drum
const KITS = [
  { lo: 'x..x..x.', hi: '..x..x.x', low: [190, 150], high: [430, 380] }, // log drums
  { lo: 'x...x...', hi: '..x...x.', low: [120, 46], snap: 1 },
  { lo: 'x...x.x.', hi: '......xx', low: [92, 58], big: 1, high: [210, 150] }, // taiko
  { lo: 'x.......', hi: '..x.x.x.', low: [80, 62], big: 1, metal: 660 }, // gongs
  { lo: 'x..x..x.', hi: '.xx.xx.x', low: [130, 70], high: [520, 470], snap: 0.35 }, // frame drum
  { lo: 'x...x...', hi: '..x..xx.', low: [110, 50], snap: 0.6 },
  { lo: 'x...x...', hi: 'x.......', low: [110, 44], metal: 349 }, // church bells
  { lo: '..x...x.', hi: 'x.xx.xx.', low: [84, 60], big: 1, high: [760, 700], shake: 1 }, // samba
  { lo: 'x...x...', hi: '..x...xx', low: [120, 48], snap: 0.8, shake: 0.7 },
  { lo: 'x.x.x.xx', hi: '.x.x.x..', low: [170, 130], high: [360, 310] },
];

let bus, wet, noise, crowdGain, echo, ready = null;

function setup() {
  const c = audio.ctx;
  // the clock stands still until sound is allowed, so anything planned now would go off all at once later
  if (!c || audio.asleep) return null;
  if (ready === c) return c;
  ready = c;
  const squash = c.createDynamicsCompressor();
  squash.threshold.value = -16;
  squash.ratio.value = 5;
  squash.release.value = 0.2;
  const master = c.createGain();
  master.gain.value = 1.35;
  const wall = c.createDynamicsCompressor();
  wall.threshold.value = -7;
  wall.knee.value = 3;
  wall.ratio.value = 20;
  wall.attack.value = 0.002;
  wall.release.value = 0.12;
  squash.connect(master).connect(wall).connect(audio.out);
  bus = c.createGain();
  bus.connect(squash);
  noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const room = c.createBuffer(2, c.sampleRate * 2.4, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const r = room.getChannelData(ch);
    for (let i = 0; i < r.length; i++) r[i] = (Math.random() * 2 - 1) * Math.exp((-i / c.sampleRate) * 2.6) * (i < c.sampleRate * 0.02 ? 0.2 : 1);
  }
  const verb = c.createConvolver();
  verb.buffer = room;
  wet = c.createGain();
  wet.gain.value = 0.5;
  wet.connect(verb).connect(bus);
  // bangs come back once from across the water
  echo = c.createDelay(1);
  echo.delayTime.value = 0.31;
  const dull = c.createBiquadFilter(), back = c.createGain(), again = c.createGain();
  dull.type = 'lowpass';
  dull.frequency.value = 700;
  back.gain.value = 0.42;
  again.gain.value = 0.3;
  echo.connect(dull).connect(back).connect(bus);
  dull.connect(again).connect(echo);
  // The crowd is always there, just quieter before midnight.
  const src = c.createBufferSource();
  src.buffer = noise;
  src.loop = true;
  crowdGain = c.createGain();
  crowdGain.gain.value = 0.012;
  for (const [f, q, g] of [[480, 1.1, 1], [1050, 1.6, 0.8], [2300, 1.2, 0.25]]) {
    const b = c.createBiquadFilter();
    b.type = 'bandpass';
    b.frequency.value = f;
    b.Q.value = q;
    const a = c.createGain();
    a.gain.value = g;
    const wob = c.createOscillator(), depth = c.createGain();
    wob.frequency.value = 0.7 + f / 900;
    depth.gain.value = g * 0.35;
    wob.connect(depth).connect(a.gain);
    wob.start();
    src.connect(b).connect(a).connect(crowdGain);
  }
  src.start();
  crowdGain.connect(bus);
  return c;
}

const out = (c, pan, send = 0.4) => {
  const p = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
  if (p.pan) p.pan.value = Math.max(-0.8, Math.min(0.8, pan));
  p.connect(bus);
  if (send) { const s = c.createGain(); s.gain.value = send; p.connect(s).connect(wet); }
  return p;
};
const env = (c, t, peak, attack, decay) => {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  return g;
};
const osc = (c, type, f, t, len, to) => {
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  o.start(t);
  o.stop(t + len + 0.05);
  o.connect(to);
  return o;
};
const hiss = (c, t, len, type, f, q, to) => {
  const s = c.createBufferSource(), b = c.createBiquadFilter();
  s.buffer = noise;
  s.loop = true;
  b.type = type;
  b.frequency.setValueAtTime(f, t);
  b.Q.value = q;
  s.connect(b).connect(to);
  s.start(t, Math.random());
  s.stop(t + len + 0.05);
  return b;
};

export const sound = {
  // One shouted number: a small crowd of detuned voices through two vowel resonances.
  count(n) {
    const c = setup();
    if (!c) return;
    const t = c.currentTime, heat = (10 - n) / 9;
    const dr = env(c, t, 0.75, 0.003, 0.32);
    dr.connect(out(c, 0, 0.25));
    osc(c, 'sine', 118, t, 0.4, dr).frequency.exponentialRampToValueAtTime(44, t + 0.16);
    const v = c.createGain();
    v.gain.setValueAtTime(0.0001, t);
    v.gain.linearRampToValueAtTime(0.1 + heat * 0.17, t + 0.04);
    v.gain.setTargetAtTime(0.0001, t + 0.2 + heat * 0.06, 0.07);
    v.connect(out(c, 0, 0.5));
    const vowels = [[660, 1720], [420, 900], [430, 2000], [560, 1840], [400, 1990], [660, 1500], [500, 900], [310, 2200], [340, 1000], [560, 920]][10 - n] ?? [600, 1500];
    const mouths = vowels.map((f, i) => {
      const b = c.createBiquadFilter();
      b.type = 'bandpass';
      b.frequency.value = f;
      b.Q.value = 5;
      const g = c.createGain();
      g.gain.value = i ? 0.8 : 1.6;
      b.connect(g).connect(v);
      return b;
    });
    for (let i = 0; i < 9; i++) {
      const f = [110, 146, 220, 247, 131, 196, 262, 165, 294][i] * (1 + heat * 0.18) * (0.97 + Math.random() * 0.06);
      const g = c.createGain();
      g.gain.value = 0.16;
      mouths.forEach((m) => g.connect(m));
      const o = osc(c, 'sawtooth', f * 1.06, t + Math.random() * 0.03, 0.6, g);
      o.frequency.exponentialRampToValueAtTime(f * 0.88, t + 0.4);
    }
    hiss(c, t, 0.5, 'bandpass', 1500, 0.8, v);
    crowdGain.gain.setTargetAtTime(0.012 + heat * 0.05, t, 0.2);
  },
  // Off-beat pulse that thickens as midnight nears.
  pulse(step, heat, key) {
    const c = setup();
    if (!c) return;
    const t = c.currentTime;
    const hat = env(c, t, 0.05 + heat * 0.06, 0.001, 0.05);
    hat.connect(out(c, 0.2, 0.1));
    hiss(c, t, 0.08, 'highpass', 7000, 0.7, hat);
    const f = hz([-24, -24, -17, -24, -22, -24, -20, -19][step % 8] + key);
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(300 + heat * 1500, t);
    lp.frequency.exponentialRampToValueAtTime(160, t + 0.2);
    lp.Q.value = 6;
    const g = env(c, t, 0.17, 0.005, 0.2);
    lp.connect(g).connect(out(c, 0, 0.1));
    osc(c, 'sawtooth', f, t, 0.24, lp);
    osc(c, 'square', f * 1.004, t, 0.24, lp);
  },
  // one step of the city's rhythm; also carries the tune at midnight
  drum(step, heat, city) {
    const c = setup();
    if (!c) return;
    const t = c.currentTime, k = KITS[city], i = step % 8;
    if (k.lo[i] === 'x') {
      const len = k.big ? 0.55 : 0.28, g = env(c, t, 0.34 + heat * 0.34, 0.003, len);
      g.connect(out(c, 0, k.big ? 0.3 : 0.12));
      osc(c, 'sine', k.low[0] * 1.5, t, len, g).frequency.exponentialRampToValueAtTime(k.low[1], t + 0.09);
      const n = env(c, t, 0.05 + heat * 0.06, 0.001, 0.03);
      n.connect(out(c, 0, 0.1));
      hiss(c, t, 0.04, 'lowpass', 1800, 0.7, n);
    }
    if (k.hi[i] === 'x') {
      if (k.high) {
        const g = env(c, t, 0.1 + heat * 0.12, 0.002, 0.13);
        g.connect(out(c, i % 2 ? 0.35 : -0.35, 0.2));
        osc(c, 'triangle', k.high[0] * 1.25, t, 0.16, g).frequency.exponentialRampToValueAtTime(k.high[1], t + 0.05);
      }
      if (k.snap) {
        const g = env(c, t, (0.07 + heat * 0.13) * k.snap, 0.001, 0.13);
        g.connect(out(c, 0.15, 0.35));
        hiss(c, t, 0.16, 'bandpass', 1900, 0.6, g);
      }
      if (k.metal) {
        for (const [m, a, len] of [[1, 1, 1.5], [2.02, 0.5, 1], [2.76, 0.4, 0.8], [5.4, 0.2, 0.35]]) {
          const g = env(c, t, (0.045 + heat * 0.05) * a, 0.002, len);
          g.connect(out(c, i % 4 ? 0.4 : -0.4, 0.5));
          osc(c, 'sine', k.metal * m * (k.hi.length && i % 4 ? 1.12 : 1), t, len, g);
        }
      }
    }
    if (k.shake) {
      const g = env(c, t, (0.025 + heat * 0.05) * k.shake * (i % 4 === 2 ? 1.6 : 1), 0.012, 0.06);
      g.connect(out(c, -0.3, 0.1));
      hiss(c, t, 0.1, 'highpass', 5200, 0.7, g);
    }
  },
  // a few hundred hands on the beat to tap
  clap(heat) {
    const c = setup();
    if (!c) return;
    const t = c.currentTime;
    for (let i = 0; i < 5; i++) {
      const a = t + [0, 0.006, 0.013, 0.021, 0.034][i], g = env(c, a, (0.12 + heat * 0.1) * (i === 2 ? 1.2 : 0.7), 0.001, 0.07);
      g.connect(out(c, (i - 2) * 0.35, 0.3));
      hiss(c, a, 0.09, 'bandpass', 1050 + i * 210, 1.1, g);
    }
  },
  // your tap: a hit in the chest and a bell that climbs the chord of the tune
  strike(n, x, key) {
    const c = setup();
    if (!c) return;
    const t = c.currentTime, g = env(c, t, 0.5 + n * 0.02, 0.002, 0.42), o = out(c, x * 0.5, 0.25);
    g.connect(o);
    o.connect(echo);
    osc(c, 'sine', 150, t, 0.45, g).frequency.exponentialRampToValueAtTime(42, t + 0.16);
    const k = env(c, t, 0.24, 0.001, 0.09);
    k.connect(o);
    hiss(c, t, 0.1, 'bandpass', 2400, 0.7, k);
    const f = hz([0, 4, 7, 12, 16, 19, 24, 28, 31, 36][n - 1] + key);
    for (const [m, a, len] of [[1, 0.13, 0.7], [2, 0.05, 0.4], [3.01, 0.02, 0.2]]) { const e = env(c, t, a, 0.002, len); e.connect(o); osc(c, 'sine', f * m, t, len, e); }
  },
  // the last three seconds pull upwards, then stop dead
  rise(len) {
    const c = setup();
    if (!c) return;
    const t = c.currentTime, g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + len);
    g.gain.linearRampToValueAtTime(0.0001, t + len + 0.03);
    g.connect(out(c, 0, 0.35));
    const b = hiss(c, t, len, 'bandpass', 500, 1.4, g);
    b.frequency.exponentialRampToValueAtTime(5200, t + len);
    const q = c.createGain();
    q.gain.value = 0.35;
    q.connect(g);
    for (const s of [0, 7, 12]) osc(c, 'sawtooth', hz(s - 24), t, len, q).frequency.exponentialRampToValueAtTime(hz(s), t + len);
  },
  // midnight itself
  slam() {
    const c = setup();
    if (!c) return;
    const t = c.currentTime, g = env(c, t, 0.95, 0.003, 1.5);
    g.connect(out(c, 0, 0.1));
    osc(c, 'sine', 120, t, 1.6, g).frequency.exponentialRampToValueAtTime(29, t + 0.5);
    const n = env(c, t, 0.5, 0.002, 0.7), o = out(c, 0, 0.7);
    n.connect(o);
    o.connect(echo);
    hiss(c, t, 0.8, 'lowpass', 3000, 0.7, n).frequency.exponentialRampToValueAtTime(140, t + 0.6);
  },
  // the trip to the next city
  fly() {
    const c = setup();
    if (!c) return;
    const t = c.currentTime, g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.7);
    g.gain.linearRampToValueAtTime(0.2, t + 1.25);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.7);
    g.connect(out(c, 0, 0.4));
    const b = hiss(c, t, 1.75, 'bandpass', 260, 0.9, g);
    b.frequency.exponentialRampToValueAtTime(2600, t + 1.3);
    b.frequency.exponentialRampToValueAtTime(300, t + 1.7);
    [0, 4, 7, 12, 16].forEach((s, i) => { const a = t + i * 0.15, e = env(c, a, 0.06, 0.02, 0.8); e.connect(out(c, i * 0.3 - 0.6, 0.7)); osc(c, 'sine', hz(s + 12), a, 0.85, e); });
  },
  link(n, x) {
    const c = setup();
    if (!c) return;
    const t = c.currentTime, f = hz(LADDER[Math.min(9, n - 1)] + 12);
    const g = env(c, t, 0.2, 0.002, 0.34);
    g.connect(out(c, x, 0.45));
    osc(c, 'triangle', f, t, 0.36, g);
    const h = env(c, t, 0.07, 0.001, 0.12);
    h.connect(out(c, x, 0.3));
    osc(c, 'sine', f * 3.01, t, 0.14, h);
  },
  ten(x) {
    const c = setup();
    if (!c) return;
    [0, 4, 7, 12, 16].forEach((s, i) => {
      const t = c.currentTime + i * 0.045, g = env(c, t, 0.17, 0.004, 0.7);
      g.connect(out(c, x, 0.6));
      osc(c, 'triangle', hz(s + 12), t, 0.75, g);
      osc(c, 'sine', hz(s + 24), t, 0.75, g);
    });
  },
  launch(x) {
    const c = setup();
    if (!c) return;
    const t = c.currentTime, g = env(c, t, 0.022, 0.12, 0.5);
    g.connect(out(c, x, 0.3));
    osc(c, 'sine', 620 + Math.random() * 300, t, 0.65, g).frequency.exponentialRampToValueAtTime(1700 + Math.random() * 500, t + 0.6);
    const w = env(c, t, 0.05, 0.02, 0.4);
    w.connect(out(c, x, 0.2));
    hiss(c, t, 0.45, 'bandpass', 900, 0.8, w);
  },
  cut(x) {
    const c = setup();
    if (!c) return;
    const t = c.currentTime, g = env(c, t, 0.22, 0.004, 0.3);
    g.connect(out(c, x, 0.2));
    osc(c, 'triangle', 240, t, 0.32, g).frequency.exponentialRampToValueAtTime(90, t + 0.28);
    const n = env(c, t, 0.12, 0.002, 0.12);
    n.connect(out(c, x, 0.1));
    hiss(c, t, 0.15, 'highpass', 2500, 0.7, n);
  },
  boom(x, size) {
    const c = setup();
    if (!c) return;
    const t = c.currentTime;
    const g = env(c, t, 0.16 + size * 0.42, 0.002, 0.24 + size * 0.7);
    const o = out(c, x, 0.35);
    g.connect(o);
    if (size > 0.25) o.connect(echo);
    const lp = hiss(c, t, 1 + size, 'lowpass', 900 + size * 900, 0.7, g);
    lp.frequency.exponentialRampToValueAtTime(90, t + 0.25 + size * 0.5);
    if (size > 0.3) {
      const s = env(c, t, size * 0.6, 0.004, 0.35 + size * 0.4);
      s.connect(out(c, 0, 0.1));
      osc(c, 'sine', 95, t, 0.9, s).frequency.exponentialRampToValueAtTime(32, t + 0.5);
      for (let i = 0; i < 10 * size; i++) {
        const at = t + 0.25 + Math.random() * 0.9, k = env(c, at, 0.05 * Math.random() + 0.012, 0.001, 0.03);
        k.connect(out(c, x + Math.random() - 0.5, 0.3));
        hiss(c, at, 0.04, 'highpass', 3200, 0.7, k);
      }
    }
  },
  note(i, x, beat, key = 0, lead = 1) {
    const c = setup();
    if (!c) return;
    const [s, beats, chord] = SONG[i % SONG.length];
    const t = c.currentTime, f = hz(s + key), len = Math.max(0.5, beats * beat * 1.6);
    const g = env(c, t, 0.46 * lead, 0.004, len + 0.5);
    g.connect(out(c, x * 0.5, 0.5));
    const mod = c.createGain();
    mod.gain.setValueAtTime(f * 1.8, t);
    mod.gain.exponentialRampToValueAtTime(f * 0.05, t + 0.5);
    osc(c, 'sine', f * 2, t, len + 0.5, mod);
    const car = osc(c, 'sine', f, t, len + 0.5, g);
    mod.connect(car.frequency);
    const top = env(c, t, 0.17 * lead, 0.003, 0.6);
    top.connect(out(c, x * 0.5, 0.6));
    osc(c, 'sine', f * 2, t, 0.55, top);
    // the crowd sings along an octave down
    const sing = c.createGain();
    sing.gain.setValueAtTime(0.0001, t);
    sing.gain.linearRampToValueAtTime(0.09 * lead, t + 0.06);
    sing.gain.setTargetAtTime(0.0001, t + Math.max(0.12, beats * beat * 0.85), 0.09);
    sing.connect(out(c, 0, 0.7));
    for (const [m, q, a] of [[700, 5, 1], [1150, 7, 0.6]]) {
      const b = c.createBiquadFilter(), v = c.createGain();
      b.type = 'bandpass';
      b.frequency.value = m;
      b.Q.value = q;
      v.gain.value = a;
      b.connect(v).connect(sing);
      for (const cents of [-14, -4, 7, 15]) osc(c, 'sawtooth', (f / 2) * 2 ** (cents / 1200), t, beats * beat + 0.5, b);
    }
    const prev = SONG[(i + SONG.length - 1) % SONG.length][2];
    if (chord !== prev || i % 14 === 0) this.chord(chord, key, Math.max(1, beat * 5));
  },
  chord(k, key, len) {
    const c = setup();
    if (!c) return;
    const t = c.currentTime, lp = c.createBiquadFilter(), g = c.createGain();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(500, t);
    lp.frequency.linearRampToValueAtTime(1500, t + 0.25);
    lp.frequency.linearRampToValueAtTime(500, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.055, t + 0.08);
    g.gain.setTargetAtTime(0.0001, t + len * 0.8, 0.25);
    lp.connect(g).connect(out(c, 0, 0.6));
    for (const s of CHORDS[k]) for (const cents of [-6, 6]) osc(c, 'sawtooth', hz(s + key) * 2 ** (cents / 1200), t, len + 1.2, lp);
  },
  cheer(level) {
    const c = setup();
    if (!c) return;
    const t = c.currentTime;
    crowdGain.gain.cancelScheduledValues(t);
    crowdGain.gain.setTargetAtTime(0.02 + level * 0.34, t, 0.12);
    crowdGain.gain.setTargetAtTime(0.02, t + 1.8 + level * 1.6, 0.9);
    for (let i = 0; i < level * 9; i++) {
      const at = t + Math.random() * 1.6, g = env(c, at, 0.03, 0.05, 0.4), f = 900 + Math.random() * 900;
      g.connect(out(c, Math.random() * 1.6 - 0.8, 0.5));
      osc(c, 'sine', f, at, 0.5, g).frequency.linearRampToValueAtTime(f * (1.2 + Math.random() * 0.5), at + 0.3);
    }
  },
  hush() {
    const c = setup();
    if (!c) return;
    crowdGain.gain.cancelScheduledValues(c.currentTime);
    crowdGain.gain.setTargetAtTime(0.002, c.currentTime, 0.05);
  },
};
