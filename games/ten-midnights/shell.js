// Plumbing only, written before the jam: fixed portrait canvas, touch input, audio unlock, pause on blur.
// The Slapjam #4 hosts said a shell like this may be prepared in advance. Keep game code, art and sound out of it.
export const W = 720;
export const H = 1280;
const STEP = 1 / 60;

export function start(game, { canvas = document.querySelector('canvas') } = {}) {
  const ctx = canvas.getContext('2d');
  let scale = 1;
  let paused = false;
  let last = 0;
  let owed = 0;
  let finger = null;
  let begun = false;

  function fit() {
    const css = Math.min(innerWidth / W, innerHeight / H);
    canvas.style.width = `${W * css}px`;
    canvas.style.height = `${H * css}px`;
    scale = Math.min(css * Math.min(devicePixelRatio || 1, 3), 2);
    canvas.width = Math.round(W * scale);
    canvas.height = Math.round(H * scale);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    // A long gap means the tab was asleep, so the lost time is dropped instead of replayed.
    owed += Math.min((now - last) / 1000, 0.1);
    last = now;
    if (paused) owed = 0;
    for (; owed >= STEP; owed -= STEP) game.update?.(STEP);
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    game.draw?.(ctx, paused);
  }

  function point(e) {
    const r = canvas.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
  }

  function release(e) {
    if (e.pointerId !== finger) return;
    finger = null;
    game.up?.(...point(e), e.type === 'pointercancel');
  }

  // iOS Safari only sends touches into another site's frame when an element in it listens for them; window does not count.
  canvas.addEventListener('touchstart', () => {}, { passive: false });
  addEventListener('pointerdown', (e) => {
    audio.unlock();
    begun = true;
    if (paused) return setPaused(false);
    if (e.button > 0) return;
    if (finger !== null) return game.tap?.(...point(e));
    finger = e.pointerId;
    game.down?.(...point(e));
  });
  addEventListener('pointermove', (e) => e.pointerId === finger && game.move?.(...point(e)));
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  // iOS only allows sound to start from the end of a touch.
  addEventListener('touchend', () => audio.unlock());
  addEventListener('contextmenu', (e) => e.preventDefault());

  function setPaused(on) {
    // nothing to pause before the first touch, and the title should not open behind a dark sheet
    if (paused === on || (on && !begun)) return;
    paused = on;
    if (on && finger !== null) {
      finger = null;
      game.up?.(0, 0, true);
    }
    audio.hold(on);
    game.paused?.(on);
  }
  addEventListener('blur', () => setPaused(true));
  document.addEventListener('visibilitychange', () => document.hidden && setPaused(true));

  addEventListener('resize', fit);
  fit();
  requestAnimationFrame((now) => {
    last = now;
    frame(now);
  });
  return { setPaused, isPaused: () => paused };
}

export const audio = {
  ctx: null,
  out: null,
  muted: false,
  asked: Infinity,
  // Asked to play a moment ago and still not allowed to: iOS waits for a tap, and the end of a drag is not one.
  get asleep() {
    return !!this.ctx && this.ctx.state !== 'running' && performance.now() - this.asked > 400;
  },
  unlock() {
    if (!this.ctx) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      this.ctx = new Context();
      this.asked = performance.now();
      this.out = this.ctx.createGain();
      this.out.gain.value = this.muted ? 0 : 1;
      this.out.connect(this.ctx.destination);
    }
    if (this.ctx.state !== 'running') this.ctx.resume();
  },
  hold(on) {
    if (this.ctx) on ? this.ctx.suspend() : this.ctx.resume();
  },
  mute(on) {
    this.muted = on;
    if (this.out) this.out.gain.setTargetAtTime(on ? 0 : 1, this.ctx.currentTime, 0.02);
  },
};
