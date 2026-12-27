const ink = "#272542",
  red = "#fc544d",
  mint = "#58f5ae",
  cream = "#fff6da";
function init() {
  s = { y: 607, fail: 0, win: 0, bad: -1 };
}
function hit() {
  if (!s.fail && !s.win) s.tap = true;
}
function angle(i) {
  return (i ? PI : 0) + 1.34 * sin((t - (i ? 14.47 : 1.4)) * 1.14);
}
function update() {
  if (s.win) {
    s.win++;
    if (s.win % 29 === 1 && s.win < 120) boom(270, 140, [mint, cream, "#ffd454", red], 24);
    if (s.win > 48) ended = true;
    return;
  }
  if (s.fail) {
    if (--s.fail === 0) {
      s.y = 607;
      s.bad = -1;
      down = false;
    }
    return;
  }
  // Remember taps shorter than one simulation tick.
  if (down || s.tap) s.y -= s.y < 210 ? 3.9 : 1.82;
  s.tap = false;
  for (let i = 0; i < 2; i++) {
    let y = i ? 296 : 491,
      v = atan2(s.y - y, 132),
      q = (i ? -1 : 1) * v - (angle(i) - (i ? PI : 0));
    if (abs(q) < 0.35 && hypot(132, s.y - y) < 156) {
      s.fail = 82;
      s.bad = i;
      break;
    }
  }
  if (s.y <= 132) s.win = 1;
}
function human(x, y, boss, i = 0) {
  tr(x, y, 0, boss ? 1.06 : 1);
  oval(0, 13, 29, 11, "#171d3e55");
  let f = !boss && down && !s.fail && !s.win ? sin(t * 21) : 0;
  for (let d of [-1, 1]) {
    box(d * 10 - 6, 2 + f * 5 * d, 12, 15, 5, ink);
    dot(d * 19, -3 + f * 5 * d, 6, "#ffbd89", ink, 2);
  }
  box(-18, -20, 36, 30, 8, boss ? "#454675" : "#ffc340", ink, 3);
  if (boss) {
    path([-9, -19, 9, -19, 0, 2], cream);
    path([0, -14, 4, -2, 0, 4, -4, -2], red);
  } else {
    box(-13, -10, 26, 17, 5, "#e77639", ink, 2);
    line(-7, -3, 7, -3, cream);
  }
  tr(0, -28 + abs(f) * 3);
  dot(0, 0, 25, boss ? "#ffbc91" : "#332541", ink, 3);
  if (boss) {
    box(-25, -24, 50, 21, 10, i ? "#7b4131" : "#494566", ink, 2);
    for (let d of [-1, 1]) {
      box(11 * d - 10, -5, 20, 13, 4, cream, ink, 2.6);
      dot(d * 11 + 4 * cos(angle(i)), 1 + 4 * sin(angle(i)), 3, ink);
    }
    line(-5, 14, 5, 14, ink, 3);
  } else {
    box(-20, -5, 40, 23, 10, "#ffcc9e");
    for (let d of [-1, 1]) {
      dot(d * 9, 4, 2.8, ink);
      oval(d * 14, 10, 4, 2, "#f58d73");
    }
    arc(0, 8, 4, 0, PI, ink, 2);
    box(-23, -21, 46, 15, 7, "#ffc340");
    box(-10, -15, 34, 10, 4, "#ffe193", ink, 2);
  }
  pop();
  pop();
}
function desk(x, y, i) {
  tr(x, y);
  box(-78, -37, 156, 91, 10, "#484770");
  box(-78, -43, 156, 85, 10, "#be906f", ink, 3);
  box(-78, -48, 156, 80, 9, "#f6daab", ink, 3);
  box(-41, -51, 75, 46, 5, "#20253f", ink, 3);
  box(-36, -46, 65, 32, 2, "#435385");
  for (let j = 0; j < 4; j++)
    line(-30, -40 + j * 6, -18 + 30 * rng(i + j), -40 + j * 6, j % 2 ? mint : "#f6bb76", 2.5);
  box(-11, -5, 16, 6, 2, ink);
  box(-35, 6, 64, 18, 3, cream, ink);
  for (let j = 0; j < 8; j++) line(-29 + j * 7, 11, -29 + j * 7, 17, "#87879c", 3);
  dot(55, -18, 12, cream, ink);
  dot(55, -18, 8, "#6a422f");
  box(-68, -25, 20, 27, 3, i % 2 ? "#eb8881" : "#82c3bc", ink);
  line(-64, -17, -54, -17, cream);
  pop();
}
function plant(x, y) {
  tr(x, y);
  dot(0, 5, 24, ink);
  dot(0, 0, 23, "#ed9062", ink, 3);
  for (let j = 0; j < 7; j++) {
    tr(0, 0, j * 0.898);
    oval(0, -16, 8, 19, j % 2 ? "#29ae87" : "#79d998", ink);
    pop();
  }
  pop();
}
function office() {
  bg("#666c9a");
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 14; j++) {
      box(i * 56, j * 56, 55, 55, 0, (i + j) % 2 ? "#939abf" : "#a2a8c8");
    }
  box(211, 113, 118, 562, 20, "#787fa9");
  for (let y = 180; y < 619; y += 47)
    path([259, y + 6, 270, y - 3, 281, y + 6], null, "#d3dcf0", 4);
  box(0, 0, 540, 121, 0, "#44486f", ink, 4);
  box(0, 0, 540, 104, 0, "#676c97");
  for (let x of [95, 445]) {
    box(x - 64, 15, 128, 71, 5, "#293054", ink, 3);
    for (let i = 0; i < 7; i++)
      box(x - 58 + i * 17, 70 - 42 * rng(i), 14, 46 * rng(i) + 10, 1, "#484a79");
    for (let i = 0; i < 16; i++) dot(x - 51 + rng(i) * 98, 56 + rng(i + 40) * 21, 1.4, "#ffdf94");
  }
  box(198, 7, 144, 125, 6, "#343755", ink, 3);
  box(209, 41, 122, 87, 2, mint, ink);
  txt("18:00", 270, 26, 23, mint);
  for (let y of [216, 407, 605]) for (let x of [98, 442]) desk(x, y, x + y);
  for (let x of [39, 501]) for (let y of [134, 320, 515]) plant(x, y);
}
function paint() {
  backgroundLayer(office);
  let u = ease((550 - s.y) / 400);
  for (let i of [-1, 1]) box(i < 0 ? 209 : 270 + 57 * u, 42, 61 - 57 * u, 85, 1, "#b9c7d7", ink);
  for (let i = 0; i < 2; i++) {
    let x = i ? 402 : 138,
      y = i ? 296 : 491,
      a = angle(i);
    tr(x, y, a);
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, 156, -0.35, 0.35);
    g.closePath();
    draw(s.bad === i ? "#ff393bdc" : "#ff353885", "#ff6765", 2);
    pop();
    human(x, y, true, i);
    if (i === s.bad) txt("!", x, y - 75, 42, "#ff2229");
  }
  if (!s.win || s.win < 40) {
    tr(270 + (s.fail ? 4 * sin(t * 65) : 0), s.y, 0, 1 - 0.98 * ease(s.win / 40));
    human(0, 0, false);
    pop();
  }
  if (s.fail) {
    g.fillStyle = "#ff2d4822";
    g.fillRect(0, 0, 540, 720);
    txt("!", 270, s.y - 78, 47, red);
  }
  if (s.win > 35) {
    box(219, 52, 102, 68, 6, mint);
    path([248, 84, 264, 100, 292, 68], null, ink, 9);
  }
  dot(270, 667, 36, ink);
  dot(270, down ? 667 : 662, 31, down ? mint : "#ffd65b", ink, 3);
  path([256, 668, 270, 654, 284, 668], null, ink, 6);
}
