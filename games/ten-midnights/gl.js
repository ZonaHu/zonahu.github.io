// Fireworks renderer. Every spark is a streak of light drawn into a slowly fading buffer, like a long exposure.
// Light leaves smoke behind, later light shines on that smoke, and sky, skyline and water are lit by all of it.
// Game space is 720x1280, y down.
const W = 720;
const H = 1280;
const MAX = 16000;
const BEAMS = 6000;
const STRIDE = 9;

const QUAD = `#version 300 es
in vec2 p; out vec2 uv;
void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

// a streak from b to a: a soft capsule whose ends add up to an even line with the next frame's streak
const SPARK_V = `#version 300 es
in vec4 ab; in float size; in vec3 rgb; in float front; out vec4 c; out vec2 q; out float len; uniform float least;
void main(){
  vec2 d = ab.xy - ab.zw; float l = length(d); vec2 t = l > .001 ? d / l : vec2(1., 0.), n = vec2(-t.y, t.x);
  float r = size * .5; l = max(l, least);
  vec2 k = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  q = vec2(mix(-r, l + r, k.x), mix(-r, r, k.y)); len = l / r;
  vec2 w = ab.zw + t * q.x + n * q.y; q /= r;
  c = vec4(rgb, front);
  gl_Position = vec4(w.x / 360. - 1., 1. - w.y / 640., 0., 1.);
}`;

const SPARK_F = `#version 300 es
precision highp float; in vec4 c; in vec2 q; in float len; out vec4 o;
void main(){
  float a = max(0., 1. - abs(q.y)); a *= a;
  a *= smoothstep(-1., 1., q.x) - smoothstep(-1., 1., q.x - len);
  // hardly moving: a round dot with the same amount of light
  if (len < .3) { a = max(0., 1. - length(q)); a *= a * len * 1.5; }
  o = vec4(c.rgb, max(c.r, max(c.g, c.b)) * c.a) * a;
}`;

const FADE_F = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D t; uniform vec3 k; uniform float cut;
void main(){ vec4 c = texture(t, uv + vec2(0., .00012)); o = max(c * vec4(k, k.g) - cut, 0.); }`;

const BLUR_F = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D t; uniform vec2 d;
void main(){
  vec3 c = texture(t, uv).rgb * .2270;
  c += (texture(t, uv + d * 1.385).rgb + texture(t, uv - d * 1.385).rgb) * .3162;
  c += (texture(t, uv + d * 3.231).rgb + texture(t, uv - d * 3.231).rgb) * .0703;
  o = vec4(c, 1.);
}`;

const NOISE = `
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }`;

const SMOKE_F = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D t, near; uniform float dt, time, wind, clear;
${NOISE}
void main(){
  vec2 curl = vec2(noise(uv * vec2(5., 9.) + time * .13), noise(uv * vec2(6., 8.) - time * .11 + 7.)) - .5;
  vec2 b = uv - (vec2(.006 + wind, .012) + curl * vec2(.06, .04)) * dt;
  vec2 e = vec2(1.2 / 144., 1.2 / 256.);
  float s = texture(t, b).r * .8 + .05 * (texture(t, b + vec2(e.x, 0.)).r + texture(t, b - vec2(e.x, 0.)).r + texture(t, b + vec2(0., e.y)).r + texture(t, b - vec2(0., e.y)).r);
  vec3 n = texture(near, uv).rgb;
  s = s * exp(-dt * .2) + min(dot(n, vec3(.33)), 1.2) * dt * 1.1;
  o = vec4(min(s, 1.6) * (1. - clear), 0., 0., 1.);
}`;

const SCENE_F = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D trail, near, wide, city, smoke;
uniform vec3 top, mid, low, amb; uniform float water, time, hush, stars;
${NOISE}
void main(){
  vec2 p = vec2(uv.x, 1. - uv.y);
  float h = clamp(p.y / water, 0., 1.);
  vec3 m = mid * 1.35;
  vec3 c = h < .55 ? mix(top, m, smoothstep(0., .55, h)) : mix(m, low * 1.6, smoothstep(.55, 1., h));
  vec2 g = p * vec2(108., 192.); float s = hash(floor(g));
  float dim = texture(smoke, uv).r;
  if (s > .986) c += vec3(.75, .82, 1.) * stars * (1. - h) * (1. - min(dim, .9)) * (.5 + .5 * sin(time * (1. + s * 3.) + s * 900.)) * smoothstep(.12 + fract(s * 977.) * .2, .05, length(fract(g) - .5)) * (.6 + 2.2 * step(.9985, s));
  vec4 t4 = texture(trail, uv);
  vec3 n = texture(near, uv).rgb, w = texture(wide, uv).rgb;
  // smoke: a grey veil that takes the colour of whatever burns near it
  float puff = noise(p * vec2(9., 16.) + vec2(time * .05, time * .09)) * .6 + noise(p * vec2(23., 41.) - vec2(time * .07, -time * .12)) * .4;
  float d = dim * (.35 + 1.3 * puff);
  c = mix(c, c * .7 + low * .22, min(d * .55, .7));
  c += (w * 1.9 + n * .5 + amb * .1) * d;
  c += w * .5 + amb * .02;
  c = c * (1. - hush * .6) + t4.rgb * 1.3 + n * .7;
  vec2 q = vec2(p.x, p.y / water), e = vec2(2. / 720., 2. / (water * 1280.));
  vec4 b = p.y < water ? texture(city, q) : vec4(0.);
  if (b.a > .003) {
    // roofs and walls that face the open sky catch the light
    float open = 3. - texture(city, q - vec2(0., e.y)).a * 1.6 - texture(city, q - vec2(e.x, 0.)).a * .7 - texture(city, q + vec2(e.x, 0.)).a * .7;
    vec3 lit = b.rgb * (1. - hush * .5 + dot(amb, vec3(.12))) + (w * .45 + n * .06 + amb * .035) * (.35 + .65 * (1. - smoothstep(.72, 1., h)));
    lit += (w * 1.5 + n * .3 + amb * .3) * clamp(open, 0., 1.) * b.a;
    float front = clamp(t4.a / (max(t4.r, max(t4.g, t4.b)) + .0001), 0., 1.);
    lit += t4.rgb * 1.3 * front + n * .7 * front;
    c = mix(c, lit, b.a);
  }
  o = vec4(c, 1.);
}`;

const FINAL_F = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D view, trail; uniform vec3 sea; uniform float water, time, rain; uniform vec4 waves[4]; uniform vec3 cam;
${NOISE}
vec3 look(vec2 p){ return texture(view, vec2(p.x, 1. - p.y)).rgb; }
void main(){
  vec2 p = (vec2(uv.x, 1. - uv.y) - .5 - cam.xy) / cam.z + .5; vec2 push = vec2(0.);
  for (int i = 0; i < 4; i++) {
    vec4 w = waves[i];
    if (w.w <= 0.) continue;
    vec2 d = (p - w.xy) * vec2(1., 1.7778); float l = length(d), e = (l - w.z) / .05;
    push += d / max(l, .001) * exp(-e * e) * w.w * vec2(1., .5625);
  }
  vec3 c;
  if (p.y < water) {
    vec2 r = clamp(p - push, vec2(0.), vec2(1., water - .001));
    c = dot(push, push) > 1e-8 ? vec3(look(r + push * .22).r, look(r).g, look(r - push * .22).b) : look(r);
  } else {
    float d = (p.y - water) / (1. - water);
    c = vec3(0.);
    for (int i = 0; i < 6; i++) {
      float f = float(i) / 5.;
      float rip = sin(p.y * 520. / (1. + d * 2.) - time * 2.1 + sin(p.x * 9. + time) * 2.) * .5 + noise(vec2(p.x * 14., p.y * 90. / (1. + d) - time * 1.4)) - .5;
      vec2 r = vec2(p.x + rip * (.004 + d * .022), water - (p.y - water) * (2.2 + f * 1.1) - .004 + rip * .012 * d);
      c += look(clamp(r, vec2(.001), vec2(.999, water - .002)));
    }
    c = mix(c / 6. * .9, sea, .2 + .28 * d) + sea * .15;
    float glint = smoothstep(.9, 1., noise(vec2(p.x * 40., p.y * 260. - time * 2.)));
    c += (vec3(1., .95, .9) * .03 + c * .9) * glint;
    c += texture(trail, vec2(p.x, 1. - p.y)).rgb * 1.3;
  }
  if (rain > 0.) {
    vec2 r = vec2(p.x * 70. + p.y * 9., p.y * 7. + time * 5.5);
    float drop = hash(floor(vec2(r.x, r.y + hash(vec2(floor(r.x), 3.)) * 9.)));
    c += (vec3(.5, .6, .75) * .11 + c * .35) * rain * step(.93, drop) * smoothstep(.5, 0., abs(fract(r.x) - .5));
  }
  // bright light burns towards white instead of clipping to a flat colour
  float over = max(0., max(c.r, max(c.g, c.b)) - 1.1);
  c += over * vec3(.13, .115, .1);
  // half per channel, half on brightness alone, so crowded fireworks keep their colour
  float peak = max(c.r, max(c.g, c.b));
  c = mix(1. - exp(-c * 1.25), c / max(peak, .0001) * (1. - exp(-peak * 1.25)), .4);
  c = mix(c, c * c * (3. - 2. * c), .4);
  vec2 v = p - .5; c *= 1. - dot(v, v) * .5;
  c += (hash(uv * 911. + fract(time)) - .5) * .014;
  o = vec4(c, 1.);
}`;

export function createRenderer(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const half = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');

  function program(vs, fs, names) {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    names.forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p);
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const { name } = gl.getActiveUniform(p, i);
      u[name.replace('[0]', '')] = gl.getUniformLocation(p, name);
    }
    return { p, u };
  }

  const smooth = () => { for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };
  const target = (w, h) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    if (half) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    smooth();
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { t, f, w, h };
  };

  let P, quad, sparkVao, sparkBuf, trail, spare, nearA, nearB, wideA, wideB, smoke, smoke2, view, cityTex;
  const data = new Float32Array((MAX + BEAMS) * STRIDE);
  function build() {
    const spark = ['ab', 'size', 'rgb', 'front'];
    P = { fade: program(QUAD, FADE_F, ['p']), blur: program(QUAD, BLUR_F, ['p']), smoke: program(QUAD, SMOKE_F, ['p']), scene: program(QUAD, SCENE_F, ['p']), final: program(QUAD, FINAL_F, ['p']), spark: program(SPARK_V, SPARK_F, spark) };
    quad = gl.createVertexArray();
    gl.bindVertexArray(quad);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    sparkVao = gl.createVertexArray();
    gl.bindVertexArray(sparkVao);
    sparkBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, sparkBuf);
    gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    for (const [i, n, at] of [[0, 4, 0], [1, 1, 16], [2, 3, 20], [3, 1, 32]]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, STRIDE * 4, at);
      gl.vertexAttribDivisor(i, 1);
    }
    trail = target(W, H);
    spare = target(W, H);
    nearA = target(W / 4, H / 4);
    nearB = target(W / 4, H / 4);
    wideA = target(W / 16, H / 16);
    wideB = target(W / 16, H / 16);
    smoke = target(144, 256);
    smoke2 = target(144, 256);
    view = null;
    cityTex = gl.createTexture();
    if (look.city) api.setCity(look);
  }

  const n = { count: 0, beams: 0 };
  const f = {};
  for (const k of ['x', 'y', 'px', 'py', 'vx', 'vy', 'life', 'max', 'size', 'r', 'g', 'b', 'drag', 'grav', 'flick', 'front', 'tail', 'split', 'rise']) f[k] = new Float32Array(MAX);
  const keys = Object.keys(f);
  let look = {}, wipe = 0;
  let waves = [];
  const waveData = new Float32Array(16);

  const pass = (prog, dst, bind) => {
    gl.useProgram(prog.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst ? dst.f : null);
    gl.viewport(0, 0, dst ? dst.w : canvas.width, dst ? dst.h : canvas.height);
    bind(prog.u);
    gl.bindVertexArray(quad);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const use = (unit, tex, loc) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(loc, unit);
  };
  const blur = (src, a, b) => {
    pass(P.blur, a, (u) => { use(0, src.t, u.t); gl.uniform2f(u.d, 1 / a.w, 0); });
    pass(P.blur, b, (u) => { use(0, a.t, u.t); gl.uniform2f(u.d, 0, 1 / a.h); });
  };

  const beams = new Float32Array(BEAMS * STRIDE);
  const api = {
    get count() { return n.count; },
    // colour is linear light and may go above 1
    // front: 1 draws over the buildings; tail: glitter dropped per second; split: 1 breaks into four, 2 pops into white crackle
    // rise: how fast it lights up after leaving, so sparks from one spot do not burn it white
    cap: MAX,
    spark(x, y, vx, vy, life, size, r, g, b, drag = 1.6, grav = 60, flick = 0, front = 0, tail = 0, split = 0, rise = 5) {
      if (n.count >= api.cap) return;
      const i = n.count++;
      f.x[i] = f.px[i] = x; f.y[i] = f.py[i] = y; f.vx[i] = vx; f.vy[i] = vy; f.life[i] = f.max[i] = life; f.size[i] = size;
      f.r[i] = r; f.g[i] = g; f.b[i] = b; f.drag[i] = drag; f.grav[i] = grav; f.flick[i] = flick; f.front[i] = front; f.tail[i] = tail; f.split[i] = split; f.rise[i] = rise;
    },
    // a line of light that lasts one frame; draw it again every frame to keep it burning
    beam(x0, y0, x1, y1, size, r, g, b, front = 1) {
      if (n.beams >= BEAMS) return;
      beams.set([x1, y1, x0, y0, size, r, g, b, front], n.beams++ * STRIDE);
    },
    // a ring of bent light that runs outwards from a big bang
    wave(x, y, power = 1) { waves = [...waves.slice(-3), { x: x / W, y: y / H, t: 0, power }]; },
    clear(air = true) { n.count = 0; waves = []; if (air) wipe = 1; },
    step(dt) {
      for (const w of waves) w.t += dt;
      waves = waves.filter((w) => w.t < 0.9);
      for (let i = 0; i < n.count; i++) {
        f.life[i] -= dt;
        const s = f.split[i];
        if (s && f.life[i] < f.max[i] * (s === 1 ? 0.5 : 0.12)) {
          const turn = Math.random() * 6.28;
          if (s === 1) for (let k = 0; k < 4; k++) { const a = turn + k * 1.571; api.spark(f.x[i], f.y[i], f.vx[i] * 0.3 + Math.cos(a) * 190, f.vy[i] * 0.3 + Math.sin(a) * 190, 0.75 + Math.random() * 0.2, f.size[i], f.r[i], f.g[i], f.b[i], 2.4, 70, 0, f.front[i], 14); }
          else for (let k = 0; k < 3; k++) { const a = turn + k * 2.1; api.spark(f.x[i], f.y[i], Math.cos(a) * 95, Math.sin(a) * 95, 0.18 + Math.random() * 0.3, 4.5, 1.5, 1.35, 1.05, 3, 60, 0.7, f.front[i]); }
          f.split[i] = 0;
          f.life[i] = 0;
        }
        if (f.life[i] <= 0) {
          const j = --n.count;
          for (const k of keys) f[k][i] = f[k][j];
          i--;
          continue;
        }
        const d = Math.exp(-f.drag[i] * dt);
        f.vx[i] *= d;
        f.vy[i] = f.vy[i] * d + f.grav[i] * dt;
        f.x[i] += f.vx[i] * dt;
        f.y[i] += f.vy[i] * dt;
        if (f.tail[i] && Math.random() < f.tail[i] * dt) api.spark(f.x[i], f.y[i], f.vx[i] * 0.12 + (Math.random() - 0.5) * 22, f.vy[i] * 0.12 + (Math.random() - 0.5) * 22, 0.35 + Math.random() * 0.6, 3.6, f.r[i] * 0.55 + 0.16, f.g[i] * 0.55 + 0.11, f.b[i] * 0.55 + 0.05, 1.5, 55, 0.55, f.front[i]);
      }
    },
    setCity(next) {
      look = next;
      gl.bindTexture(gl.TEXTURE_2D, cityTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, next.city);
      smooth();
    },
    // amb: the flash that lights the whole scene for a moment
    render(dt, time, hush, amb = [0, 0, 0], cam = { x: 0, y: 0, z: 1 }) {
      if (gl.isContextLost()) return;
      if (!view || view.w !== canvas.width || view.h !== canvas.height) {
        if (view) { gl.deleteTexture(view.t); gl.deleteFramebuffer(view.f); }
        view = target(canvas.width, canvas.height);
      }
      const rate = dt * 60;
      gl.disable(gl.BLEND);
      // trails cool from white-gold to ember as they die
      pass(P.fade, spare, (u) => { use(0, trail.t, u.t); const k = wipe ? 1e4 : look.fade ?? 3.5 + hush * 7; gl.uniform3f(u.k, Math.exp(-dt * (k - 0.35)), Math.exp(-dt * k), Math.exp(-dt * (k + 0.3))); gl.uniform1f(u.cut, 0.0012 * rate); });
      [trail, spare] = [spare, trail];
      let o = 0;
      for (let i = 0; i < n.count; i++) {
        const age = f.life[i] / f.max[i], lived = f.max[i] - f.life[i];
        let a = Math.min(1, age * 2) * Math.min(1, 0.04 + (lived * f.rise[i]) ** 1.5);
        const fl = f.flick[i];
        if (fl) a *= Math.random() < fl * (1.15 - age) ? 2.4 : 0.35;
        const hot = Math.max(0, 1 - lived * 3.6) * 0.55, l = Math.max(f.r[i], f.g[i], f.b[i]) * hot;
        data[o++] = f.x[i]; data[o++] = f.y[i]; data[o++] = f.px[i]; data[o++] = f.py[i];
        data[o++] = f.size[i] * (0.6 + 0.4 * age);
        data[o++] = (f.r[i] * (1 - hot) + l) * a; data[o++] = (f.g[i] * (1 - hot) + l * 0.95) * a; data[o++] = (f.b[i] * (1 - hot) + l * 0.85) * a;
        data[o++] = f.front[i];
        f.px[i] = f.x[i]; f.py[i] = f.y[i];
      }
      for (let i = 0, m = n.beams * STRIDE; i < m; i += STRIDE) {
        data.set(beams.subarray(i, i + STRIDE), o);
        for (let k = 5; k < 8; k++) data[o + k] *= rate;
        o += STRIDE;
      }
      const total = o / STRIDE;
      n.beams = 0;
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(P.spark.p);
      gl.uniform1f(P.spark.u.least, 0.7 * rate);
      gl.bindVertexArray(sparkVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, sparkBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, o);
      if (total) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, total);
      gl.disable(gl.BLEND);
      blur(trail, nearA, nearB);
      blur(nearB, wideA, wideB);
      blur(wideB, wideA, wideB);
      pass(P.smoke, smoke2, (u) => { use(0, smoke.t, u.t); use(1, nearB.t, u.near); gl.uniform1f(u.dt, dt); gl.uniform1f(u.time, time % 1000); gl.uniform1f(u.wind, look.wind ? 0.05 : 0); gl.uniform1f(u.clear, wipe); });
      [smoke, smoke2] = [smoke2, smoke];
      wipe = 0;
      pass(P.scene, view, (u) => {
        use(0, trail.t, u.trail);
        use(1, nearB.t, u.near);
        use(2, wideB.t, u.wide);
        use(3, cityTex, u.city);
        use(4, smoke.t, u.smoke);
        gl.uniform3fv(u.top, look.top);
        gl.uniform3fv(u.mid, look.mid);
        gl.uniform3fv(u.low, look.low);
        gl.uniform3fv(u.amb, amb);
        gl.uniform1f(u.water, look.water / H);
        gl.uniform1f(u.time, time % 1000);
        gl.uniform1f(u.hush, hush);
        gl.uniform1f(u.stars, look.stars ?? 1);
      });
      waveData.fill(0);
      waves.forEach((w, i) => { const k = w.t / 0.9; waveData.set([w.x, w.y, 0.04 + 0.85 * (1 - (1 - k) ** 2), 0.034 * w.power * (1 - k) ** 2], i * 4); });
      pass(P.final, null, (u) => {
        use(0, view.t, u.view);
        use(1, trail.t, u.trail);
        gl.uniform3fv(u.sea, look.sea);
        gl.uniform1f(u.water, look.water / H);
        gl.uniform1f(u.time, time % 1000);
        gl.uniform1f(u.rain, look.rain ?? 0);
        gl.uniform4fv(u.waves, waveData);
        gl.uniform3f(u.cam, cam.x / W, cam.y / H, cam.z);
      });
    },
  };
  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', build);
  build();
  return api;
}
