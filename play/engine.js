const c = document.querySelector("canvas"),
  g = c.getContext("2d", { alpha: false }),
  { sin, cos, abs, hypot, PI, round, floor, sqrt, min, max, pow, atan2 } = Math,
  T = PI * 2,
  W = 540,
  H = 720;
let tick = 0,
  t = 0,
  s = {},
  fx = [],
  finger,
  down = false,
  ended = false;
const sat = (x) => max(0, min(1, x)),
  ease = (x) => ((x = sat(x)), x * x * (3 - 2 * x)),
  mix = (x, y, u) => x + (y - x) * u,
  rng = (i) => sin(i * 159.2 + 94) * 3992 - floor(sin(i * 159.2 + 94) * 3992);
function draw(a, b, w = 2) {
  if (a) {
    g.fillStyle = a;
    g.fill();
  }
  if (b) {
    g.strokeStyle = b;
    g.lineWidth = w;
    g.stroke();
  }
}
function box(x, y, w, h, r, a, b, l) {
  g.beginPath();
  if (g.roundRect) g.roundRect(x, y, w, h, r);
  else g.rect(x, y, w, h);
  draw(a, b, l);
}
function oval(x, y, w, h, a, b, l) {
  g.beginPath();
  g.ellipse(x, y, w, h, 0, 0, T);
  draw(a, b, l);
}
function dot(x, y, r, a, b, w) {
  oval(x, y, r, r, a, b, w);
}
function path(p, a, b, w) {
  g.beginPath();
  g.moveTo(p[0], p[1]);
  for (let j = 2; j < p.length; j += 2) g.lineTo(p[j], p[j + 1]);
  if (a) g.closePath();
  draw(a, b, w);
}
function line(x, y, X, Y, a, w = 2) {
  path([x, y, X, Y], null, a, w);
}
function arc(x, y, r, start, end, a, w) {
  g.beginPath();
  g.arc(x, y, r, start, end);
  draw(null, a, w);
}
function tr(x, y, a = 0, z = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(z, z);
}
const pop = () => g.restore();
function txt(str, x, y, size, col, wt = 800, f = '"Avenir Next", "PingFang SC",sans-serif') {
  if (/[^ -~]/u.test(str)) f = '"Heiti TC", "PingFang SC", sans-serif';
  g.fillStyle = col;
  g.font = wt + " " + size + "px " + f;
  g.textBaseline = "middle";
  g.textAlign = "center";
  g.fillText(str, x, y);
}
function grad(y, Y, ...cols) {
  let a = g.createLinearGradient(0, y, 0, Y);
  cols.forEach((c, i) => a.addColorStop(i / (cols.length - 1), c));
  return a;
}
function bg(a) {
  g.fillStyle = a;
  g.fillRect(0, 0, W, H);
}
function star(x, y, r, col, n = 4, p = 0.32) {
  let a = [];
  for (let i = 0; i < n * 2; i++) {
    let v = (i * PI) / n,
      m = i % 2 ? p * r : r;
    a.push(x + sin(v) * m, y - cos(v) * m);
  }
  path(a, col);
}
function boom(x, y, colors, n = 36, p = 1) {
  for (let j = 0; j < n; j++) {
    let i = j + tick * 113,
      r = rng(i) * T,
      v = (1 + rng(i + 21) * 4) * p;
    fx.push({
      x,
      y,
      vx: cos(r) * v,
      vy: sin(r) * v - 2 * p,
      a: r,
      l: 0,
      col: colors[j % colors.length],
    });
  }
}
function press(x, y) {
  if (ended) {
    reset();
    return;
  }
  finger = { x, y };
  down = true;
  hit(x, y);
}
function drag(x, y) {
  finger = { x, y };
  if (down && typeof move === "function") move(x, y);
}
function release() {
  if (down && typeof lift === "function") lift();
  down = false;
}
function reset() {
  tick = t = 0;
  s = {};
  fx = [];
  ended = down = false;
  init();
}
function step() {
  update();
  fx = fx.filter((o) => {
    o.x += o.vx;
    o.y += o.vy;
    o.vy += 0.104;
    o.a += 0.11;
    return ++o.l < 65;
  });
  tick++;
  t = tick / 60;
}
function frame() {
  g.setTransform(c.width / 540, 0, 0, c.height / 720, 0, 0);
  g.lineJoin = g.lineCap = "round";
  g.save();
  paint();
  g.restore();
  for (let o of fx) {
    tr(o.x, o.y, o.a);
    g.globalAlpha = sat((65 - o.l) / 18);
    box(-3, -5, 6, 10, 1, o.col);
    pop();
  }
}
const musicButton = document.getElementById("music"),
  audio = document.querySelector("audio"),
  note = document.querySelector(".notice");
let timer;
function notifyUser(message) {
  clearTimeout(timer);
  note.textContent = message;
  timer = setTimeout(() => (note.textContent = ""), 1950);
}
musicButton.onclick = async () => {
  if (!audio.paused) {
    audio.pause();
    notifyUser("音乐已关闭");
    return;
  }
  try {
    await audio.play();
    notifyUser("音乐已开启");
  } catch {
    notifyUser("音乐暂时无法播放");
  }
};
audio.onplay = audio.onpause = () =>
  musicButton.setAttribute("aria-pressed", String(!audio.paused));
document.getElementById("copy").onclick = async () => {
  const address = document.querySelector("[rel=canonical]").href;
  try {
    await navigator.clipboard.writeText(address);
    notifyUser("游戏链接已复制");
  } catch {
    window.prompt("长按复制游戏链接", address);
  }
};
let active = null;
function coords(e) {
  const r = c.getBoundingClientRect();
  return [540 * sat((e.clientX - r.left) / r.width), 720 * sat((e.clientY - r.top) / r.height)];
}
c.onpointerdown = (e) => {
  if (active !== null || e.button !== 0) return;
  active = e.pointerId;
  c.setPointerCapture(active);
  press(...coords(e));
};
c.onpointermove = (e) => {
  if (active === e.pointerId && down) drag(...coords(e));
};
c.onpointerup =
  c.onpointercancel =
  c.onlostpointercapture =
    (e) => {
      if (active !== e.pointerId) return;
      active = null;
      release();
    };
c.oncontextmenu = (e) => e.preventDefault();
document.getElementById("replay").onclick = () => {
  active = null;
  reset();
};
function suspend() {
  active = null;
  release();
  audio.pause();
}
window.addEventListener("pagehide", suspend);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) suspend();
});
function sizeCanvas() {
  const scale = Math.min(
    2,
    Math.max(
      1,
      Math.ceil((c.getBoundingClientRect().width * (window.devicePixelRatio || 1)) / 540),
    ),
  );
  c.width = 540 * scale;
  c.height = 720 * scale;
}
window.addEventListener("resize", sizeCanvas);
sizeCanvas();
reset();
let last = performance.now(),
  elapsed = 0;
function run(now) {
  elapsed += max(0, min(now - last, 100));
  last = now;
  if (elapsed >= 1000 / 60) {
    while (elapsed >= 1000 / 60) {
      step();
      elapsed -= 1000 / 60;
    }
    frame();
  }
  requestAnimationFrame(run);
}
frame();
requestAnimationFrame(run);
