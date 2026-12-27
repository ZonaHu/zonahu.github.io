const ink = "#253a37",
  iv = "#fff9e6",
  gold = "#ffbd39",
  coral = "#f47552",
  mint = "#449777";
const labels = ["每周多休一天", "朋友住楼下", "机票半价", "每天自然醒", "走路上班", "家务全包"],
  prices = [60, 40, 35, 35, 25, 50],
  pos = (i) => [153 + (i % 2) * 233, 192 + floor(i / 2) * 176];
function init() {
  s = { p: 100, cart: [], a: -99, bad: -1, k: -1, paid: 0, display: 100 };
}
function hit(x, y) {
  if (s.paid) return;
  if (y > 629 && s.cart.length) {
    s.paid = 1;
    boom(270, 360, [mint, gold, coral], 72, 1.7);
    return;
  }
  let i = prices.findIndex((v, j) => abs(pos(j)[0] - x) < 107 && abs(pos(j)[1] - y) < 81);
  if (i < 0) return;
  s.k = i;
  s.a = tick;
  s.bad = -1;
  if (s.cart.includes(i)) {
    s.p += prices[i];
    s.cart = s.cart.filter((n) => n !== i);
  } else if (prices[i] > s.p) s.bad = i;
  else {
    s.p -= prices[i];
    s.cart.push(i);
    boom(x, y, [mint, gold, iv], 9, 0.57);
  }
}
function update() {
  s.display = mix(s.display, s.p, 0.116);
  if (s.paid) {
    if (++s.paid === 71) ended = true;
  }
}
function coin(x, y, r = 10) {
  dot(x, y, r, gold, ink, 1.8);
  star(x, y, r * 0.68, iv, 4, 0.57);
}
function art(i) {
  if (i === 0) {
    box(-36, -29, 72, 57, 7, iv, ink, 3);
    box(-36, -29, 72, 18, 5, coral, ink, 3);
    for (let x of [-22, 22]) line(x, -35, x, -24, ink, 5);
    txt("+1", 0, 10, 29, ink);
  }
  if (i === 1) {
    for (let j = 0; j < 2; j++) {
      tr(0, -17 + j * 31);
      box(-35, -15, 70, 31, 3, j ? gold : coral, ink, 3);
      box(-17, -13, 34, 24, 1, iv, ink);
      dot(0, 0, 9, j ? "#e38c51" : "#fdcb86", ink);
      for (let d of [-1, 1]) dot(d * 4, -1, 1.6, ink);
      line(-24, 10, 24, 10, ink, 3);
      pop();
    }
  }
  if (i === 2) {
    tr(0, 0, -0.47);
    path(
      [
        -44, -17, -29, -17, -19, -6, 0, -6, -18, -34, -4, -34, 23, -7, 38, -7, 49, 0, 37, 7, 23, 7,
        -4, 34, -18, 34, 0, 7, -19, 7, -29, 18, -44, 18, -38, 0,
      ],
      iv,
      ink,
      3,
    );
    for (let j = -1; j < 5; j++) dot(7 * j, 0, 2, mint);
    pop();
  }
  if (i === 3) {
    for (let d of [-1, 1]) dot(d * 23, -20, 13, coral, ink, 3);
    dot(0, 1, 30, iv, ink, 3);
    for (let d of [-1, 1]) arc(d * 12, 0, 6, 0, PI, ink, 3);
    line(-6, 14, 6, 14, ink, 3);
    for (let j = 0; j < 2; j++) txt("z", 41 + 10 * j, -13 - j * 17, 18 + j * 5, ink);
  }
  if (i === 4) {
    tr(0, 0, -0.29);
    box(-42, 8, 86, 17, 8, iv, ink, 3);
    path([-42, 12, -39, -20, -30, -20, -22, -12, -6, -26, 12, -5, 34, 0, 43, 11], coral, ink, 3);
    for (let j = 0; j < 3; j++) line(j * 9 - 6, j * 6 - 16, j * 9 - 13, j * 6 - 7, iv, 3);
    pop();
  }
  if (i === 5) {
    box(-42, -5, 84, 32, 16, mint, ink, 3);
    oval(0, -5, 42, 22, iv, ink, 3);
    oval(0, -8, 16, 9, mint, ink);
    star(38, -29, 14, gold);
    star(-41, -19, 9, iv);
  }
}
function paint() {
  bg("#efe7cb");
  for (let i = 0; i < 17; i++) {
    line(0, i * 45, 540, i * 45, "#e2d9b9", 1);
    line(i * 45, 0, i * 45, 720, "#e2d9b9", 1);
  }
  box(38, 24, 464, 65, 17, ink);
  txt("2027  愿望商店", 169, 57, 27, iv);
  coin(373, 56, 16);
  txt(round(s.display), 439, 56, 32, s.bad >= 0 && tick - s.a < 45 ? coral : iv);
  for (let i = 0; i < 6; i++) {
    let a = tick - s.a,
      bad = s.bad === i && a < 47,
      sel = s.cart.includes(i);
    tr(
      pos(i)[0] + (bad ? sin(a * 0.6) * 7 : 0),
      pos(i)[1],
      0,
      1 - (s.k === i ? 0.04 * sin(PI * sat(a / 19)) : 0),
    );
    box(-105, -76, 210, 160, 16, ink);
    box(-105, -80, 210, 159, 16, bad ? "#ffbaa4" : sel ? "#bde1c6" : iv, bad ? coral : ink, 3);
    tr(0, -31, sin(i + t * 2) * 0.06);
    art(i);
    pop();
    txt(labels[i], 0, 22, 21, ink);
    coin(-21, 54, 10);
    txt(prices[i], 11, 55, 22, ink);
    if (sel || bad) {
      dot(78, -54, 15, bad ? coral : mint);
      if (bad) txt("×", 78, -53, 21, iv);
      else path([71, -54, 76, -49, 85, -59], null, iv, 3);
    }
    pop();
  }
  box(106, 637, 328, 54, 26, s.cart.length ? mint : ink, ink, 3);
  txt("结 账    →", 270, 664, 23, iv);
  if (s.paid) {
    g.fillStyle = "#0c242389";
    g.fillRect(0, 0, 540, 720);
    tr(270, mix(-300, 354, ease(s.paid / 42)), -0.043);
    box(-186, -243, 380, 503, 9, "#15292366");
    box(-190, -250, 380, 500, 7, iv, ink, 3);
    txt("2027  /  愿望清单", 0, -192, 30, ink);
    g.setLineDash([5, 7]);
    line(-154, -144, 154, -144, ink);
    g.setLineDash([]);
    s.cart.forEach((i, k) => {
      tr(-121, -100 + 71 * k, 0, 0.63);
      art(i);
      pop();
      txt(labels[i], -2, -100 + 71 * k, 23, ink);
      txt(prices[i], 127, -100 + 71 * k, 23, ink);
    });
    line(-154, 90, 154, 90, ink);
    txt("合计", -101, 131, 25, ink);
    coin(59, 130, 16);
    txt(100 - s.p, 119, 131, 33, ink);
    for (let j = 0; j < 44; j++) line(-135 + j * 6, 175, -135 + j * 6, 210, ink, 1 + 4 * rng(j));
    pop();
  }
}
