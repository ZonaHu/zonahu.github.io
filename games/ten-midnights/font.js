// A one-stroke alphabet, so the same letters can be drawn as neon line or written in sparks.
// Every glyph is [width, ...strokes]; a stroke is a flat list of points in a box one unit tall.
const arc = (cx, cy, rx, ry, a0, a1) => {
  const out = [];
  const steps = Math.max(4, Math.ceil(Math.abs(a1 - a0) / 15));
  for (let i = 0; i <= steps; i++) {
    const a = ((a0 + ((a1 - a0) * i) / steps) * Math.PI) / 180;
    out.push(cx + rx * Math.cos(a), cy + ry * Math.sin(a));
  }
  return out;
};
const dot = (x, y) => [x, y - 0.012, x, y + 0.012];

const G = {
  A: [0.8, [0, 1, 0.4, 0, 0.8, 1], [0.14, 0.66, 0.66, 0.66]],
  B: [0.62, [0, 0.48, 0, 0, 0.32, 0, ...arc(0.34, 0.24, 0.24, 0.24, -90, 90), 0, 0.48, 0, 1, 0.34, 1, ...arc(0.36, 0.74, 0.26, 0.26, 90, -90)]],
  C: [0.84, arc(0.5, 0.5, 0.5, 0.5, -48, -312)],
  D: [0.76, [0, 0, 0.26, 0, ...arc(0.26, 0.5, 0.5, 0.5, -90, 90), 0, 1, 0, 0]],
  E: [0.54, [0.54, 0, 0, 0, 0, 1, 0.54, 1], [0, 0.48, 0.44, 0.48]],
  F: [0.52, [0.52, 0, 0, 0, 0, 1], [0, 0.48, 0.42, 0.48]],
  G: [0.98, [...arc(0.5, 0.5, 0.5, 0.5, -48, -360), 0.6, 0.5]],
  H: [0.72, [0, 0, 0, 1], [0.72, 0, 0.72, 1], [0, 0.48, 0.72, 0.48]],
  I: [0, [0, 0, 0, 1]],
  J: [0.4, [0.4, 0, ...arc(0.18, 0.78, 0.22, 0.22, 0, 170)]],
  K: [0.64, [0, 0, 0, 1], [0.6, 0, 0, 0.6], [0.2, 0.42, 0.64, 1]],
  L: [0.5, [0, 0, 0, 1, 0.5, 1]],
  M: [0.9, [0, 1, 0.08, 0, 0.45, 0.7, 0.82, 0, 0.9, 1]],
  N: [0.72, [0, 1, 0, 0, 0.72, 1, 0.72, 0]],
  O: [1, arc(0.5, 0.5, 0.5, 0.5, -90, 270)],
  P: [0.58, [0, 1, 0, 0, 0.3, 0, ...arc(0.3, 0.27, 0.28, 0.27, -90, 90), 0, 0.54]],
  Q: [1, arc(0.5, 0.5, 0.5, 0.5, -90, 270), [0.64, 0.7, 0.98, 1.04]],
  R: [0.6, [0, 1, 0, 0, 0.3, 0, ...arc(0.3, 0.27, 0.28, 0.27, -90, 90), 0, 0.54], [0.28, 0.54, 0.6, 1]],
  S: [0.58, [...arc(0.3, 0.25, 0.26, 0.25, -25, -270), ...arc(0.29, 0.75, 0.29, 0.25, -90, 155)]],
  T: [0.7, [0, 0, 0.7, 0], [0.35, 0, 0.35, 1]],
  U: [0.7, [0, 0, 0, 0.64, ...arc(0.35, 0.65, 0.35, 0.35, 180, 0), 0.7, 0]],
  V: [0.76, [0, 0, 0.38, 1, 0.76, 0]],
  W: [1.08, [0, 0, 0.27, 1, 0.54, 0.2, 0.81, 1, 1.08, 0]],
  X: [0.7, [0, 0, 0.7, 1], [0.7, 0, 0, 1]],
  Y: [0.72, [0, 0, 0.36, 0.5, 0.72, 0], [0.36, 0.5, 0.36, 1]],
  Z: [0.64, [0, 0, 0.64, 0, 0, 1, 0.64, 1]],
  0: [0.68, arc(0.34, 0.5, 0.34, 0.5, -90, 270)],
  1: [0.24, [0, 0.2, 0.24, 0, 0.24, 1]],
  2: [0.62, [...arc(0.31, 0.3, 0.3, 0.3, -175, 38), 0, 1, 0.62, 1]],
  3: [0.6, [...arc(0.3, 0.24, 0.26, 0.24, -155, 90), ...arc(0.3, 0.74, 0.3, 0.26, -90, 155)]],
  4: [0.7, [0.52, 1, 0.52, 0, 0, 0.68, 0.7, 0.68]],
  5: [0.6, [0.54, 0, 0.1, 0, 0.05, 0.44, ...arc(0.28, 0.68, 0.32, 0.32, -128, 150)]],
  6: [0.64, [0.48, 0, 0.18, 0.34, 0.03, 0.58, ...arc(0.32, 0.68, 0.32, 0.32, -160, 200)]],
  7: [0.6, [0, 0, 0.6, 0, 0.18, 1]],
  8: [0.6, [...arc(0.3, 0.24, 0.24, 0.24, 90, -270), ...arc(0.3, 0.74, 0.3, 0.26, -90, 270)]],
  9: [0.64, [0.16, 1, 0.46, 0.66, 0.61, 0.42, ...arc(0.32, 0.32, 0.32, 0.32, 20, 380)]],
  '.': [0, dot(0, 0.98)],
  ',': [0.06, [0.06, 0.94, 0, 1.14]],
  ':': [0, dot(0, 0.32), dot(0, 0.86)],
  '!': [0, [0, 0, 0, 0.7], dot(0, 0.98)],
  '?': [0.5, [...arc(0.25, 0.26, 0.25, 0.26, -170, 60), 0.25, 0.58, 0.25, 0.7], dot(0.25, 0.98)],
  "'": [0, [0, 0, 0, 0.2]],
  '-': [0.34, [0, 0.52, 0.34, 0.52]],
  '+': [0.44, [0, 0.52, 0.44, 0.52], [0.22, 0.3, 0.22, 0.74]],
  '/': [0.36, [0, 1.06, 0.36, -0.06]],
  '×': [0.4, [0, 0.34, 0.4, 0.78], [0.4, 0.34, 0, 0.78]],
  ' ': [0.3],
};

const lines = new Map();
// Laid-out strokes for a string, one unit tall, starting at x = 0.
export function layout(text, track = 0.26) {
  const key = `${track}|${text}`;
  if (lines.has(key)) return lines.get(key);
  let x = 0;
  const strokes = [];
  for (const ch of String(text).toUpperCase()) {
    const [w, ...parts] = G[ch] ?? G['?'];
    for (const s of parts) strokes.push(s.map((v, i) => (i % 2 ? v : v + x)));
    x += w + track;
  }
  const out = { width: Math.max(0, x - track), strokes };
  if (lines.size > 400) lines.clear();
  lines.set(key, out);
  return out;
}

export function text(ctx, str, x, y, size, { align = 'center', color = '#fff', weight = 0.085, track = 0.26, alpha = 1, glow = 0 } = {}) {
  const l = layout(str, track);
  const x0 = x - (align === 'center' ? l.width / 2 : align === 'right' ? l.width : 0) * size;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.strokeStyle = color;
  ctx.beginPath();
  for (const s of l.strokes) for (let i = 0; i < s.length; i += 2) ctx[i ? 'lineTo' : 'moveTo'](x0 + s[i] * size, y + s[i + 1] * size);
  if (glow) {
    const a = ctx.globalAlpha;
    for (let i = 12; i > 0; i--) {
      ctx.globalAlpha = a * glow * (0.012 + 0.05 * (1 - i / 12) ** 2);
      ctx.lineWidth = size * (weight + i * 0.038);
      ctx.stroke();
    }
    ctx.globalAlpha = a;
  }
  ctx.lineWidth = size * weight;
  ctx.stroke();
  ctx.restore();
  return l.width * size;
}

// Evenly spaced points along the letters, in writing order.
export function points(str, x, y, size, gap, track) {
  const l = layout(str, track);
  const x0 = x - (l.width / 2) * size;
  const out = [];
  let left = 0;
  for (const s of l.strokes) {
    for (let i = 2; i < s.length; i += 2) {
      const ax = x0 + s[i - 2] * size, ay = y + s[i - 1] * size;
      const bx = x0 + s[i] * size, by = y + s[i + 1] * size;
      const len = Math.hypot(bx - ax, by - ay);
      for (; left <= len; left += gap) out.push([ax + ((bx - ax) * left) / (len || 1), ay + ((by - ay) * left) / (len || 1)]);
      left -= len;
    }
    left = 0;
  }
  return out;
}
