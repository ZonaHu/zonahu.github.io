import { start, audio, W, H } from './shell.js';
import { createRenderer } from './gl.js';
import { text, points, layout } from './font.js';
import { CITIES, WATER, skyline, random } from './cities.js';
import { sound, SONG } from './sound.js';
import { LANDMARKS } from './landmarks.js';
import { DOTS, project, westward } from './globe.js';

const WHITE = 4;
// Light for sparks, and the matching line colour for the overlay.
const LIGHT = [[1.5, 0.3, 0.22], [1.45, 0.86, 0.24], [0.26, 0.66, 1.7], [0.3, 1.4, 0.5], [1, 1, 1.15]];
const INK = ['#ff6a58', '#ffcf5c', '#62bdff', '#74f09a', '#f4f6ff'];
const PAPER = '#fdf3df';
const REACH = 50;
const FULL = 10;
const KEYS = [0, 2, -2, 0, 3, -1, 1, 2, 0, 0];
const RISE = 0.75;

const skyCanvas = document.getElementById('sky');
const hud = document.getElementById('hud');
const R = createRenderer(skyCanvas);

let time = 0, phase = 'title', t = 0, clock = 0, beat = -1, tick = -1;
let index = 0, city = CITIES[0];
let flares = [], chains = [], cur = null, finger = null, cut = false;
let lanterns = [], ball = null, doubled = false;
let show = null, hush = 0, veil = 1, pops = [], flash = { v: 0, c: 1 }, jump = 0;
let queue = [], score = 0, shownScore = 0, shake = 0;
let punch = 0, zoom = 1, cam = { x: 0, y: 0, z: 1 }, power = 0, struck = -1, wishes = [], confetti = [], trip = null, lon = -150, lat = 0;
let run = CITIES.map(() => null);
let buttons = [];
let replaying = false;
const save = load();

function load() {
  try {
    const s = JSON.parse(localStorage.getItem('ten-midnights') || '{}');
    return { best: Array.isArray(s.best) ? s.best : [], reached: s.reached | 0 };
  } catch { return { best: [], reached: 0 }; }
}
function store() {
  try { localStorage.setItem('ten-midnights', JSON.stringify(save)); } catch { /* private windows may refuse */ }
}

const later = (s, f) => queue.push({ at: time + s, f });
const pan = (x) => (x / W - 0.5) * 1.4;
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const go = (p) => { phase = p; t = 0; buttons = []; };

const skylines = new Map();
function lookAt(c) {
  if (!skylines.has(c)) skylines.set(c, skyline(c));
  R?.setCity({ top: c.top, mid: c.mid, low: c.low, sea: c.sea, stars: c.stars, rain: c.rain, wind: c.wind, fade: c.fade, water: c.water ?? WATER, city: skylines.get(c) });
}
// between cities: no skyline and no water, only the globe
const SPACE = { top: [0.002, 0.004, 0.014], mid: [0.004, 0.009, 0.03], low: [0.008, 0.016, 0.05], sea: [0, 0, 0], water: H, stars: 1.6, fade: 13 };
skylines.set(SPACE, Object.assign(document.createElement('canvas'), { width: 2, height: 2 }));
const SKY_ONLY = new Set(['fly', 'map']);

/* ---------- flares ---------- */

const SHAPES = {
  arc: (n, r) => { const s = 74 + r() * 14, k = r() < 0.5 ? 1 : -1; return Array.from({ length: n }, (_, i) => { const u = i - (n - 1) / 2; return [u * s, k * (u * u * 15 - 20)]; }); },
  slash: (n, r) => { const k = r() < 0.5 ? 1 : -1; return Array.from({ length: n }, (_, i) => { const u = i - (n - 1) / 2; return [u * 66 * k, u * 50]; }); },
  zig: (n) => Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * 76, i % 2 ? 38 : -38]),
  tall: (n, r) => { const k = r() < 0.5 ? 1 : -1; return Array.from({ length: n }, (_, i) => { const u = i - (n - 1) / 2; return [Math.sin(i * 1.2) * 34 * k, u * 80]; }); },
  hook: (n, r) => { const k = r() < 0.5 ? 1 : -1; return Array.from({ length: n }, (_, i) => { const a = (i / n) * 4.4; return [Math.cos(a) * 92 * k, Math.sin(a) * 92]; }); },
};

function plan(c) {
  const r = random(c.seed);
  const out = [];
  if (c.last) {
    const path = [[180, 640], [360, 560], [540, 640], [600, 440], [440, 330], [250, 400], [130, 270], [330, 200], [540, 215], [360, 440]];
    return path.map(([x, y], i) => ({ at: i, x, y, c: WHITE, lx: x, ph: i, label: CITIES[i].name }));
  }
  const lastOf = {};
  c.volleys.forEach((volley, k) => {
    for (const [colour, n, off] of volley) {
      const at = k + (off ? 0.5 : 0);
      let best = null, bestScore = -1e9;
      for (let i = 0; i < 60; i++) {
        const names = n < 3 ? ['arc'] : Object.keys(SHAPES);
        const pts = SHAPES[names[Math.floor(r() * names.length)]](n, r);
        const cx = 110 + r() * 500, cy = 240 + r() * 440;
        const placed = pts.map(([x, y]) => [cx + x, cy + y]);
        if (placed.some(([x, y]) => x < 62 || x > 658 || y < 172 || y > 748)) continue;
        let gap = 400;
        for (const f of out) if (f.at > at - c.hang - 0.4) for (const [x, y] of placed) gap = Math.min(gap, Math.hypot(x - f.x, y - f.y));
        const l = lastOf[colour];
        const travel = l ? Math.hypot(placed[0][0] - l[0], placed[0][1] - l[1]) : 200;
        const s = Math.min(gap, 96) * 4 - Math.max(0, travel - 220) * 0.5 + r() * 40;
        if (s > bestScore) { bestScore = s; best = placed; }
      }
      lastOf[colour] = best.at(-1);
      best.forEach(([x, y], i) => out.push({ at: at + i * 0.03, x, y, c: colour, lx: clamp(x + (r() - 0.5) * 160, 40, 680), ph: r() * 6 }));
    }
  });
  return out;
}

function place(f) {
  const a = clock - f.at;
  if (f.chain) return [f.px, f.py, 1];
  if (f.still) return [f.x, f.y + Math.sin(time * 1.6 + f.ph) * 5, 1];
  if (a < 0) {
    const k = clamp(1 + a / RISE, 0, 1);
    return [lerp(f.lx, f.x, k), lerp(WATER - 40, f.y, 1 - (1 - k) ** 2.2), 0];
  }
  const wind = (city.wind ?? 0) * (a - city.hang * 0.5);
  return [clamp(f.x + wind + Math.sin(a * 1.7 + f.ph) * 4, 34, W - 34), f.y + a * a * 5, clamp(1 - (a - city.hang) / 0.45, 0, 1)];
}

const loose = (f) => !f.chain && !f.gone && clock >= f.at;
const colourNow = (f) => (city.blink && !f.chain && f.c < WHITE ? [1, 2][(f.c === 1 ? 0 : 1) ^ (Math.max(0, Math.floor(clock)) & 1)] : f.c);

function matches(chain, c) {
  const last = chain.list.at(-1);
  return c === WHITE || last.c === WHITE || last.c === c;
}

function pin(f) {
  const [x, y] = place(f);
  f.c = colourNow(f);
  if (!cur) { cur = { list: [] }; chains.push(cur); }
  f.chain = cur;
  f.px = x; f.py = y; f.hit = time;
  cur.list.push(f);
  const n = cur.list.length;
  sound.link(n, pan(x));
  navigator.vibrate?.(6);
  for (let i = 0; i < 14 + n * 3; i++) {
    const a = Math.random() * 7, v = (90 + Math.random() * 200) * (1 + n * 0.06);
    R?.spark(x, y, Math.cos(a) * v, Math.sin(a) * v, 0.3 + Math.random() * 0.3, 4, ...LIGHT[f.c].map((q) => q * 0.8), 3.4, 160, 0.2);
  }
  if (f.label) pops.push({ s: f.label, x: clamp(x, 170, 550), y: y < 260 ? y + 62 : y - 74, c: WHITE, at: time, size: 26 });
  if (n === FULL) {
    const c = middle(cur.list);
    sound.ten(pan(c[0]));
    navigator.vibrate?.([12, 30, 24]);
    pops = pops.filter((p) => p.s !== 'PERFECT TEN');
    if (phase === 'count') pops.push({ s: 'PERFECT TEN', x: 360, y: city.last ? 850 : 196, c: mainColour(cur), at: time, size: 46, life: 1.2 });
    // the line whips itself bright from end to end
    cur.list.forEach((g, i) => later(i * 0.022, () => {
      for (let k = 0; k < 16; k++) { const a = Math.random() * 7, v = 80 + Math.random() * 260; R?.spark(g.px, g.py, Math.cos(a) * v, Math.sin(a) * v, 0.6 + Math.random() * 0.3, 4.5, ...LIGHT[g.c].map((q) => q * 0.8), 2.6, 120, 0.25); }
    }));
    R?.wave(c[0], c[1], 1);
    punch = 0.03;
    flash = { v: 0.9, c: mainColour(cur) };
    jump = Math.max(jump, 0.55);
    cur.done = true;
    cur.full = time;
    cur = null;
  }
}

const middle = (list) => [list.reduce((s, f) => s + f.px, 0) / list.length, list.reduce((s, f) => s + f.py, 0) / list.length];
function mainColour(chain) {
  const n = [0, 0, 0, 0, 0];
  for (const f of chain.list) n[f.c] += f.c === WHITE ? 0.5 : 1;
  return n.indexOf(Math.max(...n));
}

// open ends of unfinished lines, newest first
const ends = () => [...chains].reverse().filter((c) => c.list.length < FULL).flatMap((c) => [{ c, f: c.list.at(-1), head: false }, ...(c.list.length > 1 ? [{ c, f: c.list[0], head: true }] : [])]);

function sweep(ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy;
  const near = (x, y) => { const k = len2 ? clamp(((x - ax) * dx + (y - ay) * dy) / len2, 0, 1) : 1; return [Math.hypot(ax + dx * k - x, ay + dy * k - y), k]; };
  for (const l of lanterns) {
    if (cut || l.y > 800 || near(l.x, l.y)[0] > 40) continue;
    cut = true;
    l.shake = time;
    cur = null;
    sound.cut(pan(l.x));
    navigator.vibrate?.(40);
    pops.push({ s: 'CUT', x: l.x, y: l.y - 90, c: 0, at: time, size: 34 });
    return;
  }
  if (cut) return;
  if (ball && !doubled && clock > 8.55 && near(ball.x, ball.y)[0] < 74) {
    doubled = true;
    sound.ten(0);
    pops.push({ s: 'DOUBLED', x: 360, y: 400, c: WHITE, at: time, size: 60 });
    for (let i = 0; i < 160; i++) { const a = Math.random() * 7, v = 100 + Math.random() * 460; R?.spark(ball.x, ball.y, Math.cos(a) * v, Math.sin(a) * v, 0.9, 6, 0.5, 0.45, 0.6, 3, 40, 0.5); }
  }
  const hits = [];
  for (const f of flares) {
    if (!loose(f)) continue;
    const [x, y, a] = place(f);
    if (a < 0.15) continue;
    const [d, k] = near(x, y);
    if (d < REACH) hits.push({ f, k, d });
  }
  hits.sort((a, b) => a.k - b.k || a.d - b.d);
  for (const { f } of hits) if (!cur || matches(cur, colourNow(f))) pin(f);
}

const points10 = (n) => (n >= FULL ? 1500 : n * n * 10);
// beats tapped in the show count exactly like one more line
const tally = () => (chains.reduce((s, c) => s + points10(c.list.length), 0) + points10(show?.hits ?? 0)) * (doubled ? 2 : 1);

/* ---------- fireworks ---------- */

const sphere = () => { const z = Math.random() * 2 - 1, a = Math.random() * 6.283, q = Math.sqrt(1 - z * z); return [Math.cos(a) * q, Math.sin(a) * q]; };
const HEART = Array.from({ length: 44 }, (_, i) => { const a = (i / 44) * 6.283; return [Math.sin(a) ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16 - 0.1]; });

let crowded = 0;
function burst(x, y, c, size, kind, big = false) {
  // the more is already burning, the less each new one adds, so colours never drown in white
  const share = 1 / (1 + crowded * 0.34);
  crowded += 0.25 + size;
  const l = LIGHT[c], heart2 = LIGHT[[1, 2, 1, 4, 0][c]];
  const put = (vx, vy, life, s, m, drag, grav, flick, tail, split, k = l) => R?.spark(x, y, vx, vy, life, s, k[0] * m * share, k[1] * m * share, k[2] * m * share, drag, grav, flick, 0, tail, split);
  const S = 340 + size * 380, n = Math.round(70 + size * 170), long = 1 + size * 0.9;
  const ember = [l[0] * 0.35 + 0.8, l[1] * 0.4 + 0.42, l[2] * 0.35 + 0.12];
  const core = (m, r) => { for (let i = 0; i < n * m; i++) { const [u, v] = sphere(); put(u * S * r, v * S * r, long * 0.85, 4.5, 0.42, 2, 55, 0, 0, 0, heart2); } };
  if (kind === 'palm') {
    const arms = 8 + Math.round(size * 6), turn = Math.random() * 6;
    for (let i = 0; i < arms; i++) {
      const a = turn + (i / arms) * 6.283;
      for (let j = 0; j < 7; j++) { const v = S * (0.5 + 0.085 * j); put(Math.cos(a) * v + (Math.random() - 0.5) * 14, Math.sin(a) * v - 50, long * (0.9 + j * 0.05), 7 - j * 0.3, 0.85, 1.9, 170, 0, 20); }
    }
    core(0.25, 0.3);
  } else if (kind === 'ring') {
    const tilt = 0.35 + Math.random() * 0.4, turn = Math.random() * 3;
    for (let i = 0; i < n * 0.8; i++) {
      const a = (i / (n * 0.8)) * 6.283, u = Math.cos(a) * S, v = Math.sin(a) * S * tilt;
      put(u * Math.cos(turn) - v * Math.sin(turn), u * Math.sin(turn) + v * Math.cos(turn), long, 5, 0.8, 2, 55);
    }
    core(0.5, 0.45);
  } else if (kind === 'kiku') {
    // chrysanthemum: every petal drags a golden thread
    for (let i = 0; i < n * 0.75; i++) { const [u, v] = sphere(), k = 0.96 + Math.random() * 0.08; put(u * S * k, v * S * k, long * 1.25, 5, 0.75, 1.9, 60, 0, 9, 0, i % 3 ? l : ember); }
    core(0.3, 0.38);
  } else if (kind === 'willow') {
    for (let i = 0; i < n * 0.62; i++) { const [u, v] = sphere(); put(u * S * 0.95, v * S * 0.95 - 40, 1.7 + size * 1.1 + Math.random() * 0.4, 4.6, 0.62, 2.1, 125, 0, 15, 0, ember); }
  } else if (kind === 'crossette') {
    for (let i = 0; i < 9 + size * 11; i++) { const [u, v] = sphere(), k = 0.75 / Math.max(0.35, Math.hypot(u, v)); put(u * S * k, v * S * k, long * 0.95, 7, 0.9, 1.5, 60, 0, 26, 1); }
    core(0.3, 0.3);
  } else if (kind === 'heart') {
    const turn = (Math.random() - 0.5) * 0.5;
    for (const k of [1, 0.93]) for (const [u, v] of HEART) put((u * Math.cos(turn) - v * Math.sin(turn)) * S * 0.8 * k, (u * Math.sin(turn) + v * Math.cos(turn)) * S * 0.8 * k, long * 1.05, 5.5, 0.9, 2, 40);
    core(0.35, 0.3);
  } else {
    const flick = kind === 'strobe' ? 0.5 : 0, pop = kind === 'crackle' ? 2 : 0;
    for (let i = 0; i < n; i++) {
      const [u, v] = sphere(), k = 0.9 + Math.random() * 0.14;
      put(u * S * k, v * S * k, long + Math.random() * 0.35, 4.8, kind === 'strobe' ? 1.2 : 0.8, 2, 65, flick, 0, pop && i % 2 ? 2 : 0);
    }
    core(0.4, 0.5);
  }
  R?.spark(x, y, 0, 0, 0.09, 110 + size * 110, ...l.map((q) => (0.3 + q * 1.1) * share), 0, 0);
  if (big) {
    for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283; put(Math.cos(a) * S * 1.35, Math.sin(a) * S * 1.35, 1.5, 6.5, 0.9, 1.7, 90, 0, 22, 0, i % 2 ? [1.2, 0.95, 0.55] : l); }
    R?.wave(x, y, 0.9);
  }
  flash = { v: Math.min(1.5, flash.v * 0.6 + 0.45 + size * 0.7), c };
  shake = Math.max(shake, big ? 14 : size > 0.7 ? 6 : 0);
}

function write(str, x, y, size, c, { m = 0.5, life = 2, gap = 7, from = null, loose: wobble = 8, dot = 6 } = {}) {
  const l = LIGHT[c];
  for (const [px, py] of points(str, x, y, size, gap)) {
    const k = 3.4;
    if (from) R?.spark(from[0], from[1], (px - from[0]) * k, (py - from[1]) * k, life * (0.8 + Math.random() * 0.4), dot, l[0] * m, l[1] * m, l[2] * m, k, 4, 0.12, 0, 0, 0, 1.5);
    else R?.spark(px, py, (Math.random() - 0.5) * wobble, (Math.random() - 0.5) * wobble, life * (0.7 + Math.random() * 0.5), dot, l[0] * m, l[1] * m, l[2] * m, 1.5, 5);
  }
}

/* ---------- the midnight show: one note per firework ---------- */

function buildShow() {
  const order = [...chains].sort((a, b) => a.list.length - b.list.length);
  const all = order.flatMap((chain) => chain.list.map((f, i) => ({ f, chain, i, size: chain.list.length >= FULL ? 0.62 : Math.min(0.5, 0.12 + chain.list.length * 0.06) })));
  // half the song, always at the same pace, with your fireworks spread over its notes
  const notes = title ? all.length : all.length ? 28 : 0, from = title ? 0 : (index % 2) * 28;
  const starts = [];
  let beats = 0;
  for (let k = 0; k < notes; k++) { starts.push(beats); beats += SONG[(from + k) % SONG.length][1]; }
  const pace = clamp(8.4 / (beats || 1), 0.2, title ? 0.24 : 0.32);
  let was = -1;
  let seq = all.map((s, j) => {
    const k = Math.floor((j * notes) / all.length), first = k !== was;
    was = k;
    return { ...s, at: starts[k] * pace + (first ? 0 : 0.05 + Math.random() * 0.1) };
  });
  // the last ten strong beats are yours; the tenth is the closing note of the tune
  const mine = [];
  if (notes && !title) for (let k = 0; k < FULL; k++) {
    const at = (11 + k * 2) * pace, before = mine.at(-1);
    const near = seq.filter((s) => Math.abs(s.at - at) < pace * 1.3);
    const cost = (s) => Math.abs(s.at - at) * 500 - (before ? Math.min(260, Math.hypot(s.f.px - before.x, s.f.py - before.y)) : 0);
    const s = near.sort((a, b) => cost(a) - cost(b))[0];
    if (s) { seq = seq.filter((q) => q !== s); mine.push({ at, s, x: s.f.px, y: s.f.py, c: s.f.c }); } else mine.push({ at, ...spare(k, before) });
  }
  seq.sort((a, b) => a.at - b.at);
  return { seq, next: 0, tune: starts.map((b, k) => ({ note: from + k, at: b * pace })), heard: 0, x: 360, pace, end: beats * pace + 0.15, closed: false, key: KEYS[index], level: clamp(all.length / 34, 0.2, 1), lit: all.length, beats: mine, hits: 0, hitAt: -1 };
}

// a place in the sky for a beat that has no firework of yours waiting
function spare(k, before) {
  const x = 130 + ((k * 277 + index * 91) % 460), y = 260 + ((k * 163 + index * 57) % 330);
  return { x: before && Math.abs(x - before.x) < 120 ? 720 - x : x, y, c: chains[k % chains.length]?.list[0].c ?? k % 4 };
}

// Pago Pago: every flare you caught brings back one city, and the song is sung through once.
function buildLast() {
  const caught = new Set(chains.flatMap((c) => c.list.map((f) => f.at)));
  const seq = [];
  const share = [6, 6, 6, 5, 5, 6, 6, 6, 5, 5];
  let note = 0, beats = 0;
  share.forEach((n, i) => {
    const m = run[i]?.shape ?? save.best[i]?.shape ?? Array.from({ length: 6 }, (_, k) => [360 + Math.cos(k) * 170, 420 + Math.sin(k) * 150, k % 4]);
    for (let k = 0; k < n; k++) {
      const p = m[Math.floor((k / n) * m.length)];
      seq.push({ city: i, first: k === 0, lit: caught.has(i), f: { px: p[0], py: p[1], c: p[2] }, size: 0.5 + (k === n - 1 ? 0.3 : 0), note, at: beats });
      beats += SONG[note++][1];
    }
  });
  const pace = 0.285, mine = [];
  // one beat for every city, a moment after it appears
  seq.filter((s) => s.first).forEach((s, i) => {
    const m = seq.filter((q) => q.city === i)[3].f, before = mine.at(-1);
    let b = Math.ceil(Math.max(s.at + 2, 5));
    if (b % 2 === 0) b++;
    mine.push({ at: b * pace, x: before && Math.hypot(m.px - before.x, m.py - before.y) < 120 ? 720 - m.px : m.px, y: clamp(m.py, 230, 640), c: m.c });
  });
  for (const s of seq) s.at *= pace;
  return { seq, next: 0, tune: [], heard: 0, x: 360, pace, end: beats * pace + 0.2, closed: false, key: 0, last: true, lit: caught.size, level: 1, beats: mine, hits: 0, hitAt: -1 };
}

function leaveShow() {
  if (phase !== 'show') return;
  if (!title) finish();
  if (show?.last) toMap();
  else go('result');
}

// one of your linked fireworks goes off
function fire(s, scale) {
  const { px, py, c } = s.f, n = s.chain.list.length;
  s.f.gone = true;
  struck = c;
  show.x = px;
  if (scale) { burst(px, py, c, s.size * scale, city.shell); sound.boom(pan(px), s.size * 0.5 * scale); }
  jump = Math.min(1, jump + 0.12);
  shownScore += points10(n) / n * (doubled ? 2 : 1);
  if (n >= FULL && s.i === FULL - 1) {
    const [mx, my] = middle(s.chain.list);
    const x = clamp(mx, 210, 510), y = clamp(my, 330, 600);
    burst(x, y, mainColour(s.chain), title ? 0.9 : 0.6, city.shell, true);
    write('10', x, y - 130, 260, mainColour(s.chain), { from: [x, y], life: 2.3, m: 1.7, gap: 3, dot: 7 });
    sound.boom(pan(x), 1);
    punch = 0.045;
    flash.v = 1.6;
  }
}

/* ---------- tapping along: ten beats, one firework held back for each ---------- */

const EARLY = 0.16, LATE = 0.18, LEAD = 0.95;

function tap() {
  if (phase !== 'show' || !show?.beats.length || show.closed) return;
  const k = show.beats.findIndex((b) => !b.state), b = show.beats[k], before = show.beats[k - 1];
  if (!b) return;
  if (t >= b.at - EARLY) return strike(b);
  // still counting in, or the second half of a double tap
  if ((!k && t < b.at - 0.5) || t - show.hitAt < 0.22) return;
  const say = (s, q) => pops.push({ s, x: clamp(q.x, 130, 590), y: q.y - 70, c: WHITE, at: time, size: 28, life: 0.5 });
  if (before?.state === 'miss' && t - before.at < (before.early ? LATE : 0.3)) return before.early || say('LATE', before);
  // guessing costs you the beat, so drumming on the glass gets you nowhere
  b.state = 'miss';
  b.early = true;
  say('TOO SOON', b);
}

function strike(b) {
  const n = ++show.hits, here = show.last ? CITIES[show.city ?? 0] : city, true10 = n === FULL;
  b.state = 'hit';
  b.hit = time;
  show.hitAt = t;
  if (b.s) fire(b.s, 0);
  struck = b.c;
  power = Math.min(1, power + 0.1);
  burst(b.x, b.y, b.c, 0.55 + n * 0.035, here.shell, true10);
  if (!true10) R?.wave(b.x, b.y, 0.4 + n * 0.04);
  sound.strike(n, pan(b.x), show.key);
  navigator.vibrate?.(12);
  punch = Math.max(punch, 0.014 + n * 0.002);
  jump = 1;
  shownScore += (points10(n) - points10(n - 1)) * (doubled ? 2 : 1);
  pops.push({ s: String(n), x: clamp(b.x, 60, 660), y: b.y - 90, c: b.c, at: time, size: 40 + n * 2, life: 0.55 });
  if (true10) {
    pops.push({ s: 'PERFECT TEN', x: 360, y: 196, c: b.c, at: time, size: 52, life: 0.95 });
    sound.ten(0);
    navigator.vibrate?.([12, 30, 24]);
    flash.v = 1.5;
  }
}

// a ring closes on each held firework; tap anywhere when it lands
function rings(ctx) {
  show.beats.filter((b) => !b.state && b.at - t < LEAD).forEach((b, i) => {
    const u = clamp((b.at - t) / LEAD, 0, 1), r = 38 + u * 130, a = Math.min(1, (1 - u) * 5) * (i ? 0.4 : 1);
    const s = 1.05 + 0.35 * (1 - u) ** 3;
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(4,6,13,.45)';
    ctx.beginPath(); ctx.arc(b.x, b.y, 40, 0, 7); ctx.fill();
    ctx.drawImage(sprites[b.c], b.x - 60 * s, b.y - 60 * s, 120 * s, 120 * s);
    for (const [w, ink] of [[11, 'rgba(4,6,13,.5)'], [5, u < 0.2 ? '#fff8ea' : INK[b.c]]]) {
      ctx.lineWidth = w;
      ctx.strokeStyle = ink;
      ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, 7); ctx.stroke();
    }
  });
  ctx.globalAlpha = 1;
}

function playShow() {
  // the drums keep going under the tune, two steps to a beat
  const step = Math.floor((t / show.pace) * 2);
  if (!title && step !== show.step && t < show.end && show.seq.length) { show.step = step; if (step % 2 === 0 || show.pace > 0.24) sound.drum(step + 6, 0.6 + power * 0.4, show.last ? show.city ?? 0 : index); }
  // the crowd claps on the strong beats, which are the ones to tap
  const strong = Math.floor((t / show.pace - 1) / 2);
  if (show.beats.length && strong > (show.strong ?? 0) && t < show.end) { show.strong = strong; sound.clap(show.hits / FULL); jump = Math.max(jump, 0.45); }
  while (show.heard < show.tune.length && show.tune[show.heard].at <= t) sound.note(show.tune[show.heard++].note, pan(show.x), show.pace, show.key);
  for (const b of show.beats) {
    if (!b.state && t > b.at + LATE) b.state = 'miss';
    // nobody called it: it still goes up, only smaller
    if (b.state === 'miss' && !b.out && t > b.at) { b.out = true; if (b.s) fire(b.s, 0.35); }
  }
  while (show.next < show.seq.length && show.seq[show.next].at <= t) {
    const s = show.seq[show.next++];
    const { px, py, c } = s.f;
    if (show.last) {
      if (s.first) { lookAt(CITIES[s.city]); show.city = s.city; show.cityAt = time; wishes = []; punch = 0.035; power = 0.25; if (!s.lit) power = 0; }
      if (s.lit) {
        struck = c;
        power = Math.min(1, power + 0.13);
        burst(px, py, c, s.size * 0.6, CITIES[s.city].shell);
        sound.boom(pan(px), s.size * 0.7);
      }
      sound.note(s.note, pan(px), show.pace, 0, s.lit ? 1 : 0.18);
      jump = s.lit ? 1 : jump;
      continue;
    }
    // your own fireworks stay the biggest once the tapping starts
    fire(s, title ? 1 : 0.7);
    power = Math.max(power, show.level * (0.15 + (0.35 * show.next) / show.seq.length));
  }
  if (!show.closed && t > show.end) {
    show.closed = true;
    if (title) { sound.cheer(0.7); jump = 1; later(1.2, () => { replaying = false; if (save.reached > 0) toMap(); else arrive(0); }); return; }
    const lit = show.last ? show.lit * 5 : show.lit;
    if (show.last) lookAt(city);
    if (!lit) {
      pops.push({ s: 'SOMEBODY COUGHS', x: 360, y: 430, c: WHITE, at: time, size: 34, life: 2 });
      later(1.4, leaveShow);
      return;
    }
    const level = clamp(lit / 34, 0.25, 1);
    sound.cheer(show.last ? 1 : level);
    sound.chord(0, show.key, 2.4);
    sound.boom(0, 0.9);
    jump = 1;
    punch = 0.06;
    power = Math.max(power, level);
    R?.wave(360, 420, 2);
    const words = show.last || index === 8 ? ['HELLO', '2027'] : ['HAPPY', 'NEW YEAR'];
    words.forEach((w, i) => write(w, 360, 236 + i * 142, w.length > 6 ? 98 : 122, 1, { from: [360, 400], life: 2.9, m: 2.4, gap: 3.2, dot: 6.5 }));
    if (show.last || index === 7 || index === 8 || show.hits === FULL) throwConfetti(show.last ? 150 : 100);
    const wave = show.last ? 36 : 5 + Math.round(level * 6) + show.hits;
    for (let i = 0; i < wave; i++) later(0.1 + i * (show.last ? 0.16 : 0.12), () => {
      const x = 60 + Math.random() * 600, y = show?.last ? 170 + Math.random() * 560 : 590 + Math.random() * 150;
      struck = Math.floor(Math.random() * 4);
      burst(x, y, struck, show?.last ? 0.3 + Math.random() * 0.6 : 0.2 + Math.random() * 0.15, show?.last ? CITIES[Math.floor(Math.random() * 9)].shell : city.shell);
      sound.boom(pan(x), show?.last ? 0.5 : 0.18);
      jump = 1;
    });
    later(show.last ? 6 : 2.6, leaveShow);
  }
}

/* ---------- flow ---------- */

let title = true;

function toTitle() {
  title = true;
  index = 0;
  city = CITIES[0];
  lookAt(city);
  go('title');
  clock = 0;
  chains = []; cur = null; lanterns = []; ball = null; doubled = false; show = null;
  // the first ten: a slow wave of gold that teaches the whole game in one stroke
  flares = Array.from({ length: FULL }, (_, i) => ({ at: -5, still: true, x: 96 + i * 58.5, y: 640 + Math.sin(i * 0.85) * 62, c: 1, ph: i, lx: 0 }));
  veil = 1;
}

function toMap() {
  go('map');
  lookAt(SPACE);
  R?.clear();
  wishes = []; confetti = []; chains = []; flares = []; cur = null; queue = []; show = null;
  veil = 1;
  title = false;
}

// follow the new year westwards to the next city; replaying the same one skips the trip
function arrive(i) {
  const again = !title && i === index && phase === 'result';
  trip = { from: title || !SKY_ONLY.has(phase) ? CITIES[index].at : [lon, lat], to: CITIES[i].at };
  if (title) trip.from = [-95, 12];
  trip.turn = (trip.from[0] - trip.to[0] + 360) % 360;
  title = false;
  index = i;
  city = CITIES[i];
  R?.clear();
  flares = plan(city);
  chains = []; cur = null; cut = false; doubled = false; show = null; pops = []; queue = []; wishes = []; confetti = [];
  score = shownScore = 0;
  clock = -99;
  beat = tick = -1;
  hush = power = 0;
  struck = -1;
  const r = random(city.seed + 5);
  lanterns = Array.from({ length: city.lanterns ?? 0 }, (_, k) => ({ x: 90 + ((k * 211) % 540) + r() * 40, y0: 330 + k * 150, v: 38 + r() * 16, ph: r() * 6, y: 2000 }));
  ball = city.ball ? { x: 360, y: 170 } : null;
  save.reached = Math.max(save.reached, i);
  store();
  if (again) return land();
  go('fly');
  veil = 0.6;
  lookAt(SPACE);
  sound.fly?.();
}

const FLIGHT = 1.35;
function land() {
  go('arrive');
  lookAt(city);
  R?.clear();
  glare = trip && phase ? 1 : 0;
}
let glare = 0, starsOut = 0, waiting = false, patience = 8;

function startCount() {
  if (phase === 'fly') land();
  go('count');
  clock = -0.85;
}

function midnight() {
  cur = null;
  finger = null;
  go('hush');
  sound.hush();
}

function finish() {
  starsOut = 0;
  score = tally();
  const best = [...chains].sort((a, b) => b.list.length - a.list.length)[0];
  const entry = {
    score, lit: chains.reduce((s, c) => s + c.list.length, 0), tens: chains.filter((c) => c.list.length >= FULL).length + (show?.hits === FULL ? 1 : 0), stars: stars(index, score),
    beats: show?.hits ? show.beats.map((b) => (b.state === 'hit' ? b.c : -1)) : null, hits: show?.hits ?? 0,
    shape: best ? best.list.map((f) => [Math.round(f.px), Math.round(f.py), f.c]) : null,
  };
  run[index] = entry;
  if (!save.best[index] || save.best[index].score < score) save.best[index] = entry;
  save.reached = Math.max(save.reached, index + 1);
  store();
}

// one, two and three stars, set from simulated players of different speeds
const PAR = [[800, 3400, 6000], [800, 3400, 6200], [800, 3500, 6200], [600, 2300, 4000], [800, 3200, 6400], [800, 3300, 5800], [800, 3400, 5800], [1000, 4200, 7800], [1200, 5800, 11000], [250, 1200, 2400]];
const stars = (i, s) => PAR[i].filter((p) => s >= p).length;

const game = {
  update(dt) {
    time += dt;
    t += dt;
    // the first flight waits for a tap if the phone still keeps the sound off
    waiting = phase === 'fly' && audio.asleep && !audio.muted && patience > 0 && t > 0.7 && t < 0.7 + dt * 1.5;
    if (waiting) { t = 0.7; patience -= dt; }
    R?.step(dt);
    for (let i = 0; i < queue.length; i++) if (queue[i].at <= time) { const [q] = queue.splice(i--, 1); q.f(); }
    veil = Math.max(0, veil - dt * 2.4);
    flash.v = Math.max(0, flash.v - dt * 2.6);
    jump = Math.max(0, jump - dt * 0.35);
    crowded *= Math.exp(-dt * 1.3);
    shake = Math.max(0, shake - dt * 30);
    hush = lerp(hush, phase === 'hush' ? 1 : 0, 1 - Math.exp(-dt * 9));
    pops = pops.filter((p) => time - p.at < (p.life ?? 0.95));

    glare = Math.max(0, glare - dt * 2.2);
    punch *= Math.exp(-dt * 5);
    zoom = lerp(zoom, phase === 'hush' ? 1.07 : 1, 1 - Math.exp(-dt * (phase === 'hush' ? 5 : 9)));
    embers(dt);
    if (phase === 'title') {
      if (Math.random() < dt * 0.9) burst(60 + Math.random() * 600, 480 + Math.random() * 230, Math.floor(Math.random() * 4), 0.06 + Math.random() * 0.2, CITIES[Math.floor(Math.random() * 9)].shell);
      if (R) LANDMARKS.KIRITIMATI(R, dt, time, 0.05, false);
      if (chains.some((c) => c.done)) { later(0.55, () => { if (phase === 'title') { go('show'); show = { ...buildShow(), key: 0 }; } }); chains.forEach((c) => (c.done = false)); }
    } else if (phase === 'fly') {
      if (t > FLIGHT) land();
    } else if (phase === 'map') mapSparks(dt);
    else if (phase === 'arrive') {
      if (t > 3) startCount();
    } else if (phase === 'count') {
      clock += dt;
      count();
      if (clock >= 10) midnight();
    } else if (phase === 'hush') {
      if (t > 0.6) {
        show = city.last ? buildLast() : buildShow();
        go('show');
        if (show.last) shownScore = tally();
        if (chains.length) { sound.slam(); punch = 0.06; R?.wave(360, 520, 1.6); }
        finish();
      }
    } else if (phase === 'show') playShow();
  },

  down(x, y) {
    for (const b of buttons) if (Math.abs(x - b.x) < b.w / 2 && Math.abs(y - b.y) < b.h / 2) return b.f();
    if (phase === 'fly' && t > 0.25) return land();
    // once the words are up a tap moves on
    if (phase === 'show' && !title && show.closed && t > show.end + 1) return leaveShow();
    if (phase === 'show') return tap();
    if (phase === 'arrive' && t > 0.4) return startCount();
    if (phase !== 'count' && phase !== 'title') return;
    finger = [x, y];
    cut = false;
    cur = null;
    const free = flares.some((f) => { if (!loose(f)) return false; const [fx, fy, a] = place(f); return a > 0.15 && Math.hypot(fx - x, fy - y) < REACH; });
    if (!free) {
      // picking a banked line up again by its end
      const e = ends().find((q) => Math.hypot(q.f.px - x, q.f.py - y) < REACH + 8);
      if (e) { cur = e.c; if (e.head) cur.list.reverse(); e.f.hit = time; sound.link(cur.list.length, pan(x)); }
    }
    sweep(x, y, x, y);
  },
  move(x, y) {
    if (!finger) return;
    sweep(finger[0], finger[1], x, y);
    if (finger) finger = [x, y];
  },
  // a second finger that lands while the first is still down
  tap,
  up() { finger = null; cur = null; cut = false; },
  draw,
};

function count() {
  const k = Math.floor(clock);
  if (clock >= 0 && k !== beat && k < 10) {
    beat = k;
    sound.count(10 - k);
    write(String(10 - k), 360, 270, 400, WHITE, { m: 0.24 + k * 0.022, life: 0.95, gap: 3.4, loose: 14 + k * 3, dot: 7 + k * 0.6 });
    if (k > 6) { R?.wave(360, 470, 0.5); punch = Math.max(punch, 0.012); jump = Math.max(jump, 0.25 + (k - 7) * 0.15); }
  }
  const q = Math.floor(clock * 4);
  if (clock >= 0 && q !== tick) { tick = q; sound.pulse(q, clock / 10, KEYS[index]); sound.drum(q, clock / 10, index); if (q === 28) sound.rise(3); }
  for (const f of flares) {
    const a = clock - f.at;
    if (a > -RISE && !f.up) { f.up = true; if (Math.random() < 0.5) sound.launch(pan(f.x)); }
    if (a < 0 && a > -RISE) {
      const [x, y] = place(f), l = LIGHT[colourNow(f)];
      R?.spark(x, y, (Math.random() - 0.5) * 36, 60 + Math.random() * 90, 0.3 + Math.random() * 0.35, 3.6, l[0] * 0.3 + 0.5, l[1] * 0.3 + 0.3, l[2] * 0.3 + 0.12, 2, 120, 0.3);
      R?.beam(x, y, x, y + 6, 9, l[0] * 0.09 + 0.04, l[1] * 0.09 + 0.04, l[2] * 0.09 + 0.04);
    } else if (a >= 0 && !f.open) {
      f.open = true;
      const l = LIGHT[colourNow(f)];
      for (let i = 0; i < 18; i++) { const g = Math.random() * 7, v = 60 + Math.random() * 190; R?.spark(f.x, f.y, Math.cos(g) * v, Math.sin(g) * v, 0.3 + Math.random() * 0.25, 4, l[0] * 0.8, l[1] * 0.8, l[2] * 0.8, 3.6, 90); }
    } else if (a >= 0 && !f.chain && !f.gone && place(f)[2] <= 0) f.gone = true;
  }
  for (const l of lanterns) {
    l.y = l.y0 + 420 - clock * l.v * 1.5 - 60;
    l.x += Math.sin(time * 0.6 + l.ph) * 0.25;
  }
  if (ball) ball.y = 190 + clamp(clock, 0, 10) * 47;
  if (finger) sweep(finger[0], finger[1], finger[0], finger[1]);
}

const many = (x) => Math.floor(x + Math.random());

// everything that keeps burning: hanging flares, landmarks, lanterns set free, confetti
function embers(dt) {
  if (phase === 'title' || phase === 'count') for (const f of flares) {
    if (f.gone || (!f.chain && clock < f.at)) continue;
    const full = f.chain && f.chain.list.length >= FULL;
    if (full && phase === 'count') continue;
    const [x, y, a] = place(f);
    if (a > 0.3) for (let i = many(dt * (f.chain ? 3 : 12)); i > 0; i--) { const l = LIGHT[colourNow(f)]; R?.spark(x + (Math.random() - 0.5) * 12, y + 6, (Math.random() - 0.5) * 34, 14 + Math.random() * 40, 0.4 + Math.random() * 0.5, 3.2, l[0] * 0.7 + 0.15, l[1] * 0.7 + 0.12, l[2] * 0.7 + 0.08, 0.6, 130, 0.3); }
  }
  if (cur && finger) {
    const e = cur.list.at(-1), l = LIGHT[e.c];
    for (let i = many(dt * (40 + cur.list.length * 14)); i > 0; i--) { const a = Math.random() * 7, v = 40 + Math.random() * 130; R?.spark(finger[0], finger[1], Math.cos(a) * v, Math.sin(a) * v, 0.25 + Math.random() * 0.25, 3.4, l[0] * 0.9, l[1] * 0.9, l[2] * 0.9, 3, 160, 0.2); }
  }
  if ((phase === 'show' && !title) || phase === 'result') {
    if (phase === 'result') {
      power *= Math.exp(-dt * 0.45);
      // the party goes on while you read your score
      if (run[index].lit && Math.random() < dt * (t < 7 ? 1.5 : 0.5)) { const x = 50 + Math.random() * 620; struck = Math.floor(Math.random() * 4); burst(x, 560 + Math.random() * 190, struck, 0.1 + Math.random() * 0.2, city.shell); sound.boom(pan(x), 0.06); }
      if (starsOut < run[index].stars && t > 0.35 + starsOut * 0.28) {
        const x = 360 + (starsOut - 1) * 104;
        starsOut++;
        sound.link(4 + starsOut * 2, pan(x));
        for (let i = 0; i < 46; i++) { const a = Math.random() * 7, v = 120 + Math.random() * 380; R?.spark(x, 520, Math.cos(a) * v, Math.sin(a) * v, 0.4 + Math.random() * 0.5, 4.2, 1.5, 0.95, 0.3, 3, 160, 0.2); }
      }
    }
    const here = show?.last && show.city != null && !show.closed ? CITIES[show.city] : city;
    if (power > 0.02) LANDMARKS[here.name](R, dt, time, power, struck >= 0, LIGHT[Math.max(0, struck)]);
    struck = -1;
    if (here.name === 'BANGKOK' && power > 0.05 && wishes.length < 70) for (let i = many(dt * 16 * power); i > 0; i--) wishes.push({ x: 20 + Math.random() * 680, y: 1010 + Math.random() * 60, v: 46 + Math.random() * 60, s: 0.16 + Math.random() * 0.3, ph: Math.random() * 6 });
  }
  for (const w of wishes) { w.y -= w.v * dt; w.x += Math.sin(time * 0.7 + w.ph) * 9 * dt; R?.beam(w.x, w.y, w.x, w.y, 46 * w.s + 12, 0.05, 0.026, 0.008); }
  if (wishes.length) wishes = wishes.filter((w) => w.y > -40);
  for (const q of confetti) { q.vy += (150 - q.vy) * dt * 1.6; q.vx *= Math.exp(-dt * 1.4); q.x += (q.vx + Math.sin(time * 2.4 + q.ph) * 46) * dt; q.y += q.vy * dt; }
  if (confetti.length) confetti = confetti.filter((q) => q.y < H + 20);
}

function throwConfetti(n) {
  for (let i = 0; i < n; i++) { const s = Math.random() < 0.5 ? -1 : 1; confetti.push({ x: 360 - s * (380 + Math.random() * 40), y: 900 + Math.random() * 120, vx: s * (260 + Math.random() * 760), vy: -500 - Math.random() * 900, ph: Math.random() * 6, c: i % 5, w: 7 + Math.random() * 9 }); }
}

// lines and flares as light, so they glow in the smoke and on the water
function glow() {
  if (!R) return;
  const armed = phase === 'hush' ? 1 : phase === 'show' ? 0.8 : 0;
  const seen = phase === 'title' || phase === 'count' || phase === 'hush' || (phase === 'show' && !show.last);
  if (seen) for (const c of chains) {
    const n = c.list.length, full = n >= FULL, fresh = full ? Math.exp(-(time - (c.full ?? 0)) * 3.2) : 0;
    const k = c === cur ? 0.055 + n * 0.006 : Math.max(armed * 0.075, full ? fresh * 0.4 : 0.026);
    if (k > 0.003) for (let i = 1; i < n; i++) {
      const a = c.list[i - 1], b = c.list[i];
      if (a.gone || b.gone) continue;
      const l = LIGHT[b.c === WHITE ? a.c : b.c];
      R.beam(a.px, a.py, b.px, b.py, 9, l[0] * k, l[1] * k, l[2] * k);
    }
    if (c === cur && n > 1) {
      // a spark runs along the fuse, faster as the line grows
      const u = (time * (2.5 + n * 0.7)) % (n - 1), i = Math.floor(u), a = c.list[i], b = c.list[i + 1], q = u - i, l = LIGHT[b.c];
      const x = lerp(a.px, b.px, q), y = lerp(a.py, b.py, q);
      R.beam(x, y, x, y, 20, 1.6 + l[0], 1.6 + l[1], 1.6 + l[2]);
    }
    if (c === cur && finger) { const e = c.list.at(-1), l = LIGHT[e.c]; R.beam(e.px, e.py, finger[0], finger[1], 6, l[0] * 0.03, l[1] * 0.03, l[2] * 0.03); }
  }
  if (seen) for (const f of flares) {
    if (f.gone || (!f.chain && clock < f.at)) continue;
    const full = f.chain && f.chain.list.length >= FULL && phase === 'count';
    const [x, y, a] = place(f), l = LIGHT[colourNow(f)], k = a * (full ? 0.01 : f.chain ? 0.05 : 0.09) * (0.8 + 0.4 * Math.random());
    R.beam(x, y, x, y, 34, l[0] * k * 3, l[1] * k * 3, l[2] * k * 3);
  }
  if (phase === 'fly' || phase === 'map') drawGlobe();
}

/* ---------- the globe ---------- */

const ease = (k) => k * k * (3 - 2 * k);
function drawGlobe() {
  let cx = 360, cy = 300, r = 205, bright = 1, front, stretch = 0;
  if (phase === 'fly') {
    const k = ease(clamp(t / (FLIGHT * 0.8), 0, 1)), z = clamp((t - FLIGHT * 0.62) / (FLIGHT * 0.38), 0, 1);
    lon = trip.from[0] - trip.turn * k;
    lat = lerp(trip.from[1], trip.to[1], k);
    cy = 560; r = 270 * (1 + 5.5 * z * z * z); bright = 1 - 0.3 * z; stretch = z;
    const a = westward(CITIES[Math.max(0, index - 1)].at[0]), b = index ? westward(CITIES[index].at[0]) : 4;
    front = index ? lerp(index === 1 ? 4 : a, b, k) : 4 * k;
  } else {
    lon -= 0.16; lat = lerp(lat, 14, 0.02);
    front = save.reached >= CITIES.length ? 360 : save.reached < 2 ? 8 : westward(CITIES[Math.min(9, save.reached) - 1].at[0]);
  }
  const look0 = ((lon + 540) % 360) - 180;
  for (const [a, b] of DOTS) {
    const [x, y, d] = project(a, b, look0, lat);
    if (d < 0.02) continue;
    const X = cx + x * r, Y = cy + y * r;
    if (X < -20 || X > 740 || Y < -20 || Y > 1300) continue;
    const w = westward(a), on = w < front, edge = Math.exp(-(((w - front) / 9) ** 2)), k = bright * (0.35 + 0.65 * d);
    const s = 6.5 * (r / 270) ** 0.6 * (0.55 + 0.45 * d);
    if (on) R.beam(X, Y, X, Y, s, (7 + edge * 14) * k, (4.4 + edge * 9) * k, (1.2 + edge * 4) * k);
    else R.beam(X, Y, X, Y, s, 1.5 * k, 3.1 * k, 6.6 * k);
  }
  for (let i = 0; i < 90; i++) { const a = (i / 90) * 6.283, b = ((i + 1) / 90) * 6.283; R.beam(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(b) * r, cy + Math.sin(b) * r, 4 + stretch * 5, 0.016, 0.04, 0.09); }
  CITIES.forEach((c, i) => {
    const [x, y, d] = project(...c.at, look0, lat);
    if (d < 0.05) return;
    const done = phase === 'map' ? !!save.best[i] : i < index, here = phase === 'fly' && i === index;
    const X = cx + x * r, Y = cy + y * r, k = here ? 1.3 + Math.sin(time * 16) * 0.4 : done ? 1 : 0.35;
    R.beam(X, Y, X, Y, here ? 30 : 17, 13 * k, 11 * k, 8 * k);
  });
}

// the blue of the oceans and a thin line of air
function air(ctx, cy, r, a = 1) {
  const g = ctx.createRadialGradient(360 - r * 0.3, cy - r * 0.35, r * 0.1, 360, cy, r * 1.16);
  g.addColorStop(0, 'rgba(60,110,220,.20)'); g.addColorStop(0.7, 'rgba(30,70,180,.20)'); g.addColorStop(0.86, 'rgba(90,150,255,.42)'); g.addColorStop(1, 'rgba(60,120,255,0)');
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(360, cy, r * 1.16, 0, 7); ctx.fill(); ctx.restore();
}

// on the map every city you have visited keeps letting off fireworks
let nextPop = 0;
function mapSparks(dt) {
  if ((nextPop -= dt) > 0 || !R) return;
  nextPop = 0.1 + Math.random() * 0.25;
  const look0 = ((lon + 540) % 360) - 180, open = CITIES.filter((c, i) => save.best[i] && project(...c.at, look0, lat)[2] > 0.12);
  if (!open.length) return;
  const c = open[Math.floor(Math.random() * open.length)], [x, y] = project(...c.at, look0, lat), l = LIGHT[Math.floor(Math.random() * 4)];
  for (let i = 0; i < 34; i++) { const [u, v] = sphere(), s = 130 + Math.random() * 14; R.spark(360 + x * 205, 300 + y * 205, u * s + x * 60, v * s + y * 60, 0.7 + Math.random() * 0.4, 3.6, l[0] * 0.9, l[1] * 0.9, l[2] * 0.9, 2.2, 40); }
}

/* ---------- drawing ---------- */

const sprites = INK.map((ink, c) => {
  const s = document.createElement('canvas');
  s.width = s.height = 240;
  const g = s.getContext('2d');
  g.translate(120, 120);
  g.scale(2, 2);
  const halo = g.createRadialGradient(0, 0, 4, 0, 0, 58);
  halo.addColorStop(0, ink + '66');
  halo.addColorStop(0.35, ink + '22');
  halo.addColorStop(1, ink + '00');
  g.fillStyle = halo;
  g.fillRect(-60, -60, 120, 120);
  g.fillStyle = '#fffaf0';
  g.strokeStyle = ink;
  g.lineWidth = 6;
  g.lineJoin = 'round';
  g.beginPath();
  if (c === 0) g.arc(0, 0, 14, 0, 7);
  else if (c === 1) for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 9 : 20; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  else if (c === 2) { g.moveTo(0, -19); g.lineTo(15, 0); g.lineTo(0, 19); g.lineTo(-15, 0); }
  else if (c === 3) { g.moveTo(0, -18); g.lineTo(17, 13); g.lineTo(-17, 13); }
  else for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8, r = i % 2 ? 7 : i % 4 ? 14 : 23; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  g.closePath();
  g.stroke();
  g.fill();
  return s;
});

const people = (() => {
  const r = random(2027), out = [];
  for (const [row, n, y, s] of [[0, 13, 1150, 0.72], [1, 10, 1196, 0.95], [2, 8, 1256, 1.25]]) {
    for (let i = 0; i < n; i++) out.push({ x: ((i + 0.5 + (r() - 0.5) * 0.5) / n) * 760 - 20, y: y + r() * 16, s: s * (0.9 + r() * 0.2), ph: r() * 6, row, phone: r() < 0.3, arms: r() < 0.75, hat: r() });
  }
  return out;
})();

function crowd(ctx) {
  const rim = Math.min(1, flash.v);
  const tones = [150, 80, 26].map((k) => `rgb(${city.low.map((v, i) => Math.round(4 + i * 2 + v * k)).join(',')})`);
  for (const p of people) {
    const hop = jump * Math.abs(Math.sin(time * 7 + p.ph)) * 20 * p.s;
    const sway = Math.sin(time * 1.3 + p.ph) * 2;
    ctx.save();
    ctx.translate(p.x + sway, p.y - hop);
    ctx.scale(p.s, p.s);
    const tone = tones[p.row];
    ctx.fillStyle = tone;
    const up = p.arms ? clamp(jump * 1.6, 0, 1) : 0;
    ctx.lineCap = 'round';
    ctx.lineWidth = 12;
    ctx.strokeStyle = ctx.fillStyle;
    ctx.beginPath();
    if (up > 0.02) for (const s of [-1, 1]) { ctx.moveTo(s * 32, 40); ctx.lineTo(s * lerp(40, 44, up), lerp(60, -4, up)); ctx.lineTo(s * lerp(36, 36 + Math.sin(time * 9 + p.ph) * 6, up), lerp(90, -46, up)); }
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-44, 170); ctx.lineTo(-44, 62); ctx.quadraticCurveTo(-42, 30, -12, 27); ctx.lineTo(12, 27); ctx.quadraticCurveTo(42, 30, 44, 62); ctx.lineTo(44, 170);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 23, 0, 7);
    if (p.hat < 0.22) { ctx.moveTo(-15, -17); ctx.lineTo(2, -62); ctx.lineTo(17, -15); } else if (p.hat < 0.4) ctx.arc(0, -25, 11, 0, 7); else if (p.hat < 0.55) { ctx.moveTo(-26, 0); ctx.quadraticCurveTo(-32, 30, -20, 34); ctx.lineTo(20, 34); ctx.quadraticCurveTo(32, 30, 26, 0); }
    ctx.fill();
    if (rim > 0.02) {
      ctx.globalAlpha = rim * 0.75;
      ctx.strokeStyle = INK[flash.c];
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 22, -2.8, -0.35);
      ctx.moveTo(-42, 58); ctx.quadraticCurveTo(-40, 31, -14, 28);
      ctx.moveTo(42, 58); ctx.quadraticCurveTo(40, 31, 14, 28);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (p.phone && phase !== 'title') {
      ctx.fillStyle = ctx.strokeStyle = tone;
      ctx.lineWidth = 11;
      ctx.beginPath(); ctx.moveTo(30, 60); ctx.lineTo(34, -22); ctx.stroke();
      ctx.fillStyle = '#23365c';
      ctx.fillRect(23, -58, 22, 36);
      ctx.fillStyle = phase === 'show' ? INK[flash.c] : '#8fb0e8';
      ctx.globalAlpha = 0.85;
      ctx.fillRect(25, -38, 18, 2.5);
      ctx.beginPath(); ctx.arc(34, -47, phase === 'show' ? 2 + flash.v * 5 : 3, 0, 7); ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }
}

function star(ctx, x, y, r, on, color = '#ffcf5c') {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  ctx.closePath();
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = on ? color : 'rgba(253,243,223,.35)';
  if (on) { ctx.fillStyle = color; ctx.fill(); }
  ctx.stroke();
}

function lines(ctx) {
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const c of chains) {
    const live = c.list.filter((f) => !f.gone);
    for (let i = 1; i < c.list.length; i++) {
      const a = c.list[i - 1], b = c.list[i];
      if (a.gone || b.gone) continue;
      const ink = INK[b.c === WHITE ? a.c : b.c];
      const full = c.list.length >= FULL;
      ctx.globalAlpha = phase === 'show' && !title ? 0.45 : c === cur || phase !== 'count' ? 0.95 : full ? Math.max(0.07, 0.95 - (time - (c.full ?? 0)) * 1.6) : 0.5;
      ctx.strokeStyle = full || c === cur ? '#fff8ea' : ink;
      ctx.lineWidth = c === cur ? 3 + c.list.length * 0.3 : 3;
      ctx.beginPath();
      ctx.moveTo(a.px, a.py);
      ctx.lineTo(b.px, b.py);
      ctx.stroke();
    }
    if (c === cur && finger && live.length) {
      const e = live.at(-1);
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = INK[e.c];
      ctx.lineWidth = 3.5;
      ctx.setLineDash([2, 11]);
      ctx.beginPath();
      ctx.moveTo(e.px, e.py);
      ctx.lineTo(...finger);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  ctx.restore();
}

function drawFlares(ctx) {
  const want = cur?.list.at(-1);
  for (const f of flares) {
    if (f.gone || (!f.chain && clock < f.at)) continue;
    const [x, y, a] = place(f), c = colourNow(f);
    const age = f.chain ? time - f.hit : clock - f.at;
    let s = f.chain ? (f.chain === cur ? 0.78 : 0.6) + 0.5 * Math.exp(-age * 9) : Math.min(1, age * 9) * (1 + 0.25 * Math.exp(-age * 7));
    if (!f.chain) s *= 1 + 0.05 * Math.sin(time * 6 + f.ph);
    const left = f.still ? 9 : city.hang - (clock - f.at);
    const blink = !f.chain && left < 0.6 && left > -0.5 ? 0.6 + 0.4 * Math.sin(time * 34) : 1;
    const dim = want && !f.chain && !matches(cur, c) ? 0.42 : 1;
    ctx.globalAlpha = a * blink * dim * (f.chain && f.chain !== cur && phase === 'count' ? (f.chain.list.length >= FULL ? Math.max(0.12, 1 - (time - (f.chain.full ?? 0)) * 1.6) : 0.66) : 1) * (!f.chain && !f.still && phase !== 'count' ? clamp(1 - (phase === 'hush' ? t * 3 : 9), 0, 1) : 1);
    ctx.drawImage(sprites[c], x - 60 * s, y - 60 * s, 120 * s, 120 * s);
  }
  if (phase === 'count' && !finger) {
    ctx.lineWidth = 3;
    for (const e of ends()) {
      ctx.globalAlpha = 0.45 + 0.35 * Math.sin(time * 9);
      ctx.strokeStyle = INK[e.f.c];
      ctx.beginPath(); ctx.arc(e.f.px, e.f.py, 27 + Math.sin(time * 9) * 3, 0, 7); ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

function lantern(ctx, l) {
  const s = l.shake && time - l.shake < 0.5 ? Math.sin(time * 60) * 6 : 0;
  ctx.save();
  ctx.translate(l.x + s, l.y);
  ctx.rotate(Math.sin(time + l.ph) * 0.08);
  const g = ctx.createRadialGradient(0, 14, 2, 0, 0, 88);
  g.addColorStop(0, 'rgba(255,170,70,.55)');
  g.addColorStop(1, 'rgba(255,120,30,0)');
  ctx.fillStyle = g;
  ctx.fillRect(-90, -90, 180, 180);
  const b = ctx.createLinearGradient(0, -40, 0, 36);
  b.addColorStop(0, '#b2431d');
  b.addColorStop(1, '#ffd27a');
  ctx.fillStyle = b;
  ctx.beginPath();
  ctx.moveTo(-22, 34);
  ctx.quadraticCurveTo(-38, -10, -26, -32);
  ctx.quadraticCurveTo(0, -48, 26, -32);
  ctx.quadraticCurveTo(38, -10, 22, 34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,16,6,.55)';
  ctx.lineWidth = 2;
  for (const x of [-12, 0, 12]) { ctx.beginPath(); ctx.moveTo(x * 1.2, -37); ctx.quadraticCurveTo(x * 1.9, -8, x, 34); ctx.stroke(); }
  ctx.restore();
}

const paperLantern = (() => {
  const s = document.createElement('canvas');
  s.width = s.height = 184;
  const g = s.getContext('2d');
  g.scale(2, 2);
  g.translate(46, 50);
  const b = g.createLinearGradient(0, -40, 0, 36);
  b.addColorStop(0, '#c2521f');
  b.addColorStop(0.6, '#ffab4d');
  b.addColorStop(1, '#fff0c4');
  g.fillStyle = b;
  g.beginPath();
  g.moveTo(-20, 34); g.quadraticCurveTo(-36, -10, -25, -32); g.quadraticCurveTo(0, -46, 25, -32); g.quadraticCurveTo(36, -10, 20, 34);
  g.closePath();
  g.fill();
  return s;
})();

function drawBall(ctx) {
  ctx.strokeStyle = 'rgba(200,210,240,.4)';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(ball.x, 160); ctx.lineTo(ball.x, 775); ctx.stroke();
  const hot = (clock > 8.55 && !doubled) || phase === 'show';
  const r = hot ? 42 + Math.sin(time * 26) * 4 : 34;
  const g = ctx.createRadialGradient(ball.x, ball.y, 4, ball.x, ball.y, r * 2.4);
  g.addColorStop(0, hot ? 'rgba(255,240,200,.85)' : 'rgba(170,190,255,.45)');
  g.addColorStop(1, 'rgba(170,190,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(ball.x - 110, ball.y - 110, 220, 220);
  ctx.save();
  ctx.beginPath(); ctx.arc(ball.x, ball.y, r, 0, 7); ctx.clip();
  ctx.globalAlpha = doubled && phase === 'count' ? 0.35 : 1;
  const cell = r / 2.5;
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) {
    const k = 0.5 + 0.5 * Math.sin(i * 12.9 + j * 78.2 + Math.floor(time * 8 + i * 3 + j) * 2.4);
    ctx.fillStyle = `hsl(${220 + k * 130},${hot ? 90 : 55}%,${45 + k * 45}%)`;
    ctx.beginPath();
    const x = ball.x + (i + (j & 1) * 0.5) * cell, y = ball.y + j * cell * 0.9;
    ctx.moveTo(x - cell * 0.5, y + cell * 0.42); ctx.lineTo(x, y - cell * 0.45); ctx.lineTo(x + cell * 0.5, y + cell * 0.42);
    ctx.fill();
  }
  ctx.restore();
}

function pips(ctx) {
  const n = cur ? cur.list.length : 0;
  for (let i = 0; i < FULL; i++) {
    const x = 360 + (i - 4.5) * 36, on = i < n;
    ctx.beginPath();
    ctx.arc(x, 118, on ? 10 : 6, 0, 7);
    ctx.fillStyle = on ? INK[cur.list[i].c] : 'rgba(253,243,223,.28)';
    ctx.fill();
  }
}

const button = (ctx, s, x, y, size, f, { color = PAPER, w } = {}) => {
  const width = layout(s).width * size;
  text(ctx, s, x, y - size / 2, size, { color, weight: 0.11 });
  buttons.push({ x, y, w: Math.max(150, w ?? width + 70), h: 92, f });
};

function speaker(ctx) {
  const x = 664, y = 62;
  ctx.save();
  ctx.globalAlpha = 0.75;
  ctx.strokeStyle = ctx.fillStyle = PAPER;
  ctx.lineWidth = 3.5;
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(x - 16, y - 6); ctx.lineTo(x - 8, y - 6); ctx.lineTo(x + 2, y - 15); ctx.lineTo(x + 2, y + 15); ctx.lineTo(x - 8, y + 6); ctx.lineTo(x - 16, y + 6); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  if (audio.muted) { ctx.moveTo(x + 10, y - 7); ctx.lineTo(x + 24, y + 7); ctx.moveTo(x + 24, y - 7); ctx.lineTo(x + 10, y + 7); }
  else { ctx.arc(x + 2, y, 13, -0.8, 0.8); ctx.moveTo(x + 2 + 21 * Math.cos(0.8), y - 21 * Math.sin(0.8)); ctx.arc(x + 2, y, 21, -0.8, 0.8); }
  ctx.stroke();
  ctx.restore();
  buttons.push({ x, y, w: 96, h: 96, f: () => audio.mute(!audio.muted) });
}

const comma = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',');

let last = 0;
function draw(ctx, paused) {
  const now = performance.now(), dt = clamp((now - last) / 1000, 0.001, 0.05);
  last = now;
  // phones that cannot keep up get a smaller sky
  slow = clamp(slow + (dt > 0.024 && !paused ? 1 : -0.5), 0, 60);
  if (slow >= 60 && quality > 0.8) { quality *= 0.7; slow = 0; R.cap = 7000; fitSky(); }
  cam = { z: Math.max(zoom + punch, shake > 0.3 ? 1.012 : 1), x: shake > 0.3 ? (Math.random() - 0.5) * shake : 0, y: shake > 0.3 ? (Math.random() - 0.5) * shake : 0 };
  if (!paused) glow();
  const fl = SKY_ONLY.has(phase) ? 0 : Math.min(1.3, flash.v);
  R?.render(paused ? 0.0001 : dt, time, hush, LIGHT[flash.c].map((q) => q * fl), cam);
  ctx.clearRect(0, 0, W, H);
  buttons = [];
  ctx.save();
  ctx.translate(360 + cam.x, 640 + cam.y);
  ctx.scale(cam.z, cam.z);
  ctx.translate(-360, -640);
  if (ball && ['arrive', 'count', 'hush', 'show', 'result'].includes(phase)) drawBall(ctx);
  if (phase === 'count') lanterns.forEach((l) => lantern(ctx, l));
  if (phase === 'title' || phase === 'count' || phase === 'hush' || (phase === 'show' && !show.last)) { lines(ctx); drawFlares(ctx); }
  if (phase === 'show') rings(ctx);
  for (const w of wishes) { ctx.save(); ctx.translate(w.x, w.y); ctx.scale(w.s, w.s); ctx.rotate(Math.sin(time + w.ph) * 0.1); ctx.globalAlpha = clamp((1050 - w.y) / 60, 0, 1); ctx.drawImage(paperLantern, -46, -50, 92, 92); ctx.restore(); }
  if (!SKY_ONLY.has(phase)) crowd(ctx);
  for (const q of confetti) { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.ph + time * 2); ctx.scale(1, Math.sin(time * 9 + q.ph * 3)); ctx.fillStyle = INK[q.c]; ctx.fillRect(-q.w / 2, -q.w / 3, q.w, q.w * 0.66); ctx.restore(); }
  ctx.restore();
  if (glare > 0) { ctx.globalAlpha = glare ** 2 * 0.85; ctx.fillStyle = '#ffe9bd'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (veil > 0) { ctx.globalAlpha = veil; ctx.fillStyle = '#04060d'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  for (const p of pops) {
    const a = time - p.at, l = p.life ?? 0.95;
    text(ctx, p.s, p.x, p.y - a * 34, p.size * (1 + 0.35 * Math.exp(-a * 12)), { color: INK[p.c], alpha: clamp((l - a) * 4, 0, 1), glow: 1, weight: 0.1 });
  }
  screens[phase]?.(ctx);
  speaker(ctx);
  if (paused) {
    ctx.fillStyle = 'rgba(4,6,13,.72)';
    ctx.fillRect(0, 0, W, H);
    text(ctx, 'TAP TO GO ON', 360, 610, 44, { color: PAPER, weight: 0.1 });
  }
}

const screens = {
  title(ctx) {
    const a = clamp(t * 1.5, 0, 1);
    text(ctx, 'TEN', 360, 178, 150, { color: '#ffd873', alpha: a, glow: 1, weight: 0.07 });
    text(ctx, 'MIDNIGHTS', 360, 364, 74, { color: PAPER, alpha: a, glow: 0.7, weight: 0.075 });
    text(ctx, 'LINK TEN FIREWORKS', 360, 770, 32, { color: PAPER, alpha: a, weight: 0.1 });
    text(ctx, 'IN ONE STROKE', 360, 822, 32, { color: PAPER, alpha: a, weight: 0.1 });
    if (!cur && !chains.length) {
      // a fingertip showing the stroke
      const k = ((t * 0.42) % 1.25) / 0.9;
      if (k < 1) {
        const x = 70 + k * 580, i = (x - 96) / 58.5, y = 640 + Math.sin(i * 0.85) * 62;
        ctx.globalAlpha = a * Math.min(1, (1 - k) * 6, k * 6) * 0.9;
        ctx.strokeStyle = PAPER;
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(x, y, 34, 0, 7); ctx.stroke();
        ctx.fillStyle = 'rgba(253,243,223,.25)';
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    if (save.reached > 0) button(ctx, 'CITIES', 92, 62, 24, () => toMap());
  },
  fly(ctx) {
    const a = clamp(t * 5, 0, 1) * clamp((FLIGHT - 0.25 - t) * 6, 0, 1);
    air(ctx, 560, 270, a);
    text(ctx, `MIDNIGHT ${index + 1} OF 10`, 360, 150, 34, { color: PAPER, alpha: a, weight: 0.095 });
    if (waiting) text(ctx, 'TAP FOR SOUND', 360, 1010, 46, { color: '#ffd873', alpha: 0.75 + 0.25 * Math.sin(time * 5), glow: 1, weight: 0.1 });
  },
  arrive(ctx) {
    const a = clamp(t * 3, 0, 1) * clamp((3 - t) * 4, 0, 1);
    const fit = Math.min(92, 600 / layout(city.name).width);
    text(ctx, city.name, 360, 236, fit, { color: '#ffd873', alpha: a, glow: 1, weight: 0.075 });
    text(ctx, `${city.zone}   MIDNIGHT ${index + 1} OF 10`, 360, 236 + fit + 40, 25, { color: PAPER, alpha: a * 0.85, weight: 0.1 });
    const b = clamp((t - 0.35) * 3, 0, 1) * a;
    const size = Math.min(40, 620 / Math.max(...city.rule.map((s) => layout(s).width)));
    city.rule.forEach((s, i) => text(ctx, s, 360, 458 + i * 62, size, { color: PAPER, alpha: b, weight: 0.1 }));
    for (let i = 0; i < CITIES.length; i++) {
      const x = 360 + (i - 4.5) * 44;
      ctx.globalAlpha = a;
      ctx.beginPath(); ctx.arc(x, 160, i === index ? 10 : 5, 0, 7);
      ctx.fillStyle = i === index ? '#ffd873' : i < index ? PAPER : 'rgba(253,243,223,.3)';
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  },
  count(ctx) {
    pips(ctx);
    text(ctx, city.name, 40, 50, 24, { align: 'left', color: PAPER, alpha: 0.8, weight: 0.1 });
    text(ctx, comma(tally()), 590, 50, 24, { align: 'right', color: PAPER, alpha: 0.8, weight: 0.1 });
    if (cur && cur.list.length > 1) { const e = cur.list.at(-1); text(ctx, cur.list.length, clamp(e.px, 60, 660), e.py - 88, 38, { color: INK[e.c], weight: 0.11, glow: 1 }); }
  },
  show(ctx) {
    if (show?.last && show.city != null && !show.closed) {
      const c = CITIES[show.city], lit = show.seq[Math.max(0, show.next - 1)]?.lit;
      const fit = Math.min(64, 560 / layout(c.name).width);
      text(ctx, c.name, 360, 1024, fit, { color: lit ? '#ffd873' : PAPER, alpha: lit ? 1 : 0.4, glow: lit ? 1 : 0, weight: 0.085 });
    }
    if (title || !show?.beats.length) return;
    text(ctx, comma(shownScore), 360, 50, 46, { color: PAPER, weight: 0.095 });
    if (show.closed) return;
    const next = show.beats.findIndex((b) => !b.state), wait = show.beats[0].at - t;
    show.beats.forEach((b, i) => {
      ctx.beginPath();
      ctx.arc(360 + (i - 4.5) * 36, 126, b.state === 'hit' ? 10 + 7 * Math.exp(-(time - b.hit) * 8) : i === next ? 8 : 6, 0, 7);
      if (b.state === 'miss') { ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(253,243,223,.4)'; ctx.stroke(); return; }
      ctx.fillStyle = b.state ? INK[b.c] : i === next ? PAPER : 'rgba(253,243,223,.35)';
      ctx.fill();
    });
    if (wait > 0) {
      const beat = (t / show.pace - 1) / 2, kick = Math.exp(-(beat - Math.floor(beat)) * 5);
      text(ctx, 'TAP ON THE BEAT', 360, 166 - kick * 3, 42 + kick * 5, { color: '#ffd873', alpha: clamp(t * 4, 0, 1) * clamp(wait * 4, 0, 1), glow: 1, weight: 0.1 });
    }
  },
  result(ctx) {
    const e = run[index], a = clamp(t * 3, 0, 1);
    const shade = ctx.createLinearGradient(0, 0, 0, H);
    shade.addColorStop(0, 'rgba(4,6,13,.5)'); shade.addColorStop(0.6, 'rgba(4,6,13,.5)'); shade.addColorStop(0.78, 'rgba(4,6,13,.06)'); shade.addColorStop(1, 'rgba(4,6,13,.55)');
    ctx.globalAlpha = a;
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
    text(ctx, city.name, 360, 230, 40, { color: PAPER, alpha: a, weight: 0.095 });
    text(ctx, comma(e.score * (1 - (1 - clamp(t / 0.7, 0, 1)) ** 3)), 360, 316, 110, { color: '#ffd873', alpha: a, glow: 1, weight: 0.075 });
    for (let i = 0; i < 3; i++) { const k = clamp((t - 0.35 - i * 0.28) * 5, 0, 1); star(ctx, 360 + (i - 1) * 104, 520, 40 * (e.stars > i ? 0.4 + 0.6 * k + 0.3 * Math.sin(k * 3.14) : 1), e.stars > i && k > 0); }
    const rows = [...chains].sort((p, q) => q.list.length - p.list.length).slice(0, 6).map((c) => c.list.map((f) => f.c));
    if (e.beats) rows.push(e.beats);
    rows.forEach((row, r) => row.forEach((c, i) => {
      ctx.globalAlpha = a;
      ctx.beginPath(); ctx.arc(360 + (i - (row.length - 1) / 2) * 32, 634 + r * 36, 9, 0, 7);
      // the beats come last, as rings around what you hit
      if (row === e.beats) { ctx.lineWidth = 3; ctx.strokeStyle = c < 0 ? 'rgba(253,243,223,.25)' : INK[c]; ctx.stroke(); ctx.arc(360 + (i - (row.length - 1) / 2) * 32, 634 + r * 36, 4, 0, 7); }
      ctx.fillStyle = c < 0 ? 'transparent' : INK[c];
      if (row !== e.beats) ctx.fill();
      ctx.globalAlpha = 1;
    }));
    const s = e.tens ? `${e.tens} PERFECT TEN${e.tens > 1 ? 'S' : ''}` : `${e.lit} FIREWORK${e.lit === 1 ? '' : 'S'}`;
    text(ctx, e.hits ? `${s}   ${e.hits} BEAT${e.hits === 1 ? '' : 'S'}` : s, 360, 648 + rows.length * 36, 27, { color: PAPER, alpha: a, weight: 0.1 });
    if (t > 0.5) {
      button(ctx, 'AGAIN', 170, 1130, 34, () => arrive(index));
      if (replaying) button(ctx, 'CITIES', 520, 1130, 34, () => toMap(), { color: '#ffd873' });
      else button(ctx, `${CITIES[index + 1].name}`, 500, 1130, Math.min(44, 330 / layout(CITIES[index + 1].name).width), () => arrive(index + 1), { color: '#ffd873', w: 380 });
    }
  },
  map(ctx) {
    air(ctx, 300, 205);
    const done = run.filter(Boolean).length === CITIES.length;
    const total = CITIES.reduce((s, _, i) => s + (save.best[i]?.score ?? 0), 0);
    if (done) text(ctx, 'HAPPY NEW YEAR, WORLD', 360, 46, 30, { color: '#ffd873', glow: 1, weight: 0.095 });
    text(ctx, total ? comma(total) : 'FOLLOW THE NEW YEAR', 360, total ? 262 : 282, total ? 74 : 30, { color: '#fff8ea', glow: total ? 0.8 : 1, weight: 0.095 });
    const open = Math.max(save.reached, 0);
    CITIES.forEach((c, i) => {
      const y = 584 + i * 55, on = i <= open, e = save.best[i];
      text(ctx, c.name, 74, y - 12, 24, { align: 'left', color: on ? PAPER : 'rgba(253,243,223,.3)', weight: 0.1 });
      if (e) { for (let k = 0; k < 3; k++) star(ctx, 420 + k * 32, y, 12, e.stars > k); text(ctx, comma(e.score), 646, y - 10, 21, { align: 'right', color: PAPER, weight: 0.1 }); }
      if (on) buttons.push({ x: 360, y, w: 620, h: 54, f: () => { replaying = true; arrive(i); } });
    });
    button(ctx, done || replaying ? 'PLAY ALL TEN' : 'START', 360, 1190, 42, () => { replaying = false; run = CITIES.map(() => null); arrive(0); }, { color: '#ffd873', w: 420 });
  },
};

let quality = 1.5, slow = 0;
function fitSky() {
  const css = Math.min(innerWidth / W, innerHeight / H);
  skyCanvas.style.width = `${W * css}px`;
  skyCanvas.style.height = `${H * css}px`;
  const scale = clamp(css * Math.min(devicePixelRatio || 1, 3), 0.5, quality);
  skyCanvas.width = Math.round(W * scale);
  skyCanvas.height = Math.round(H * scale);
}

if (!R) document.getElementById('sorry').hidden = false;
else {
  addEventListener('resize', fitSky);
  fitSky();
  toTitle();
  start(game, { canvas: hud });
  if (location.hash === '#test') window.test = { R, LANDMARKS, burst, lookAt, text, toMap, tap, get s() { return { show, phase, t, clock, index, flares, chains, cur, run, lanterns, ball, doubled, title, sparks: R.count }; }, place, arrive, tally, colourNow, startCount, CITIES, go, plan, save, setIndex: (i) => { index = i; } };
}
