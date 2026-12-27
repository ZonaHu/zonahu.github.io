const ink = "#153d39",
  iv = "#fff9d9",
  lime = "#e3ff42",
  orange = "#ff6347";
function init() {
  s = { mode: 0, x: 300, y: 103, m: 0, history: [] };
}
function hit(x, y) {
  if (s.mode === 2) {
    s.mode = 3;
    s.m = 0;
    return;
  }
  if (!s.mode && y < 365) move(x, y);
}
function move(x, y) {
  if (!s.mode) {
    s.x = max(28, min(x, 512));
    s.y = max(45, min(y, 320));
    s.aim = true;
  }
}
function lift() {
  if (!s.mode && s.aim) {
    s.mode = 1;
    s.m = 0;
  }
}
function update() {
  s.m += s.mode === 1 || s.mode === 3 ? 2 : 1;
  if (s.mode === 1 && s.m >= 107) {
    s.ok = s.x >= 102 && s.x <= 438 && s.y >= 103;
    s.mode = s.ok ? 4 : 2;
    s.m = 0;
    if (s.ok) {
      boom(270, 326, [iv, lime, "#68eed0"], 50, 1.5);
      ended = true;
    }
  }
  if (s.mode === 3 && s.m >= 84) {
    if (s.history.length >= 8) s.history.shift();
    s.history.push([s.x, s.y]);
    s.aim = false;
    s.mode = 0;
    s.m = 0;
  }
}
function paint() {
  let u = s.mode === 0 ? 0 : s.mode === 1 ? sat(s.m / 107) : s.mode === 3 ? 1 - ease(s.m / 84) : 1,
    v =
      s.mode === 0
        ? 0
        : s.mode === 1
          ? ease((s.m - 71) / 44)
          : s.mode === 3
            ? 1 - ease(s.m / 39)
            : s.mode === 4
              ? 1 - ease((s.m - 52) / 72)
              : 1;
  tr(270, 326, 0, 1 + 0.99 * v);
  g.translate(-mix(270, s.x, v), -mix(326, s.y, v));
  if (v > 0) box(-540, -720, 1620, 2160, 0, "#186557");
  backgroundLayer(court);
  for (let [x, y] of s.history) {
    g.setLineDash([5, 9]);
    line(270, 554, x, y, "#ffd7ac", 2);
    g.setLineDash([]);
    dot(x, y, 7, orange);
  }
  if (s.aim || s.mode) {
    g.setLineDash([7, 9]);
    line(270, 554, s.x, s.y, iv, 3);
    g.setLineDash([]);
    dot(s.x, s.y, 17 + 2 * sin(t * 6), null, iv, 2);
    dot(s.x, s.y, 3, iv);
  }
  let x = mix(270, s.x, u),
    y = mix(554, s.y, u),
    h = sin(u * PI);
  let alpha = atan2(s.x - 270, 554 - s.y) + 0.56;
  tr(270 - 47 * sin(alpha), 554 + 47 * cos(alpha), alpha + 0.86 * sin(u * PI), 1);
  line(0, 72, 0, -9, ink, 12);
  line(0, 72, 0, 30, "#ed9660", 14);
  path([-21, -18, 0, 20, 21, -18], null, ink, 7);
  oval(0, -47, 34, 45, "#21524699", ink, 10);
  oval(0, -47, 34, 45, null, lime, 5);
  g.clip();
  for (let i = -5; i <= 5; i++) {
    line(9 * i, -94, 9 * i, 0, iv, 1);
    line(-44, -47 + i * 8, 44, -47 + i * 8, iv, 1);
  }
  pop();
  oval(x + 6, y + 5, 12 - 6 * h, 6 - 3 * h, "#142f39a6");
  tr(x, y - 45 * h, 0, 0.86 + 0.56 * h);
  dot(0, 0, 14, lime, ink, 1.6);
  arc(-17, 0, 12, -1.12, 1.12, "white", 2);
  arc(17, 0, 12, PI - 1.12, PI + 1.12, "white", 2);
  pop();
  if ([2, 4].includes(s.mode)) {
    dot(x, y, 17 + ease(s.m / 50) * 19, null, s.ok ? lime : orange, 3);
    dot(x + 39, y - 31, 16, s.ok ? lime : orange, ink, 1.4);
    if (s.ok) path([x + 31, y - 31, x + 37, y - 25, x + 47, y - 37], null, ink, 3);
    else for (let d of [-1, 1]) line(x + 39 - 6, y - 31 + d * 6, x + 39 + 6, y - 31 - d * 6, iv, 3);
  }
  pop();
  if (s.mode === 2 || s.mode === 3) {
    tr(270, 644, 0, 1 + 0.05 * sin(t * 6));
    box(-67, -36, 134, 72, 35, ink, iv, 3);
    for (let d of [-14, 13]) path([d + 10, -16, d - 12, 0, d + 10, 16], lime);
    pop();
  }
  if (s.mode === 3)
    for (let i = 0; i < 18; i++) {
      let y = ((i * 235 + tick * 22) % 900) - 130;
      line(rng(i) * 540, y, rng(i) * 540, y + 105, "#eeffcb66", 3);
    }
}

function court() {
  box(-540, -720, 1620, 2160, 0, "#186557");
  for (let j = 0; j < 15; j++) box(0, 52 * j, 540, 26, 0, "#144a411a");
  box(59, 106, 422, 468, 1, "#6db082");
  for (let j = 0; j < 6; j++) box(59, 106 + 78 * j, 422, 39, 0, "#5da173");
  for (let i = 0; i < 520; i++) dot(rng(i) * 540, rng(i + 321) * 720, 0.9, "#fffaac32");
  for (let x of [59, 105, 435, 481]) line(x, 106, x, 574, iv, 4);
  for (let y of [106, 574]) line(59, y, 481, y, iv, 4);
  for (let y of [214, 466]) line(105, y, 435, y, iv, 3);
  line(270, 214, 270, 466, iv, 3);
  for (let j = 0; j < 2; j++) line(270, 106 + 468 * j, 270, 114 + j * 452, iv, 3);
  for (let i = 0; i < 48; i++) line(35 + i * 10, 325, 35 + i * 10, 352, "#143e3c", 1);
  for (let j = 0; j < 4; j++) line(35, 325 + 9 * j, 505, 325 + 9 * j, ink, 1);
  for (let x of [35, 505]) line(x, 318, x, 356, ink, 8);
  line(35, 323, 505, 323, iv, 4);
}
