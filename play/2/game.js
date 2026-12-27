const ink = "#662e2b",
  iv = "#fff1cf",
  gold = "#ffbf37",
  tom = "#e44731";
function init() {
  s = { a: -300, x: 270 + 179 * sin(-11 * 0.026), k: -1, won: [], items: [0, 1, 2, 3, 4] };
}
function hit() {
  if ((tick - s.a) * 2 > 218 && s.won.length < 4) s.a = tick;
}
function update() {
  let a = (tick - s.a) * 2;
  if (a > 218) s.x = 270 + 179 * sin((tick - 11) * 0.026);
  if (a === 58) {
    let best = 45;
    for (let k of s.items) {
      let d = abs(s.x - (94 + 88 * k));
      if (d < best) {
        best = d;
        s.k = k;
      }
    }
    if (s.k >= 0) s.items = s.items.filter((i) => i !== s.k);
  }
  if (a === 164 && s.k >= 0) {
    s.won.push(s.k);
    s.k = -1;
    boom(90 + 120 * (s.won.length - 1), 552, [gold, iv, "#82c163"], 16, 0.6);
    if (s.won.length === 4) ended = true;
  }
}
function food(k, x, y, z = 1, a = 0) {
  tr(x, y, a, z);
  oval(0, 11, 34, 19, "#7e1e1b44");
  if (k === 0) {
    dot(0, 0, 30, iv, ink, 3);
    for (let i = 0; i < 8; i++) dot(sin((i * T) / 8) * 18, cos((i * T) / 8) * 18, 5.3, "#cc5c39");
    dot(0, 0, 6, "#e59555");
  }
  if (k === 1) {
    box(-28, -31, 56, 60, 18, "#e96e65", ink, 3);
    for (let i = -1; i <= 1; i++)
      path([-26, i * 15, -12, i * 15 + 3, 11, i * 15 - 2, 26, i * 15], null, iv, 5);
    oval(0, -23, 27, 13, "#ffafa0", ink, 3);
    oval(0, -23, 17, 7, "#ce453c", iv, 4);
  }
  if (k === 2) {
    box(-12, -6, 24, 40, 9, "#f8cf91", ink, 3);
    g.beginPath();
    g.arc(0, 1, 33, PI, T);
    g.closePath();
    draw("#a55536", ink, 3);
    oval(0, 3, 33, 9, "#ffdc99", ink, 2);
    path([-12, -24, 12, -10, 0, -14, -11, -10, 7, -26, 0, -16], iv);
  }
  if (k === 3) {
    for (let i = -1; i <= 1; i++) {
      tr(i * 9, 8, i * 0.43);
      box(-12, -24, 24, 49, 10, "#e0edaa", ink, 3);
      oval(0, -17, 18, 25, "#58ad61", ink, 3);
      line(0, 10, 0, -21, "#b2dd82", 4);
      pop();
    }
  }
  if (k === 4) {
    dot(0, 1, 31, iv, ink, 3);
    dot(0, 1, 23, gold, "#ce662e");
    oval(-8, -6, 8, 4, "#ffe78c");
  }
  pop();
}
function kitchen() {
  bg("#ffd99d");
  for (let i = 0; i < 10; i++) {
    box(i * 62, 0, 30, 720, 0, "#ff966644");
    box(0, i * 77, 540, 38, 0, "#ed6c4722");
  }
  box(12, 14, 516, 570, 38, "#efe3ab", ink, 5);
  box(25, 27, 490, 523, 25, grad(0, 380, "#ffb871", "#fff2cb"), ink, 3);
}
function paint() {
  backgroundLayer(kitchen);
  for (let i = 0; i < 5; i++) {
    tr(80 + i * 93, 260 + sin(t * 3 + i) * 13);
    for (let j = 0; j < 17; j++) dot(8 * sin(t * 4 + j * 0.3), -j * 5, 7, "#fff9dc6a");
    pop();
  }
  let a = (tick - s.a) * 2,
    X = mix(
      s.x,
      90 + 120 * min(3, s.won.length - (a >= 164 ? 1 : 0)),
      ease((a - 106) / 32) * (1 - ease((a - 174) / 40)),
    ),
    Y =
      158 +
      172 * (min(1, a / 43) - ease((a - 55) / 47)) +
      338 * (ease((a - 134) / 30) - ease((a - 166) / 42)),
    gap = 44 - 20 * (ease((a - 39) / 19) - ease((a - 153) / 13));
  if (a > 218) X = s.x;
  else X = mix(X, 270 + 179 * sin((tick - 11) * 0.026), ease((a - 179) / 39));
  for (let d of [-1, 1]) box(251 + d * 239, 317, 38, 41, 9, gold, ink, 4);
  box(42, 303, 456, 166, 67, tom, ink, 5);
  box(42, 350, 456, 85, 34, "#b93322");
  oval(270, 313, 231, 106, "#ffcc6d", ink, 5);
  oval(270, 313, 216, 94, "#db3922", ink, 3);
  oval(270, 317, 210, 86, "#f96224");
  for (let i = 0; i < 63; i++) {
    let r = sqrt(rng(i + 30)),
      x = 270 + 194 * r * cos(i * 8),
      y = 315 + 76 * r * sin(i * 8),
      u = (t * 0.94 + rng(i + 200)) % 1;
    if (i % 3) {
      dot(x, y - u * 10, 2 + 7 * u, null, "#ffca5c", 2);
    } else {
      tr(x, y, i);
      box(-10, -4, 20, 8, 4, i % 2 ? "#bd271c" : "#80a53b", ink, 1.4);
      pop();
    }
  }
  for (let k of s.items)
    food(k, 94 + k * 88, 315 + sin(t * 4 + k) * 5, 1.08, sin(t * 2 + k) * 0.16);
  for (let i = 0; i < 3; i++) star(230 + 40 * i, 440, 10, iv, 5, 0.57);
  for (let i = 0; i < 4; i++) {
    dot(90 + i * 120, 536, 55, iv, ink, 4);
    dot(90 + i * 120, 536, 44, "#f8d790", "#d47e44", 2);
    if (i < s.won.length) food(s.won[i], 90 + i * 120, 536, 1.09, 0.23);
  }
  if (s.k >= 0) food(s.k, X, Y - 12, 1 + 0.28 * ease((a - 58) / 34), sin(t * 4) * 0.15);
  for (let d of [-1, 1]) {
    let x = X + d * gap;
    line(X + d * 16, Y - 99, x, Y + 6, ink, 12);
    line(X + d * 16, Y - 99, x, Y + 6, "#ec9c50", 7);
    line(X + d * 16, Y - 99, X + d * (16 + 0.2 * (gap - 16)), Y - 78, iv, 7);
  }
  line(X, 38, X, Y - 98, ink, 7);
  box(X - 40, Y - 122, 80, 43, 16, tom, ink, 4);
  for (let d of [-1, 1]) dot(X + 14 * d, Y - 101, 5, iv);
  arc(X, Y - 101, 6, 0, PI, iv, 2);
  box(8, 5, 524, 41, 13, tom, ink, 4);
  for (let j = 0; j < 13; j++) dot(34 + j * 39, 25, 8, (floor(t * 4) + j) % 3 ? iv : gold, ink);
  box(35, 607, 470, 92, 30, tom, ink, 4);
  for (let d of [-1, 1]) for (let i = 0; i < 3; i++) star(270 + d * (93 + i * 37), 650, 10, iv, 4);
  oval(270, 655, 56, 35, ink);
  oval(270, a < 25 ? 654 : 644, 51, 31, gold, ink, 3);
  path([256, 640, 270, 652, 284, 640], null, ink, 6);
}
