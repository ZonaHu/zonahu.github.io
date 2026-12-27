const colors = ["#ffc972", "#6ae4ff", "#ff739f", "#b8acff", "#fff6c0"];
function init() {
  s = { line: [], shows: [], i: 0 };
}
function hit(x, y) {
  s.line = [[x, y]];
}
function move(x, y) {
  let a = s.line[s.line.length - 1];
  if (!a || s.line.length > 540) return;
  let d = hypot(x - a[0], y - a[1]),
    N = Math.ceil(d / 6);
  if (d < 4) return;
  for (let i = 1; i <= N; i++) s.line.push([mix(a[0], x, i / N), mix(a[1], y, i / N)]);
}
function lift() {
  if (s.line.length) {
    let a = s.line;
    if (a.length < 4)
      a = Array.from({ length: 100 }, (_, j) => [
        a[0][0] + 106 * rng(j) * sin(j * 5),
        a[0][1] + 106 * rng(j) * cos(j * 5),
      ]);
    let x = a.reduce((n, p) => n + p[0], 0) / a.length,
      y = a.reduce((n, p) => n + p[1], 0) / a.length;
    if (s.shows.length === 5) s.shows.shift();
    s.shows.push({ x, y, a, n: tick, i: s.i++ % 5 });
    s.line = [];
  }
}
function update() {
  s.shows = s.shows.filter((o) => tick - o.n < 255);
}
function shine(x, y, r, col, opacity = 1) {
  let a = g.createRadialGradient(x, y, 0, x, y, r);
  a.addColorStop(0, col);
  a.addColorStop(1, col + "00");
  g.globalAlpha = opacity;
  g.fillStyle = a;
  g.fillRect(x - r, y - r, 2 * r, 2 * r);
  g.globalAlpha = 1;
}
function skyline() {
  bg(grad(0, 700, "#070c28", "#1b2256", "#74538e", "#ff9577"));
  for (let i = 0; i < 194; i++) {
    let x = rng(i) * 540,
      y = rng(i + 23) * 477;
    g.globalAlpha = 0.48 + 0.45 * sin(t * 2 + i);
    dot(x, y, rng(i + 15) * 1.4, "#ffefde");
  }
  g.globalAlpha = 1;
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 24; i++) {
      let x = i * 25 - 10,
        y = 573 - (48 + 85 * rng(i + 19 * j)) * (j ? 0.7 : 1);
      box(x, y, 22 + 25 * rng(i), 576 - y, 1, j ? "#141b38" : "#473664");
      for (let k = 0; k < 9; k++)
        for (let h = 0; h < 3; h++)
          if (rng(k * 305 + h * 54 + i) > 0.36 && y + 6 + k * 10 < 560)
            box(x + 5 + h * 6, y + 6 + k * 10, 3, 4, 0, j ? "#ffbc86" : "#a78aa9");
    }
  let a = "#0d132c";
  tr(112, 574);
  line(0, 0, 0, -255, a, 3);
  path([-14, 0, -4, -183, 4, -183, 14, 0], a);
  oval(0, -173, 22, 9, a);
  oval(0, -182, 26, 5, a);
  line(-18, -178, 18, -178, "#f37993", 3);
  box(-5, -217, 10, 16, 4, a);
  dot(0, -255, 2 + sin(t * 4), "#ff9a83");
  pop();
  oval(213, 567, 77, 37, a);
  arc(213, 574, 50, 3.54, 5.9, "#6568a4", 3);
  box(0, 570, 540, 150, 0, grad(570, 720, "#2b2658", "#080e25"));
  for (let j = 0; j < 358; j++) {
    let x = rng(j) * 540 + sin(j + t * 2) * 7,
      y = 575 + rng(j + 158) * 144;
    g.globalAlpha = ((0.12 + 0.33 * rng(j + 4)) * (720 - y)) / 145;
    line(x, y, x + 22 * rng(j + 666), y, j % 3 ? "#ffaf97" : "#83eadd", 1.8);
  }
  g.globalAlpha = 1;
}
function paint() {
  skyline();
  g.globalCompositeOperation = "lighter";
  for (let o of s.shows) {
    let { x, y, a, i } = o,
      d = tick - o.n,
      col = colors[i];
    if (d < 47) {
      let v = 1 - (1 - d / 47) ** 1.6;
      for (let j = 1; j < 36; j++) {
        let h = max(0, v - j * 0.005);
        dot(x + 3 * sin(j), mix(572, y, h), 2 * (1 - j / 36), col);
      }
      shine(x, mix(572, y, v), 23, col);
      continue;
    }
    let b = d - 47,
      u = 1 - exp1(-b * 0.044),
      life = sat((207 - b) / 85),
      fall = 58 * (b / 182) ** 3;
    shine(x, y, 171, col, 0.9 * exp1(-b / 11) + 0.096 * life);
    for (let j = 0; j < 90; j++) {
      let angle = j * 2.4,
        r = 210 * rng(j + 87) * u,
        xx = x + sin(angle) * r,
        yy = y + cos(angle) * r + fall;
      g.globalAlpha = life * (0.25 + 0.23 * cos(j + t * 6));
      line(
        xx,
        yy,
        xx + 13 * sin(angle) * (1 - u),
        yy + 13 * cos(angle) * (1 - u) + 5,
        "#ffce7d",
        1.8,
      );
    }
    g.globalAlpha = 1;
    for (let j = 0; j < a.length; j++) {
      let [X, Y] = a[j],
        v = u * (0.99 + 0.025 * rng(j)),
        xx = mix(x, X, v),
        yy = mix(y, Y, v) + fall * (0.55 + 0.8 * rng(j + 118)),
        l = life * (0.76 + 0.24 * sin(t * 8 + j));
      shine(xx, yy, 14, col, 0.28 * l);
      g.globalAlpha = l;
      line(xx, yy, xx + (x - X) * 0.13 * (1 - u), yy + (y - Y) * 0.13 * (1 - u) - 1.8, col, 2.6);
      dot(xx, yy, 1.35, "#ffeac4");
      for (let k = 0; k < 3; k++) {
        let r = (0.25 + 0.75 * rng(j + 41 * k)) * (4 + b * 0.16),
          h = j + k * 77;
        dot(xx + r * cos(h), yy + r * sin(h) + b * 0.12, 1.1 + rng(j + k), k ? col : "#fff6c3");
      }
      if (j % 12 === 2) star(xx, yy, 4 + 5 * rng(j + 1), "#ffe6af");
      g.globalAlpha = 1;
    }
    for (let k = 0; k < 40; k++) {
      g.globalAlpha = life * 0.27;
      line(
        x - 14 * rng(k + 1) + 18 * cos(k + t * 2),
        580 + k * 3,
        x + 19 * rng(k + 4) + 18 * cos(k + t * 2),
        580 + k * 3,
        col,
        2,
      );
    }
    g.globalAlpha = 1;
  }
  for (let j = 0; j < s.line.length; j++) {
    let [x, y] = s.line[j],
      col = colors[s.i % 5];
    shine(x, y, 14, col, 0.27);
    dot(x, y, 2.2, col);
    if (j % 7 === 0) star(x, y, 5, "#ffeec9");
  }
  if (s.line.length) shine(...s.line[s.line.length - 1], 29, "#fff1c2");
  g.globalCompositeOperation = "source-over";
}
const exp1 = Math.exp;
