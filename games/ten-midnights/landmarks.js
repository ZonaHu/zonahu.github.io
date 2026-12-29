// What each city is famous for doing at midnight. Shapes follow the drawings in cities.js (h = height above the water).
import { WATER } from './cities.js';

const y = (h) => WATER - h;
const some = (x) => Math.floor(x + Math.random());
const rnd = (a, b) => a + Math.random() * (b - a);
const GOLD = [1.35, 0.8, 0.26];
const PALE = [1.2, 1.1, 0.9];

// a comet with a glittering tail, drawn in front of the buildings
const comet = (R, x, py, angle, v, life, c, { size = 6, tail = 22, grav = 330, drag = 0.9, m = 0.75, split = 0 } = {}) =>
  R.spark(x, py, Math.cos(angle) * v, -Math.sin(angle) * v, life, size, c[0] * m, c[1] * m, c[2] * m, drag, grav, 0, 1, tail, split);
const UP = Math.PI / 2;
const fan = (R, x, py, n, spread, v, life, c, o) => { for (let i = 0; i < n; i++) comet(R, x, py, UP + (n > 1 ? (i / (n - 1) - 0.5) * spread : 0), v * rnd(0.92, 1.08), life, c, o); };
// a fountain of fine sparks
const fountain = (R, dt, x, py, power, tall, c) => {
  for (let i = some(dt * 190 * power); i > 0; i--) R.spark(x + rnd(-3, 3), py, rnd(-1, 1) * tall * 0.24, -tall * rnd(0.75, 1.1), rnd(0.6, 1.05), 4, c[0] * 0.55, c[1] * 0.55, c[2] * 0.55, 1.1, 460, 0.25, 1);
};
const twinkle = (R, x, h, s = 5) => R.spark(x, y(h), 0, 0, rnd(0.08, 0.26), s, 9, 8.6, 7.6, 0, 0, 0, 1);
const searchlight = (R, x, py, angle, c, k, width = 46) => {
  const ex = x + Math.cos(angle) * 1500, ey = py - Math.sin(angle) * 1500;
  R.beam(x, py, ex, ey, width, c[0] * k, c[1] * k, c[2] * k, 0);
  R.beam(x, py, ex, ey, width * 0.35, c[0] * k * 1.6, c[1] * k * 1.6, c[2] * k * 1.6, 0);
};

const arch = (x) => 28 + 165 * Math.sqrt(Math.max(0, 1 - ((x - 200) / 210) ** 2));
const tokyoTower = (h) => 5 + 58 * Math.pow(Math.max(0, 1 - h / 330), 2.4);
const eiffel = (h) => 7 + 92 * Math.pow(Math.max(0, 1 - h / 350), 2.9);

// p: how far the show has built up, 0 to 1. hit: true on the frame a note is played. c: the colour of that firework.
export const LANDMARKS = {
  KIRITIMATI(R, dt, t, p, hit) {
    for (const [i, x] of [150, 205, 540, 585].entries()) fountain(R, dt, x, y(40), 0.25 + p, 250 + p * 330, i % 2 ? GOLD : [1.4, 0.55, 0.2]);
    if (hit) for (const x of [40, 680]) fan(R, x, y(16), 3, 0.7, 640 + p * 200, 1, GOLD);
  },
  SYDNEY(R, dt, t, p, hit, c) {
    // the bridge pours gold into the harbour, and the arch fires fans over it
    for (let i = some(dt * 1500 * p); i > 0; i--) R.spark(rnd(4, 396), y(60), rnd(-6, 6), rnd(10, 60), rnd(0.45, 0.85), 3.6, 0.75, 0.52, 0.24, 0.4, 150, 0.22, 1);
    if (hit) for (let i = 0; i < 4 + p * 7; i++) { const x = rnd(20, 380), a = UP - (x - 200) / 230; comet(R, x, y(arch(x)), a, rnd(420, 560) + p * 160, rnd(0.8, 1.1), c); }
  },
  TOKYO(R, dt, t, p, hit, c) {
    for (let i = some(dt * 170 * p); i > 0; i--) { const h = Math.random() ** 1.3 * 330; twinkle(R, 200 + rnd(-1, 1) * tokyoTower(h), h); }
    if (hit) for (const [h, w] of [[128, 20], [230, 9]]) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) comet(R, 200 + s * w, y(h), UP - s * (0.45 + i * 0.3), 330 + p * 260, 0.95, i === 1 ? PALE : c);
  },
  BANGKOK(R, dt, t, p, hit) {
    fountain(R, dt, 360, y(272), 0.4 + p, 300 + p * 330, GOLD);
    for (const x of [238, 482]) fountain(R, dt, x, y(138), 0.2 + p * 0.8, 190 + p * 190, GOLD);
    if (hit) fan(R, 360, y(272), 5, 1.5, 420 + p * 260, 1, GOLD);
  },
  DUBAI(R, dt, t, p, hit, c) {
    // the tower fires from its steps, higher and higher, with lasers from the top
    if (hit) for (let i = 0; i < 2 + p * 11; i++) { const h = 60 + i * 27, w = 78 * (1 - i / 13) ** 1.15 + 5; for (const s of [-1, 1]) comet(R, 430 + (s * w) / 2, y(h), UP - s * rnd(0.55, 1.15), 330 + p * 330, rnd(0.6, 0.95), i % 3 ? GOLD : c, { tail: 14 }); }
    fountain(R, dt, 430, y(446), p, 420, PALE);
    for (let i = 0; i < 6; i++) searchlight(R, 430, y(446), UP + Math.sin(t * 0.9 + i * 1.05) * 1.25, i % 2 ? [0.3, 1.3, 0.9] : [0.5, 0.6, 1.7], 0.02 * p, 7);
  },
  PARIS(R, dt, t, p, hit, c) {
    for (let i = some(dt * 420 * p); i > 0; i--) { const h = Math.random() ** 1.5 * 350; twinkle(R, 250 + (Math.random() < 0.5 ? -1 : 1) * eiffel(h) * rnd(0.6, 1), h); }
    for (const s of [0, Math.PI]) searchlight(R, 250, y(374), UP + Math.sin(t * 0.8 + s) * 1.2, [0.8, 0.9, 1.3], 0.0045 * (0.4 + p));
    if (hit) { const n = 3 + Math.round(p * 6); for (let i = 0; i < n; i++) for (const s of [-1, 1]) comet(R, 250 + s * eiffel(60 + i * 32), y(60 + i * 32), UP - s * (1.25 - i * 0.1), 330 + p * 320, 0.9, i % 2 ? c : PALE, { tail: 16 }); }
  },
  LONDON(R, dt, t, p, hit, c) {
    // the great wheel spins fire
    for (let i = some(dt * 620 * p); i > 0; i--) { const a = Math.random() * 6.283; R.spark(566 + Math.cos(a) * 120, y(142) + Math.sin(a) * 120, -Math.sin(a) * 200 + Math.cos(a) * 60, Math.cos(a) * 200 + Math.sin(a) * 60, rnd(0.25, 0.6), 4, 0.55, 0.65, 1, 1.5, 60, 0.2, 1); }
    if (hit) { const turn = t * 1.4; for (let i = 0; i < 16; i++) { const a = turn + (i / 16) * 6.283; comet(R, 566 + Math.cos(a) * 122, y(142) - Math.sin(a) * 122, a, 260 + p * 330, 0.75, i % 2 ? c : PALE, { tail: 10, grav: 120 }); } }
  },
  RIO(R, dt, t, p, hit, c) {
    // barges off Copacabana
    if (hit) { const k = Math.floor(rnd(0, 6)), n = 5 + Math.round(p * 4); for (const j of p > 0.45 ? [k, 5 - k] : [k]) fan(R, 60 + j * 120, y(-14), n, 0.95, 820 + p * 260, 1.05, [[0.3, 1.4, 0.5], [1.45, 0.9, 0.22], c][(k + j) % 3], { tail: 12, grav: 560, m: 0.9 }); }
    for (let j = 0; j < 6; j++) fountain(R, dt, 60 + j * 120, y(-14), 0.3 * p, 200 + p * 130, GOLD);
    R.beam(172, y(334), 172, y(334), 90, 0.1 * p, 0.09 * p, 0.07 * p, 0);
  },
  'NEW YORK'(R, dt, t, p, hit, c) {
    if (hit) for (const [x, h, s] of [[626, 372, 0.9], [263, 336, 0.9], [130, 340, 0.8]]) fan(R, x, y(h), 3 + Math.round(p * 4), 1.7, 330 * s + p * 260, 0.95, c, { tail: 16 });
    for (let i = some(dt * 60 * p); i > 0; i--) twinkle(R, 360 + rnd(-22, 22), 325 + rnd(-22, 22), 6);
  },
  'PAGO PAGO'(R, dt, t, p, hit, c) {
    for (const [i, x] of [180, 290, 420, 540].entries()) fountain(R, dt, x, y(8), 0.3 + p, 230 + p * 360, i % 2 ? GOLD : PALE);
    if (hit) for (const x of [110, 610]) fan(R, x, y(10), 5, 1, 660 + p * 260, 1.05, c);
  },
};
