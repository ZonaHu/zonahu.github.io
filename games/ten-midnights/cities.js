// Ten midnights in the order they really happen, each with a drawn skyline and one new rule.
export const WATER = 985;
const W = 720;

export function random(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// CORAL, GOLD, BLUE, GREEN, WHITE index the flare colours in game.js
const [C, O, B, V, X] = [0, 1, 2, 3, 4];

// volleys[k] opens on second k. Each volley is [colour, how many] or [colour, how many, half a beat late].
export const CITIES = [
  {
    name: 'KIRITIMATI', at: [-157.4, 1.9], zone: 'UTC+14', rule: ['LIFT YOUR FINGER', 'TO CHANGE COLOUR'], seed: 11, hang: 3.1, shell: 'palm',
    volleys: [[[O, 5]], [[C, 4]], [[O, 5]], [[C, 4]], [[O, 5]], [[C, 4]], [[O, 5]], [[C, 4]], [[C, 4]], [[O, 3]]],
    top: [0.004, 0.02, 0.06], mid: [0.01, 0.075, 0.13], low: [0.08, 0.22, 0.24], sea: [0.01, 0.05, 0.07], draw: kiritimati,
  },
  {
    name: 'SYDNEY', at: [151.2, -33.9], zone: 'UTC+11', rule: ['PICK A LINE UP AGAIN', 'BY EITHER END'], seed: 24, hang: 2.8, shell: 'peony',
    volleys: [[[B, 5]], [[O, 5]], [[B, 5]], [[C, 5]], [[O, 5]], [[B, 5]], [[C, 5]], [[O, 5]], [[C, 4]], [[B, 4]]],
    top: [0.006, 0.012, 0.055], mid: [0.018, 0.04, 0.15], low: [0.13, 0.13, 0.27], sea: [0.012, 0.03, 0.075], draw: sydney,
  },
  {
    name: 'TOKYO', at: [139.7, 35.7], zone: 'UTC+9', rule: ['WHITE JOINS', 'ANY COLOUR'], seed: 37, hang: 2.8, shell: 'kiku',
    volleys: [[[C, 4], [X, 1, 1]], [[B, 4]], [[C, 4], [X, 1, 1]], [[B, 5]], [[X, 2], [C, 3, 1]], [[B, 4]], [[C, 5], [X, 1, 1]], [[B, 4]], [[X, 2], [C, 3, 1]], [[B, 4]]],
    top: [0.018, 0.006, 0.045], mid: [0.07, 0.02, 0.1], low: [0.27, 0.075, 0.13], sea: [0.035, 0.012, 0.05], draw: tokyo,
  },
  {
    name: 'BANGKOK', at: [100.5, 13.8], zone: 'UTC+7', rule: ["LANTERNS CUT", 'YOUR LINE'], seed: 41, hang: 2.9, shell: 'willow', lanterns: 6,
    volleys: [[[O, 5]], [[V, 4]], [[O, 5]], [[V, 5]], [[O, 4]], [[V, 5]], [[O, 5]], [[V, 5]], [[O, 5]], [[V, 4]]],
    top: [0.014, 0.012, 0.035], mid: [0.06, 0.04, 0.075], low: [0.25, 0.14, 0.08], sea: [0.04, 0.028, 0.03], draw: bangkok,
  },
  {
    name: 'DUBAI', at: [55.3, 25.2], zone: 'UTC+4', rule: ['MIND THE', 'DESERT WIND'], seed: 58, hang: 2.7, shell: 'strobe', wind: 95,
    volleys: [[[C, 5]], [[O, 5]], [[C, 5]], [[O, 5]], [[B, 5]], [[C, 5]], [[O, 5]], [[B, 5]], [[C, 4], [O, 3, 1]], [[B, 5]]],
    top: [0.02, 0.012, 0.03], mid: [0.09, 0.042, 0.06], low: [0.34, 0.17, 0.09], sea: [0.05, 0.03, 0.035], draw: dubai,
  },
  {
    name: 'PARIS', at: [2.35, 48.9], zone: 'UTC+1', rule: ['THEY CHANGE COLOUR', 'EVERY SECOND'], seed: 63, hang: 3.3, shell: 'heart', blink: true,
    volleys: [[[O, 5]], [[B, 4]], [[O, 5]], [[B, 5]], [[O, 4]], [[B, 5]], [[O, 5]], [[B, 4]], [[O, 5]], [[B, 4]]],
    top: [0.01, 0.012, 0.04], mid: [0.045, 0.045, 0.11], low: [0.22, 0.15, 0.17], sea: [0.025, 0.028, 0.055], draw: paris,
  },
  {
    name: 'LONDON', at: [-0.1, 51.5], zone: 'UTC+0', rule: ['RAIN PUTS THEM', 'OUT SOONER'], seed: 79, hang: 1.75, shell: 'crackle', rain: 1, stars: 0.15,
    volleys: [[[C, 5]], [[B, 5]], [[C, 5]], [[C, 4], [B, 3, 1]], [[B, 5]], [[C, 5]], [[B, 5]], [[B, 4], [C, 3, 1]], [[C, 5]], [[C, 5]]],
    top: [0.014, 0.02, 0.032], mid: [0.04, 0.055, 0.075], low: [0.13, 0.15, 0.17], sea: [0.022, 0.03, 0.04], draw: london,
  },
  {
    name: 'RIO', at: [-43.2, -22.9], zone: 'UTC-3', rule: ['SAMBA! TWICE', 'THE FIREWORKS'], seed: 82, hang: 2.5, shell: 'crossette',
    volleys: Array.from({ length: 10 }, (_, k) => [[[V, O, C][k % 3], 5], [[O, C, V][k % 3], 4, 1]]),
    top: [0.012, 0.012, 0.05], mid: [0.05, 0.03, 0.13], low: [0.26, 0.09, 0.2], sea: [0.02, 0.03, 0.06], draw: rio,
  },
  {
    name: 'NEW YORK', at: [-74, 40.7], zone: 'UTC-5', rule: ['CATCH THE BALL ON ONE', 'TO DOUBLE IT ALL'], seed: 95, hang: 2.6, shell: 'peony', ball: true,
    volleys: [[[B, 5]], [[C, 5]], [[B, 5], [X, 1, 1]], [[C, 5]], [[O, 5]], [[B, 5], [X, 1, 1]], [[C, 5]], [[O, 5]], [[B, 5]], [[O, 4]]],
    top: [0.008, 0.012, 0.045], mid: [0.03, 0.04, 0.12], low: [0.17, 0.13, 0.19], sea: [0.02, 0.028, 0.055], draw: newYork,
  },
  {
    name: 'PAGO PAGO', at: [-170.7, -14.3], zone: 'UTC-11', rule: ['THE LAST MIDNIGHT.', 'MISS NONE.'], seed: 104, hang: 4, shell: 'peony', last: true,
    volleys: Array.from({ length: 10 }, () => [[X, 1]]),
    top: [0.006, 0.018, 0.05], mid: [0.02, 0.06, 0.12], low: [0.12, 0.17, 0.22], sea: [0.012, 0.04, 0.06], draw: pagoPago,
  },
];

const SCALE = 1.5;
export function skyline(city) {
  const canvas = document.createElement('canvas');
  canvas.width = W * SCALE;
  canvas.height = WATER * SCALE;
  const c = canvas.getContext('2d');
  c.scale(SCALE, SCALE);
  c.lineCap = c.lineJoin = 'round';
  city.draw(brush(c, city));
  return canvas;
}

function brush(c, city) {
  const r = random(city.seed * 97);
  const css = (k, m = 1) => `rgb(${k.map((v) => Math.round(255 * Math.min(1, Math.pow(v, 0.8) * m))).join(',')})`;
  const far = css(city.low, 0.62);
  const midTone = css(city.low, 0.36);
  const near = css(city.low, 0.12);
  const y = (h) => WATER - h;
  const p = {
    c, r, far, midTone, near, y,
    poly(fill, pts) {
      c.fillStyle = fill;
      c.beginPath();
      pts.forEach(([x, h], i) => c[i ? 'lineTo' : 'moveTo'](x, y(h)));
      c.closePath();
      c.fill();
    },
    box(fill, x, w, h, from = 0) { c.fillStyle = fill; c.fillRect(x, y(h), w, h - from); },
    line(color, width, pts) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.beginPath();
      pts.forEach(([x, h], i) => c[i ? 'lineTo' : 'moveTo'](x, y(h)));
      c.stroke();
    },
    light(x, h, size, color, a = 1) {
      const g = c.createRadialGradient(x, y(h), 0, x, y(h), size * 4);
      g.addColorStop(0, color);
      g.addColorStop(1, 'transparent');
      c.globalAlpha = a * 0.35;
      c.fillStyle = g;
      c.globalCompositeOperation = 'source-atop';
      c.fillRect(x - size * 4, y(h) - size * 4, size * 8, size * 8);
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = a;
      c.fillStyle = color;
      c.beginPath();
      c.arc(x, y(h), size, 0, 7);
      c.fill();
      c.globalAlpha = 1;
    },
    windows(x, w, h, { from = 8, gap = 9, chance = 0.35, warm = '#ffcf87', cool = '#a9d2ff', size = 3 } = {}) {
      for (let wx = x + 5; wx < x + w - 5; wx += gap) {
        for (let wy = from; wy < h - 6; wy += gap + 2) {
          if (r() > chance) continue;
          c.globalAlpha = 0.4 + r() * 0.6;
          c.fillStyle = r() < 0.75 ? warm : cool;
          c.fillRect(wx, y(wy) - size, size, size * 1.3);
        }
      }
      c.globalAlpha = 1;
    },
    blocks(fill, x0, x1, lo, hi, opts = {}) {
      for (let x = x0; x < x1;) {
        const w = 26 + r() * 42, h = lo + r() * (hi - lo);
        p.box(fill, x, w + 1, h);
        if (r() < 0.35) p.box(fill, x + w * 0.3, w * 0.4, h + 10 + r() * 14);
        if (r() < 0.2) p.line(fill, 2, [[x + w / 2, h], [x + w / 2, h + 30 + r() * 20]]);
        if (opts.chance !== 0) p.windows(x, w, h, opts);
        x += w + (opts.space ?? 0) * r();
      }
    },
    palm(x, h, lean = 0, fill = near) {
      c.strokeStyle = fill;
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(x, y(-4));
      c.quadraticCurveTo(x + lean * 0.2, y(h * 0.6), x + lean, y(h));
      c.stroke();
      // fronds: a drooping spine with leaflets hanging off it
      const tx = x + lean, ty = y(h);
      for (let i = 0; i < 11; i++) {
        const a = -3.25 + (i / 10) * 3.4 + (r() - 0.5) * 0.18, len = (44 + r() * 16) * (0.75 + h / 500);
        const mx = tx + Math.cos(a) * len * 0.55, my = ty + Math.sin(a) * len * 0.62 - 6;
        const ex = tx + Math.cos(a) * len, ey = ty + Math.sin(a) * len * 0.5 + len * 0.34;
        c.lineWidth = 2.2;
        c.beginPath();
        c.moveTo(tx, ty);
        c.quadraticCurveTo(mx, my, ex, ey);
        c.stroke();
        c.lineWidth = 1.5;
        for (let k = 0.18; k < 1; k += 0.09) {
          const q = 1 - k, px = q * q * tx + 2 * q * k * mx + k * k * ex, py = q * q * ty + 2 * q * k * my + k * k * ey, l = len * 0.3 * Math.sin(Math.PI * (0.25 + k * 0.7));
          for (const s of [-1, 1]) { c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(a) * l * 0.45 + s * l * 0.3, py + l * 0.8); c.stroke(); }
        }
      }
    },
    ridge(fill, pts) {
      c.fillStyle = fill;
      c.beginPath();
      c.moveTo(-10, y(-5));
      c.lineTo(-10, y(pts[0][1]));
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, ah] = pts[i], [bx, bh] = pts[i + 1];
        c.quadraticCurveTo(ax, y(ah), (ax + bx) / 2, y((ah + bh) / 2));
      }
      c.lineTo(W + 10, y(pts.at(-1)[1]));
      c.lineTo(W + 10, y(-5));
      c.fill();
    },
    boat(x, w, fill = near) {
      p.poly(fill, [[x - w / 2, 10], [x + w / 2, 12], [x + w * 0.38, -2], [x - w * 0.38, -2]]);
      p.line(fill, 2, [[x, 10], [x, w * 0.7]]);
      p.light(x, w * 0.7, 2, '#ffe2a8');
    },
  };
  return p;
}

function kiritimati(p) {
  p.ridge(p.far, [[0, 30], [120, 46], [260, 34], [430, 52], [600, 36], [720, 44]]);
  for (const [x, h, l] of [[250, 92, 14], [292, 78, -12], [470, 96, 18], [505, 82, -8], [560, 70, 10]]) p.palm(x, h, l, p.midTone);
  p.poly(p.midTone, [[320, 24], [455, 24], [418, 84], [357, 84]]);
  for (const x of [335, 360, 387, 414, 440]) p.line(p.midTone, 4, [[x, 24], [x, 0]]);
  p.light(387, 14, 5, '#ff9d4a');
  p.ridge(p.near, [[0, 34], [110, 26], [230, 10], [400, 7], [520, 12], [640, 30], [720, 40]]);
  for (const [x, h, l] of [[34, 226, 46], [86, 168, -26], [-6, 150, 40], [640, 196, -52], [690, 250, -34], [610, 132, 24]]) p.palm(x, h, l);
  for (const x of [150, 205, 540, 585]) { p.line(p.near, 3, [[x, 0], [x, 34]]); p.light(x, 38, 4, '#ffa04a'); }
  p.boat(300, 60); p.boat(470, 46);
}

function sydney(p) {
  const { c, y } = p;
  p.blocks(p.far, 0, 720, 50, 150, { chance: 0.22 });
  p.box(p.far, 455, 16, 236); p.poly(p.far, [[443, 214], [483, 214], [476, 238], [450, 238]]); p.light(463, 226, 3, '#ffd88a');
  const arch = (x) => 28 + 165 * Math.sqrt(Math.max(0, 1 - ((x - 200) / 210) ** 2));
  const top = [], low = [];
  for (let x = -10; x <= 410; x += 14) { top.push([x, arch(x)]); low.push([x, arch(x) * 0.86 - 4]); }
  p.line(p.near, 6, top); p.line(p.near, 5, low);
  top.forEach((t, i) => { p.line(p.near, 2.5, [t, low[i]]); if (low[i + 1]) p.line(p.near, 2, [t, low[i + 1]]); if (i % 2 === 0) p.line(p.near, 2.5, [t, [t[0], 62]]); });
  p.box(p.near, -10, 440, 66, 54);
  for (const x of [-4, 396]) p.box(p.near, x, 30, 106);
  top.forEach((t, i) => i % 2 && p.light(t[0], t[1] + 2, 2, '#bfe0ff'));
  p.box(p.near, 436, 300, 26);
  const sail = (x, w, h, dir) => {
    const g = c.createLinearGradient(0, y(h + 26), 0, y(26));
    g.addColorStop(0, '#9aa6c8'); g.addColorStop(1, '#474f76');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x, y(26));
    c.quadraticCurveTo(x + dir * w * 0.12, y(26 + h * 0.86), x + dir * w, y(26 + h));
    c.quadraticCurveTo(x + dir * w * 0.95, y(26 + h * 0.4), x + dir * w * 0.72, y(26));
    c.fill();
  };
  sail(690, 66, 62, -1); sail(655, 74, 92, -1); sail(608, 76, 112, -1); sail(478, 40, 52, 1); sail(505, 46, 40, 1);
  p.boat(330, 44);
  p.box(p.near, 0, 720, 8);
}

function tokyo(p) {
  const { c, y } = p;
  p.poly(p.far, [[300, 0], [470, 176], [492, 184], [512, 184], [534, 174], [720, 20], [720, 0]]);
  p.poly('#b9a4c4', [[446, 152], [470, 176], [492, 184], [512, 184], [534, 174], [558, 153], [540, 158], [524, 148], [505, 160], [486, 147], [468, 159]]);
  p.blocks(p.midTone, 0, 720, 50, 140, { chance: 0.42 });
  const tw = (h) => 5 + 58 * Math.pow(1 - h / 330, 2.4);
  for (let h = 0; h < 300; h += 15) {
    const a = tw(h), b = tw(h + 15), color = h % 60 < 30 ? '#ff7a45' : '#ffc9a0';
    p.line(color, 3.4, [[200 - a, h], [200 - b, h + 15]]); p.line(color, 3.4, [[200 + a, h], [200 + b, h + 15]]);
    p.line(color, 1.5, [[200 - a, h], [200 + b, h + 15]]); p.line(color, 1.5, [[200 + a, h], [200 - b, h + 15]]);
  }
  p.line('#ffc9a0', 3, [[200, 300], [200, 356]]);
  p.box('#ffe0b8', 180, 40, 134, 120); p.box('#ffe0b8', 191, 18, 236, 226);
  p.light(200, 356, 3, '#ff5b4a');
  p.blocks(p.near, -10, 150, 40, 110, { chance: 0.3 });
  p.blocks(p.near, 260, 480, 34, 120, { chance: 0.34 });
  for (let i = 0; i < 5; i++) {
    const w = 66 - i * 8, h = 34 + i * 34;
    c.fillStyle = p.near;
    c.beginPath();
    c.moveTo(585 - w, y(h + 2)); c.quadraticCurveTo(585 - w * 0.6, y(h + 6), 585 - w * 0.42, y(h + 20));
    c.lineTo(585 + w * 0.42, y(h + 20)); c.quadraticCurveTo(585 + w * 0.6, y(h + 6), 585 + w, y(h + 2));
    c.fill();
    p.box(p.near, 585 - w * 0.5, w, h + 4, Math.max(0, h - 32));
    for (const k of [-0.3, -0.06, 0.18]) p.box('#ffb45e', 585 + w * k, w * 0.12, h - 3, h - 15);
  }
  p.line(p.near, 4, [[585, 190], [585, 244]]);
  p.blocks(p.near, 655, 730, 30, 80, { chance: 0.3 });
  p.box(p.near, 0, 720, 12);
}

function bangkok(p) {
  const { c, y } = p;
  p.blocks(p.far, 0, 720, 40, 170, { chance: 0.25, space: 20 });
  const prang = (x, h, w, fill) => {
    c.fillStyle = fill;
    c.beginPath();
    c.moveTo(x - w, y(0));
    for (let i = 0; i <= 12; i++) { const t = i / 12, r = w * (1 - t) ** 1.6 * 0.86 + (t < 0.98 ? 5 * (h / 250) : 1); c.lineTo(x - r, y(t * h)); c.lineTo(x - r + 3, y(t * h + 5)); }
    for (let i = 12; i >= 0; i--) { const t = i / 12, r = w * (1 - t) ** 1.6 * 0.86 + (t < 0.98 ? 5 * (h / 250) : 1); c.lineTo(x + r - 3, y(t * h + 5)); c.lineTo(x + r, y(t * h)); }
    c.lineTo(x + w, y(0));
    c.fill();
    for (let i = 1; i < 11; i++) { const t = i / 12, r = w * (1 - t) ** 1.6 * 0.86 + 3; p.line('rgba(255,196,110,.55)', 2, [[x - r + 4, t * h], [x + r - 4, t * h]]); }
    p.light(x, h + 4, 2.5, '#ffd98c');
  };
  const roof = (x, w, h) => {
    for (let i = 0; i < 3; i++) {
      const k = 1 - i * 0.24, b = h * (0.3 + i * 0.22);
      c.fillStyle = i % 2 ? '#7a3a22' : p.midTone;
      c.beginPath();
      c.moveTo(x - w * k, y(b)); c.quadraticCurveTo(x - w * k * 0.3, y(b + h * 0.12), x, y(b + h * 0.5)); c.quadraticCurveTo(x + w * k * 0.3, y(b + h * 0.12), x + w * k, y(b));
      c.fill();
    }
    p.box(p.midTone, x - w * 0.7, w * 1.4, h * 0.32);
    for (let i = -3; i <= 3; i++) p.box('#ffb95e', x + i * w * 0.18 - 3, 6, h * 0.24, 8);
    p.line('#ffca70', 2, [[x, h * 1.2], [x + 5, h * 1.42]]);
  };
  prang(360, 268, 100, p.midTone);
  for (const x of [238, 482]) prang(x, 134, 42, p.midTone);
  for (const x of [300, 420]) prang(x, 104, 30, p.near);
  roof(98, 88, 96); roof(630, 92, 104);
  for (let x = 14; x < 720; x += 38) p.light(x, 14, 2.4, '#ffb657');
  p.box(p.near, 0, 720, 9);
  p.boat(560, 54); p.boat(180, 40);
}

function dubai(p) {
  const { c, y } = p;
  p.blocks(p.far, 0, 720, 50, 190, { chance: 0.2 });
  p.blocks(p.midTone, 230, 720, 40, 170, { chance: 0.38, space: 14 });
  for (let i = 0; i < 13; i++) {
    const w = 78 * (1 - i / 13) ** 1.15 + 5, h = 60 + i * 27, off = (i % 3 - 1) * 3.5;
    p.box(p.midTone, 430 - w / 2 + off, w, h, i ? h - 28 : 0);
    p.windows(430 - w / 2 + off - 2, w + 4, h + 4, { from: i ? h - 24 : 6, chance: 0.75, gap: 6, size: 2.4 });
  }
  p.line(p.midTone, 4, [[430, 380], [430, 446]]); p.light(430, 448, 3, '#ff6a55');
  c.fillStyle = '#5b5878';
  c.beginPath(); c.moveTo(94, y(0)); c.lineTo(94, y(238)); c.quadraticCurveTo(196, y(180), 184, y(0)); c.fill();
  c.strokeStyle = '#c9c4e2'; c.lineWidth = 3; c.stroke();
  for (let h = 24; h < 210; h += 22) p.line('rgba(255,214,160,.55)', 2, [[100, h], [100 + 80 * Math.sqrt(1 - (h / 238) ** 2), h]]);
  p.line('#c9c4e2', 3, [[94, 238], [94, 268]]);
  p.ridge(p.near, [[0, 26], [90, 14], [200, 24], [330, 8], [480, 20], [610, 10], [720, 26]]);
  for (const [x, h, l] of [[30, 84, 8], [226, 72, -8], [570, 78, 8], [640, 96, -10], [694, 74, 6]]) p.palm(x, h, l);
}

function paris(p) {
  const { c, y } = p;
  p.ridge(p.far, [[0, 40], [200, 50], [420, 60], [560, 128], [640, 130], [720, 86]]);
  for (const [x, w, h] of [[600, 26, 62], [566, 12, 40], [634, 12, 40]]) {
    p.box('#8f86a0', x - w * 0.8, w * 1.6, 128 + h * 0.45, 120);
    c.fillStyle = '#a79db6'; c.beginPath(); c.ellipse(x, y(128 + h * 0.45), w * 0.8, h * 0.62, 0, Math.PI, 0); c.fill();
    p.line('#a79db6', 2, [[x, 128 + h], [x, 140 + h]]);
  }
  const ew = (h) => 7 + 92 * Math.pow(1 - h / 350, 2.9);
  for (let h = 0; h < 336; h += 14) {
    const a = ew(h), b = ew(h + 14), gold = '#e9ab58';
    for (const s of [-1, 1]) {
      p.line(gold, 4, [[250 + s * a, h], [250 + s * b, h + 14]]);
      const ia = h < 112 ? a - 30 + h * 0.12 : 0, ib = h < 112 ? b - 30 + (h + 14) * 0.12 : 0;
      p.line(gold, 2.6, [[250 + s * ia, h], [250 + s * ib, h + 14]]);
      p.line(gold, 1.4, [[250 + s * a, h], [250 + s * ib, h + 14]]);
      p.line(gold, 1.4, [[250 + s * ia, h], [250 + s * b, h + 14]]);
    }
  }
  c.strokeStyle = '#e9ab58'; c.lineWidth = 4; c.beginPath(); c.arc(250, y(6), 58, Math.PI, 0); c.stroke();
  p.box('#ffd08a', 192, 116, 76, 66); p.box('#ffd08a', 222, 56, 136, 128); p.box('#ffd08a', 239, 22, 322, 314);
  p.line('#ffd08a', 3, [[250, 336], [250, 374]]);
  for (let i = 0; i < 26; i++) { const h = p.r() * 330, a = ew(h); p.light(250 + (p.r() * 2 - 1) * a, h, 1.6, '#fff3d6'); }
  p.light(250, 374, 3.5, '#fff0c8');
  const row = (x0, x1, lo) => {
    for (let x = x0; x < x1;) {
      const w = 54 + p.r() * 34, h = lo + p.r() * 22;
      p.box(p.near, x, w, h);
      p.poly(p.near, [[x, h], [x + 8, h + 24], [x + w - 8, h + 24], [x + w, h]]);
      p.box(p.near, x + w * 0.2, 9, h + 38); p.box(p.near, x + w * 0.7, 9, h + 34);
      p.windows(x, w, h, { chance: 0.42, gap: 12, size: 4 });
      x += w;
    }
  };
  row(-10, 130, 62); row(372, 730, 54);
  c.fillStyle = p.near;
  c.fillRect(0, y(22), 720, 22);
}

function london(p) {
  const { c, y } = p;
  p.blocks(p.far, 0, 720, 40, 120, { chance: 0.25 });
  p.poly(p.far, [[322, 0], [360, 262], [366, 262], [404, 0]]); p.windows(340, 44, 180, { chance: 0.3 });
  p.poly(p.far, [[414, 0], [414, 90], [426, 140], [440, 158], [454, 140], [466, 90], [466, 0]]);
  c.strokeStyle = '#9ab4dc'; c.lineWidth = 4; c.beginPath(); c.arc(566, y(142), 116, 0, 7); c.stroke();
  c.lineWidth = 2; c.beginPath(); c.arc(566, y(142), 106, 0, 7); c.stroke();
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2, x = 566 + Math.cos(a) * 124, h = 142 + Math.sin(a) * 124;
    if (i % 2) p.line('rgba(154,180,220,.35)', 1, [[566, 142], [566 + Math.cos(a) * 106, 142 + Math.sin(a) * 106]]);
    p.light(x, h, 4, '#8fc4ff');
  }
  p.line(p.near, 8, [[566, 142], [520, 0]]); p.line(p.near, 8, [[566, 142], [612, 0]]);
  p.box(p.near, -10, 340, 74);
  for (let x = 0; x < 330; x += 22) { p.poly(p.near, [[x, 74], [x + 5, 94], [x + 10, 74]]); }
  p.windows(0, 330, 72, { chance: 0.62, gap: 11, size: 4 });
  p.box(p.near, 30, 34, 138); p.poly(p.near, [[30, 138], [34, 158], [47, 146], [60, 158], [64, 138]]);
  const stone = '#6a5a3c';
  p.box(stone, 206, 48, 212); p.box(stone, 200, 60, 262, 206);
  p.poly(stone, [[202, 262], [216, 292], [244, 292], [258, 262]]); p.poly(stone, [[218, 292], [230, 344], [242, 292]]);
  for (let h = 20; h < 200; h += 18) p.line('rgba(255,214,140,.4)', 2, [[212, h], [248, h]]);
  c.fillStyle = '#fff4cf'; c.beginPath(); c.arc(230, y(234), 21, 0, 7); c.fill();
  p.light(230, 234, 8, '#fff4cf', 0.9);
  p.line('#3a3020', 3, [[230, 234], [229, 250]]); p.line('#3a3020', 3, [[230, 234], [228, 246]]);
  p.box(p.near, 0, 720, 14);
  for (let x = 20; x < 720; x += 54) p.light(x, 18, 2.4, '#ffe0a0');
}

function rio(p) {
  p.ridge(p.far, [[0, 90], [80, 150], [150, 300], [196, 318], [250, 210], [340, 120], [460, 150], [560, 110], [720, 140]]);
  p.line('#f3ead8', 5, [[172, 312], [172, 344]]); p.line('#f3ead8', 5, [[156, 334], [188, 334]]); p.light(172, 346, 3, '#fff6e0');
  p.ridge(p.midTone, [[0, 60], [120, 84], [260, 60], [420, 80], [500, 130], [548, 262], [594, 282], [640, 236], [672, 120], [720, 70]]);
  p.line('rgba(240,220,255,.5)', 1.6, [[592, 270], [420, 118]]);
  p.box('#ffd890', 500, 14, 192, 182); p.light(592, 276, 3, '#ffd890');
  for (let i = 0; i < 190; i++) {
    const x = p.r() * 470, h = 16 + p.r() * (70 + 40 * Math.sin(x / 90));
    p.light(x, h, 1 + p.r() * 1.3, p.r() < 0.8 ? '#ffc670' : '#9fd8ff', 0.4 + p.r() * 0.6);
  }
  p.blocks(p.near, -10, 470, 24, 66, { chance: 0.45 });
  p.ridge(p.near, [[0, 18], [200, 14], [480, 20], [720, 16]]);
  for (const [x, h, l] of [[40, 110, 10], [500, 96, -10], [660, 120, -16], [700, 88, 10]]) p.palm(x, h, l);
}

function newYork(p) {
  p.blocks(p.far, 0, 720, 90, 210, { chance: 0.25 });
  p.poly(p.midTone, [[596, 0], [596, 180], [612, 300], [640, 300], [656, 180], [656, 0]]); p.windows(600, 52, 290, { chance: 0.4 }); p.line(p.midTone, 4, [[626, 300], [626, 372]]); p.light(626, 372, 3, '#ff6a55');
  for (const [w, h] of [[84, 170], [64, 236], [44, 262], [20, 284]]) { p.box(p.midTone, 130 - w / 2, w, h); p.windows(130 - w / 2, w, h, { from: Math.max(8, h - 76), chance: 0.55 }); }
  p.line(p.midTone, 5, [[130, 284], [130, 340]]); p.box('#ffd9ff', 121, 18, 288, 268);
  p.box(p.midTone, 236, 54, 206); p.windows(236, 54, 200, { chance: 0.45 });
  for (let i = 0; i < 5; i++) p.poly(i % 2 ? '#c9d4ee' : p.midTone, [[238 + i * 4, 206 + i * 14], [263, 262 + i * 9], [288 - i * 4, 206 + i * 14]]);
  p.line('#c9d4ee', 3, [[263, 290], [263, 336]]);
  p.blocks(p.near, -10, 730, 40, 150, { chance: 0.5 });
  p.box(p.near, 318, 84, 196); p.box(p.near, 336, 48, 214); p.windows(318, 84, 190, { chance: 0.8, gap: 8 });
  p.box(p.near, 0, 720, 12);
}

function pagoPago(p) {
  p.ridge(p.far, [[0, 120], [90, 180], [190, 150], [300, 280], [350, 330], [430, 334], [480, 300], [560, 170], [650, 200], [720, 160]]);
  p.ridge(p.midTone, [[0, 180], [70, 150], [180, 90], [320, 60], [460, 74], [590, 140], [680, 210], [720, 220]]);
  for (let i = 0; i < 26; i++) p.light(120 + p.r() * 480, 14 + p.r() * 34, 1.6, '#ffcf87', 0.8);
  p.box('#8f98b0', 330, 46, 40); p.poly('#8f98b0', [[326, 40], [353, 62], [380, 40]]); p.box('#a9b2c9', 344, 18, 78); p.poly('#a9b2c9', [[342, 78], [353, 104], [364, 78]]);
  p.box('#ffcf87', 349, 8, 24, 6);
  p.ridge(p.near, [[0, 44], [120, 24], [300, 8], [480, 8], [620, 22], [720, 40]]);
  for (const [x, h, l] of [[24, 210, 40], [70, 150, -20], [664, 176, -30], [704, 226, -40]]) p.palm(x, h, l);
  p.boat(250, 52); p.boat(470, 60); p.boat(560, 40);
}
