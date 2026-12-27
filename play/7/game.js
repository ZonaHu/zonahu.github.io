const ink = "#171630",
  white = "#fff9df",
  mint = "#34f0bb",
  colors = ["#815feb", "#14b99d", "#ee9370", "#4574ec", "#df598e"];
function init() {
  s = {
    p: 270,
    blocks: Array.from({ length: 20 }, (_, i) => ({
      x: 74 + 98 * (i % 5),
      y: 150 + 85 * floor(i / 5),
      n: i === 19 ? 8 : 1 + (i % 9),
      i,
    })),
    balls: [],
    sum: 0,
    win: 0,
  };
}
function hit(x, y) {
  move(x, y);
}
function paint() {
  backgroundLayer(board, s.blocks.length);
  if (!s.balls.length && !s.win) s.balls.push({ x: s.p, y: 594, vx: 2.7, vy: -5.95, tail: [] });
}
function move(x) {
  s.p = max(66, min(474, x));
}
function update() {
  if (s.win) {
    s.balls = [];
    s.win++;
    return;
  }
  // Split travel across both ticks, keeping the original collision timing.
  if (tick % 2) {
    for (const b of s.balls) {
      b.x += b.vx * 0.5;
      b.y += b.vy * 0.5;
      b.half = true;
    }
    return;
  }
  for (let b of [...s.balls]) {
    b.tail.unshift([b.x - (b.half ? b.vx * 0.5 : 0), b.y - (b.half ? b.vy * 0.5 : 0)]);
    b.tail.length = min(14, b.tail.length);
    b.x += b.vx * (b.half ? 0.5 : 1);
    b.y += b.vy * (b.half ? 0.5 : 1);
    b.half = false;
    if (b.x < 27 || b.x > 513) {
      b.x = max(27, min(513, b.x));
      b.vx *= -1;
    }
    if (b.y < 107) b.vy = abs(b.vy);
    if (b.y >= 599 && b.y <= 613 && b.vy > 0 && abs(s.p - b.x) < 80) {
      b.vy = -abs(b.vy);
      b.vx = max(-5, min(5, b.vx + (b.x - s.p) * 0.033));
      if (abs(b.vx) < 1) b.vx = 1.7;
      boom(b.x, 598, [mint, white], 6, 0.34);
      if (s.blocks.length <= 5) {
        let o = s.blocks.reduce((p, q) => (abs(p.x - b.x) < abs(q.x - b.x) ? p : q));
        b.vx = ((o.x - b.x) * abs(b.vy)) / (b.y - o.y);
      }
    }
    let j = s.blocks.findIndex((o) => abs(o.x - b.x) < 44 && abs(o.y - b.y) < 40);
    if (j >= 0) {
      let o = s.blocks.splice(j, 1)[0];
      boom(o.x, o.y, [colors[o.i % 5], white, "#ff5564"], 24, 1.07);
      if (abs(o.x - b.x) > 39) b.vx *= -1;
      else b.vy *= -1;
      if ([19, 17, 14, 11, 8].includes(s.blocks.length))
        s.balls.push({ x: b.x, y: b.y, vx: -3.75 * Math.sign(b.vx || 1), vy: -5.25, tail: [] });
      if (!s.blocks.length) {
        s.win = 1;
        ended = true;
        boom(270, 327, colors, 103, 2);
        break;
      }
    }
  }
  s.balls = s.balls.filter((b) => b.y < 734);
}
function moon(x, y, r) {
  dot(x, y, r, white);
  dot(x + r * 0.46, y - r * 0.43, 0.84 * r, ink);
}
function board() {
  bg(grad(0, 720, "#121032", "#292056", "#11142f"));
  for (let i = 0; i < 70; i++)
    star(540 * rng(i), 720 * rng(i + 80), 1 + 2 * rng(i + 52), "#595496");
  box(15, 91, 510, 555, 26, "#141331aa", "#63569e", 2);
  box(196, 20, 148, 55, 29, s.win ? mint : "#ff445f");
  tr(226, 46);
  box(-11, -13, 22, 23, 10, white);
  line(-13, 9, 13, 9, white, 4);
  dot(0, 15, 3, white);
  pop();
  txt(
    s.blocks.reduce((a, b) => a + b.n, 0),
    289,
    50,
    35,
    s.win ? ink : white,
  );
  for (let { x, y, n, i } of s.blocks) {
    tr(x, y);
    box(-34, -29, 68, 65, 18, "#06051f");
    box(-34, -34, 68, 65, 18, colors[i % 5]);
    box(-27, -30, 54, 3, 1, "#ffffff48");
    if (i % 4 === 0) {
      box(-21, -15, 42, 28, 4, white);
      path([-19, -12, 0, 2, 19, -12], null, colors[i % 5], 3);
    }
    if (i % 4 === 1) {
      oval(0, -3, 22, 16, white);
      path([-10, 4, -15, 18, 3, 8], white);
      for (let d of [-1, 0, 1]) dot(d * 9, -4, 2.4, colors[i % 5]);
    }
    if (i % 4 === 2) {
      box(-18, -19, 36, 36, 5, white);
      for (let d of [-1, 1]) line(d * 9, -22, d * 9, -14, ink, 3);
      for (let d of [-1, 0, 1]) for (let j of [0, 9]) dot(d * 9, j, 2.8, colors[i % 5]);
    }
    if (i % 4 === 3) {
      dot(0, -1, 19, white);
      path([-4, -10, 9, -1, -4, 8], colors[i % 5]);
    }
    dot(28, -27, 15, "#f63253", ink, 2);
    txt(n, 28, -26, 18, "white");
    pop();
  }
  if (!s.balls.length && !s.win) dot(s.p, 591, 11, white);
  for (let b of s.balls) {
    b.tail.forEach(([x, y], j) => {
      g.globalAlpha = 0.7 - j * 0.047;
      dot(x, y, 10 - 0.64 * j, mint);
    });
    g.globalAlpha = 1;
    dot(b.x, b.y, 10, white);
  }
  box(s.p - 72, 611, 144, 23, 12, "#43959f");
  box(s.p - 72, 608, 144, 22, 11, mint);
  dot(s.p, 618, 22, ink, mint, 3);
  moon(s.p, 619, 12);
  if (s.win) {
    tr(270, 337, 0.12, ease(s.win / 42));
    dot(0, 0, 119, ink, mint, 4);
    moon(0, 0, 70);
    for (let j = 0; j < 3; j++) star(19 + 19 * j, -49 + 26 * j, 10 + sin(t * 4 + j) * 4, mint);
    pop();
  }
}
