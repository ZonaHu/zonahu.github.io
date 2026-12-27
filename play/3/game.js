const ink = "#433245",
  milk = "#fff8de",
  peach = "#ed856e",
  teal = "#378980";
const defs = [
  [2, 2, 99, 561, 170, 216],
  [1, 2, 216, 560, 320, 216],
  [1, 1, 305, 512, 420, 166],
  [1, 1, 307, 618, 420, 266],
  [2, 1, 434, 510, 370, 366],
  [2, 1, 440, 622, 170, 366],
];
function init() {
  s = { p: defs.map(([w, h, x, y]) => ({ x, y, w, h, ok: false, z: 0.65 })), sel: -1, cat: 0 };
}
function hit(x, y) {
  if (s.cat) return;
  s.sel = s.p.findIndex((p) => abs(x - p.x) < 50 * p.w * p.z && abs(y - p.y) < 50 * p.h * p.z);
  if (s.sel >= 0) {
    let p = s.p[s.sel];
    p.ok = false;
    p.z = 1;
    move(x, y);
  }
}
function move(x, y) {
  if (s.sel >= 0) Object.assign(s.p[s.sel], { x, y: y - 21 });
}
function lift() {
  if (s.sel < 0) return;
  let p = s.p[s.sel],
    d = defs[s.sel];
  s.sel = -1;
  let x = 70 + p.w * 50 + 100 * round((p.x - p.w * 50 - 70) / 100),
    y = 116 + p.h * 50 + 100 * round((p.y - p.h * 50 - 116) / 100);
  if (
    x >= 70 + p.w * 50 &&
    x <= 470 - p.w * 50 &&
    y >= 116 + p.h * 50 &&
    y <= 416 - p.h * 50 &&
    !s.p.some((o) => o.ok && abs(x - o.x) < (p.w + o.w) * 50 && abs(y - o.y) < (p.h + o.h) * 50)
  ) {
    Object.assign(p, { x, y, ok: true });
    boom(x, y, [milk, "#f5b538"], 8, 0.5);
  } else Object.assign(p, { x: d[2], y: d[3], ok: false, z: 0.65 });
  if (s.p.every((o) => o.ok)) s.cat = 1;
}
function update() {
  if (s.cat) {
    s.cat++;
    if (s.cat === 144) boom(270, 281, [milk, "#eeab34", peach], 27, 1.3);
    if (s.cat > 151) ended = true;
  }
}
function item(i) {
  let w = defs[i][0] * 100 - 6,
    h = defs[i][1] * 100 - 6;
  box(
    -w / 2,
    -h / 2,
    w,
    h,
    15,
    ["#ef8a62", "#a0b7d6", "#f5ce67", "#98caaa", "#efafbc", "#598bc5"][i],
    ink,
    3,
  );
  if (i === 0) {
    for (let j = -4; j < 5; j++) line(j * 19, -78, j * 19, 81, "#d86950", 4);
    arc(0, -88, 43, 0, PI, ink, 4);
    arc(0, -88, 35, 0, PI, milk, 11);
    for (let d of [-1, 1]) {
      tr(d * 59, 14, d * 0.22);
      box(-29, -64, 58, 134, 15, "#ff9979", ink, 3);
      box(-29, 39, 58, 25, 6, milk, ink, 3);
      pop();
    }
    star(0, 0, 26, milk, 5, 0.58);
  }
  if (i === 1) {
    for (let d of [-1, 1]) {
      tr(0, 43 * d, (d * PI) / 2, 0.91);
      box(-49, -26, 98, 57, 19, milk, ink, 3);
      box(-45, -18, 90, 43, 16, "#e98668", ink, 3);
      dot(17, 3, 13, ink);
      for (let j = -1; j <= 1; j++) line(-22 + j * 9, -8, -22 + j * 9, 11, milk, 5);
      pop();
    }
  }
  if (i === 2) {
    box(-33, -23, 66, 50, 8, ink);
    box(-22, -31, 22, 12, 3, ink);
    line(-27, -13, -19, -13, milk, 4);
    dot(4, 3, 20, teal, milk, 4);
    dot(4, 3, 12, ink);
    dot(0, -3, 5, milk);
  }
  if (i === 3) {
    tr(0, 0, 0.1);
    box(-26, -36, 52, 72, 5, "#22565a", ink, 2);
    dot(0, -5, 15, null, "#ffda8b", 2);
    oval(0, -5, 7, 15, null, "#ffda8b", 2);
    line(-15, -5, 15, -5, "#ffda8b");
    line(-12, 21, 12, 21, "#ffda8b", 4);
    pop();
  }
  if (i === 4) {
    box(-77, -21, 125, 42, 18, milk, ink, 3);
    box(42, -15, 31, 30, 5, teal, ink, 3);
    box(-47, -21, 47, 42, 1, "#ffb736", ink, 2);
    dot(-23, 0, 11, milk);
    for (let j = 0; j < 8; j++) dot(-23 + 16 * cos((j * PI) / 4), 16 * sin((j * PI) / 4), 2, milk);
  }
  if (i === 5) {
    for (let j = -1; j < 2; j++) line(-83, j * 19, 80, j * 19, "#7eb2dd", 4);
    box(20, -31, 58, 62, 8, "#457eb9", ink);
    path([25, 20, 49, 7, 72, 20], null, milk);
    line(-64, -36, -64, 36, ink, 3);
    dot(-73, 0, 5, "#e59f57");
  }
}
function cat(u) {
  tr(
    mix(640, 253, ease(u / 143)),
    mix(531, 259, ease(u / 143)) - 150 * sin(PI * sat(u / 143)),
    0.19 + sin(u * 0.043) * 0.04,
    0.76 + 0.24 * ease(u / 116),
  );
  let a = "#ec9953";
  oval(8, 25, 158, 90, "#251c4444");
  arc(71, 8, 86, -1.3, 2.5, ink, 43);
  arc(71, 8, 86, -1.3, 2.5, a, 34);
  oval(24, 0, 121, 91, a, ink, 4);
  for (let j = 0; j < 4; j++) arc(20 + 31 * j, -57 + j * 6, 21, PI * 0.45, PI * 1.18, "#b66339", 9);
  for (let d of [-1, 1]) oval(-63 + d * 37, 64, 28, 16, milk, ink, 3);
  tr(-66, -10, -0.28);
  for (let d of [-1, 1]) {
    path([d * 77, -5, d * 60, -91, d * 7, -39], a, ink, 4);
    path([d * 65, -37, d * 58, -72, d * 32, -45], peach);
  }
  oval(0, 0, 77, 62, a, ink, 4);
  oval(0, 21, 54, 38, milk);
  for (let d of [-1, 1]) {
    if (u < 150) dot(d * 31, -5, 8, ink);
    else arc(d * 31, -10, 12, 0.2, 2.94, ink, 4);
    arc(d * 9, 16, 9, 0, PI, ink, 3);
    for (let j = 0; j < 3; j++) line(47 * d, 14 + j * 8, 89 * d, 7 + j * 14, ink, 2);
  }
  path([-7, 9, 7, 9, 0, 17], ink);
  pop();
  pop();
}
function moving() {
  return s.cat > 0 || fx.length > 0 || !!s.repaint;
}
function suitcase() {
  bg("#f2dbc0");
  for (let j = -4; j < 10; j++) line(j * 108, 0, 315 + j * 108, 720, "#e5c6a6", 3);
  box(16, 436, 508, 255, 52, "#e4be9d");
  box(16, 430, 508, 255, 52, "#fff1d7", ink, 3);
  for (let d of [-1, 1]) box(256 + d * 155, 408, 32, 49, 13, ink);
  box(202, 30, 136, 72, 22, teal, ink, 4);
  box(220, 47, 100, 31, 9, "#f2dbc0", ink, 3);
  box(38, 81, 464, 366, 47, "#2a686b", ink, 4);
  box(38, 74, 464, 363, 47, "#60b6a6", ink, 4);
  box(60, 105, 420, 321, 26, "#b5dfce", ink, 4);
  for (let i = 0; i < 12; i++)
    box(73 + (i % 4) * 100, 119 + floor(i / 4) * 100, 94, 94, 14, "#91c5b4");
  for (let d of [-1, 1]) box(270 + d * 146 - 22, 69, 44, 34, 6, "#e3ac5e", ink, 3);
}
function paint() {
  backgroundLayer(suitcase);
  s.repaint = fx.length > 0;
  for (let i of [...[0, 1, 2, 3, 4, 5].filter((i) => i !== s.sel), s.sel]) {
    if (i < 0) continue;
    let p = s.p[i];
    tr(p.x, p.y, p.ok || i === s.sel ? 0 : 0.05 * sin(i + 1), p.z);
    if (i === s.sel) box(-p.w * 50 + 6, -p.h * 50 + 13, p.w * 100, p.h * 100, 14, "#2a243e40");
    item(i);
    pop();
  }
  if (s.cat > 0) cat(s.cat);
}
