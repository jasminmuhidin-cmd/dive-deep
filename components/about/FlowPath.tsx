"use client";

import { useEffect, useRef } from "react";

/**
 * A stream of particles that flows down the whole page like water, with
 * ripples that occasionally ring out from it.
 *
 * The route is anchored to elements marked `data-flow="<name>"` inside the
 * parent `<main>`, so it follows the real layout at every screen size. The
 * route is sampled once on the CPU into a float texture (position + tangent
 * every few pixels). All motion (flow, turbulence, ripples, the pointer
 * pushing particles aside) happens in the vertex shader.
 */

type Pt = [number, number];
type Rect = { left: number; top: number; right: number; bottom: number; width: number; height: number };

const STEP = 3; // px between path samples
const TEX_W = 1024;
const RIPPLE_SLOTS = 4;
const RING_PER_SLOT = 420;
const RIPPLE_DURATION = 3.4; // seconds

// ── Route ─────────────────────────────────────────────────────────────────────

/** Document-space rects of every `[data-flow=name]` element, in DOM order. */
function rects(main: HTMLElement, name: string): Rect[] {
  const sy = window.scrollY;
  return Array.from(main.querySelectorAll<HTMLElement>(`[data-flow="${name}"]`)).map((el) => {
    const r = el.getBoundingClientRect();
    return { left: r.left, right: r.right, width: r.width, height: r.height, top: r.top + sy, bottom: r.bottom + sy };
  });
}

function buildRoute(main: HTMLElement): Pt[] | null {
  const sy = window.scrollY;
  const rect = (name: string): Rect | null => {
    const el = main.querySelector<HTMLElement>(`[data-flow="${name}"]`);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { left: r.left, right: r.right, width: r.width, height: r.height, top: r.top + sy, bottom: r.bottom + sy };
  };
  const intro = rect("intro");
  const about = rect("about");
  const hero = rect("hero");
  const intent = rect("intent");
  const exp = rect("experience");
  const invite = rect("invite");
  if (!intro || !about || !hero || !intent || !exp || !invite) return null;

  const W = window.innerWidth;
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const colW = Math.min(intro.width, 400);
  const pts: Pt[] = [];

  // Hero: drop out from under the opening line, down the left margin…
  const x0 = intro.left + colW * 0.2;
  pts.push([x0 + 6, intro.bottom + 24]);
  pts.push([x0 - 5, lerp(intro.bottom, about.top, 0.35)]);
  pts.push([x0 + 7, lerp(intro.bottom, about.top, 0.72)]);

  // …curl once around the "what Dive Deep is" paragraph…
  const r = Math.min(colW * 0.29, 96);
  const cx = intro.left + colW * 0.5;
  const cy = about.top + Math.min(about.height * 0.55, 56);
  pts.push([cx - r, cy - 0.25 * r]);
  pts.push([cx - 0.55 * r, cy + 0.85 * r]);
  pts.push([cx + 0.45 * r, cy + 0.92 * r]);
  pts.push([cx + r, cy + 0.05 * r]);
  pts.push([cx + 0.25 * r, cy - 0.95 * r]);
  pts.push([cx - 0.62 * r, cy - 0.5 * r]);
  pts.push([cx - 0.3 * r, cy + 0.65 * r]);
  pts.push([cx + 0.25 * r, cy + 1.55 * r]);

  // …then a long diagonal out of the hero to the right-hand side.
  pts.push([lerp(cx, W * 0.6, 0.5), lerp(cy + 1.55 * r, hero.bottom + 40, 0.5)]);
  pts.push([W * 0.62, hero.bottom + 40]);
  // Down the right-hand side, past the centred intent…
  pts.push([W * 0.8, intent.top + intent.height * 0.3]);
  pts.push([W * 0.84, intent.top + intent.height * 0.72]);

  // …then across to the left column and station to station: the stream curls
  // around each exhibit's heading, slips down the outer edge of its text and
  // crosses the gap to the next one, so the current visibly links all three.
  const plates = rects(main, "plate");
  const marks = rects(main, "mark");
  let last: Pt = [exp.left + exp.width * 0.06, exp.top + 48];
  pts.push(last);
  let prevBottom = -1;
  plates.forEach((p, i) => {
    const m = marks[i];
    if (!m) return;
    const mx = m.left + m.width / 2;
    const my = m.top + m.height / 2;
    const onLeft = mx < p.left + p.width / 2;
    const edge = onLeft ? Math.max(p.left - 36, 4) : Math.min(p.right + 36, W - 4);
    const r3 = Math.min(Math.max(m.height * 0.55, 28), 64);
    const dir = onLeft ? 1 : -1;

    if (prevBottom >= 0) pts.push([lerp(last[0], mx, 0.5), lerp(prevBottom, p.top, 0.5)]);
    pts.push([mx - dir * r3 * 0.4, m.top - 70]);
    // the eddy
    pts.push([mx - dir * r3, my - 0.3 * r3]);
    pts.push([mx - dir * 0.3 * r3, my + r3]);
    pts.push([mx + dir * r3, my + 0.1 * r3]);
    pts.push([mx + dir * 0.2 * r3, my - r3]);
    pts.push([mx - dir * 0.7 * r3, my - 0.1 * r3]);
    // and away down the outside edge
    pts.push([lerp(mx, edge, 0.6), my + r3 * 1.9]);
    pts.push([edge, lerp(my + r3 * 2, p.bottom, 0.5)]);
    last = [edge, p.bottom - 30];
    pts.push(last);
    prevBottom = p.bottom;
  });

  // Finally pool into the invitation button, arriving from the side so the
  // stream skirts the closing line rather than running through it.
  const ix = invite.left + invite.width / 2;
  const fromLeft = last[0] < ix;
  const sideX = fromLeft ? Math.max(invite.left - 110, 12) : Math.min(invite.right + 110, W - 12);
  pts.push([lerp(last[0], sideX, 0.3), Math.max(exp.bottom - 20, last[1] + 60)]);
  pts.push([sideX, invite.top - 36]);
  pts.push([fromLeft ? invite.left - 4 : invite.right + 4, invite.top + invite.height / 2]);
  return pts;
}

/** Centripetal Catmull–Rom through the points, then resampled by arc length. */
function samplePath(pts: Pt[]): { xy: Float32Array; tan: Float32Array; count: number; length: number } {
  const ext: Pt[] = [
    [2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1]],
    ...pts,
    [2 * pts[pts.length - 1][0] - pts[pts.length - 2][0], 2 * pts[pts.length - 1][1] - pts[pts.length - 2][1]],
  ];
  const dense: Pt[] = [];
  const knot = (a: Pt, b: Pt, t: number) => t + Math.max(Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1])), 1e-4);
  for (let i = 0; i < ext.length - 3; i++) {
    const [p0, p1, p2, p3] = [ext[i], ext[i + 1], ext[i + 2], ext[i + 3]];
    const t0 = 0, t1 = knot(p0, p1, t0), t2 = knot(p1, p2, t1), t3 = knot(p2, p3, t2);
    const n = Math.max(8, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 2));
    for (let j = 0; j < n; j++) {
      const t = t1 + ((t2 - t1) * j) / n;
      const pt: Pt = [0, 0];
      for (let k = 0; k < 2; k++) {
        const a1 = ((t1 - t) / (t1 - t0)) * p0[k] + ((t - t0) / (t1 - t0)) * p1[k];
        const a2 = ((t2 - t) / (t2 - t1)) * p1[k] + ((t - t1) / (t2 - t1)) * p2[k];
        const a3 = ((t3 - t) / (t3 - t2)) * p2[k] + ((t - t2) / (t3 - t2)) * p3[k];
        const b1 = ((t2 - t) / (t2 - t0)) * a1 + ((t - t0) / (t2 - t0)) * a2;
        const b2 = ((t3 - t) / (t3 - t1)) * a2 + ((t - t1) / (t3 - t1)) * a3;
        pt[k] = ((t2 - t) / (t2 - t1)) * b1 + ((t - t1) / (t2 - t1)) * b2;
      }
      dense.push(pt);
    }
  }
  dense.push(pts[pts.length - 1]);

  // resample at an even STEP so the shader can map arc length → sample index
  const out: Pt[] = [dense[0]];
  let carry = 0;
  for (let i = 1; i < dense.length; i++) {
    const a = dense[i - 1], b = dense[i];
    const seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let d = STEP - carry;
    while (d <= seg) {
      const t = d / seg;
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      d += STEP;
    }
    carry = seg - (d - STEP);
  }
  const count = out.length;
  const xy = new Float32Array(count * 2);
  const tan = new Float32Array(count * 2);
  out.forEach((p, i) => {
    xy[i * 2] = p[0];
    xy[i * 2 + 1] = p[1];
  });
  // smoothed tangents (central difference over a few samples)
  for (let i = 0; i < count; i++) {
    const a = out[Math.max(0, i - 3)], b = out[Math.min(count - 1, i + 3)];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    tan[i * 2] = dx / l;
    tan[i * 2 + 1] = dy / l;
  }
  return { xy, tan, count, length: (count - 1) * STEP };
}

// ── Shaders ───────────────────────────────────────────────────────────────────

const NOISE = /* glsl */ `
vec4 permute(vec4 x){ return mod(((x*34.0)+1.0)*x, 289.0); }
vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v){
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + 2.0 * C.xxx;
  vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;
  i = mod(i, 289.0);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 1.0/7.0;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}
`;

const VERT = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler2D;

in vec4 aSeed;   // x: start along path (0..1) / ring angle, y: lateral (≈gaussian), z,w: random
in float aKind;  // -1 = stream particle, 0..3 = ring particle for that ripple slot

uniform sampler2D uPath;   // rgba = x, y, tangent.x, tangent.y (document px)
uniform float uCount;      // samples in the path
uniform float uLen;        // path length in px
uniform float uTime;
uniform float uScroll;
uniform vec2 uView;        // viewport, css px
uniform float uDpr;
uniform vec4 uRipple[${RIPPLE_SLOTS}]; // x, y, start time, max radius
uniform vec3 uPointer;     // x, y (document px), strength 0..1

out float vAlpha;

${NOISE}

const float STEP = ${STEP.toFixed(1)};
const float DUR = ${RIPPLE_DURATION.toFixed(2)};

vec4 fetchPath(float s) {
  float f = clamp(s / STEP, 0.0, uCount - 1.001);
  int i = int(floor(f));
  vec4 a = texelFetch(uPath, ivec2(i % ${TEX_W}, i / ${TEX_W}), 0);
  vec4 b = texelFetch(uPath, ivec2((i + 1) % ${TEX_W}, (i + 1) / ${TEX_W}), 0);
  return mix(a, b, fract(f));
}

void main() {
  float r1 = aSeed.z;
  float r2 = aSeed.w;
  vec2 pos;
  float alpha;
  float size = 1.0 + 1.5 * r1 * r1 * r1;

  if (aKind < 0.0) {
    // ── the stream ──
    float speed = 30.0 + 22.0 * r1;
    float s = mod(aSeed.x * uLen + uTime * speed, uLen);
    vec4 p = fetchPath(s);
    vec2 T = normalize(p.zw);
    vec2 N = vec2(-T.y, T.x);
    pos = p.xy;

    // the stream swells and narrows as it moves
    float halfW = 13.0 + 8.0 * snoise(vec3(s * 0.004 - uTime * 0.12, 0.0, 3.1));
    halfW = max(halfW, 5.0);

    // coherent eddies: neighbouring particles drift together, like currents
    vec3 q = vec3(pos * 0.009, uTime * 0.16);
    float eddyN = snoise(q) * 7.0 + snoise(q * 2.3 + 11.0) * 2.5;
    float eddyT = snoise(q + vec3(17.0, 5.0, 0.0)) * 5.0;
    // and a tiny per-grain shimmer
    float shimmer = sin(uTime * (1.3 + r2 * 2.1) + r1 * 40.0) * 0.9;

    pos += N * (aSeed.y * halfW + eddyN + shimmer) + T * eddyT;

    alpha = 0.22 + 0.7 * pow(r2, 3.0);
    alpha *= 1.0 - 0.45 * min(abs(aSeed.y), 1.0);
    // grains bunch into drifting clumps and thin out between them
    alpha *= 0.45 + 0.9 * smoothstep(-0.5, 0.7, snoise(vec3(s * 0.018 - uTime * 0.45, aSeed.y * 0.6, 7.0)));
    // fade in at the source and out where it pools
    alpha *= smoothstep(0.0, 140.0, s) * (1.0 - smoothstep(uLen - 150.0, uLen, s));

    // ripples pass through the stream as a travelling wave
    for (int k = 0; k < ${RIPPLE_SLOTS}; k++) {
      vec4 rp = uRipple[k];
      float age = uTime - rp.z;
      if (age < 0.0 || age > DUR) continue;
      float t = age / DUR;
      float R = rp.w * (1.0 - pow(1.0 - t, 2.4));
      vec2 d = pos - rp.xy;
      float dist = length(d) + 1e-3;
      float band = exp(-pow((dist - R) / 12.0, 2.0));
      float fade = 1.0 - t;
      pos += (d / dist) * band * fade * 10.0;
      alpha += band * fade * 0.35;
    }

    // the pointer parts the water
    vec2 dp = pos - uPointer.xy;
    float pd = length(dp) + 1e-3;
    pos += (dp / pd) * exp(-pd * pd / 3600.0) * 22.0 * uPointer.z;
  } else {
    // ── ring particles: only visible while their ripple is alive ──
    vec4 rp = uRipple[int(aKind)];
    float age = uTime - rp.z;
    float ring = floor(r2 * 3.0);                 // up to three concentric rings
    float t = (age / DUR - ring * 0.13) / (1.0 - 0.26);
    if (t <= 0.0 || t >= 1.0) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      vAlpha = 0.0;
      return;
    }
    float R = rp.w * (1.0 - ring * 0.22) * (1.0 - pow(1.0 - t, 2.4));
    float a = aSeed.x * 6.2831853;
    float wobble = snoise(vec3(cos(a) * 1.5, sin(a) * 1.5, uTime * 0.6 + ring)) * 4.0;
    vec2 dir = vec2(cos(a), sin(a) * 0.86);
    pos = rp.xy + dir * (R + aSeed.y * 2.6 + wobble);
    alpha = (0.25 + 0.55 * r1) * smoothstep(0.0, 0.06, t) * pow(1.0 - t, 1.6) * (1.0 - ring * 0.25);
  }

  vec2 screen = vec2(pos.x, pos.y - uScroll);
  vec2 clip = screen / uView * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  gl_PointSize = size * uDpr;
  vAlpha = clamp(alpha, 0.0, 1.0);
}
`;

const FRAG = /* glsl */ `#version 300 es
precision mediump float;
in float vAlpha;
out vec4 outColor;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float a = smoothstep(0.5, 0.15, length(c)) * vAlpha;
  outColor = vec4(vec3(0.88, 0.94, 1.0) * a, a);
}
`;

// ── Component ─────────────────────────────────────────────────────────────────

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.error("[FlowPath]", gl.getShaderInfoLog(sh));
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

export default function FlowPath() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const main = canvas?.closest("main");
    if (!canvas || !main) return;
    const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return;

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error("[FlowPath]", gl.getProgramInfoLog(prog));
      return;
    }
    gl.useProgram(prog);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const loc = {
      path: u("uPath"),
      count: u("uCount"),
      len: u("uLen"),
      time: u("uTime"),
      scroll: u("uScroll"),
      view: u("uView"),
      dpr: u("uDpr"),
      ripple: u("uRipple"),
      pointer: u("uPointer"),
    };
    const aSeed = gl.getAttribLocation(prog, "aSeed");
    const aKind = gl.getAttribLocation(prog, "aKind");

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const seedBuf = gl.createBuffer();
    const kindBuf = gl.createBuffer();
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(loc.path, 0);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE); // additive: grains glow where they bunch up

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ripples = new Float32Array(RIPPLE_SLOTS * 4).fill(-100);
    let nextSlot = 0;
    let path: ReturnType<typeof samplePath> | null = null;
    let total = 0;
    let dpr = 1;

    const rand = () => Math.random();
    const gauss = () => (rand() + rand() + rand() + rand() - 2) * 0.62;

    const rebuild = () => {
      const pts = buildRoute(main);
      if (!pts) {
        path = null;
        return;
      }
      path = samplePath(pts);
      const rows = Math.ceil(path.count / TEX_W);
      const data = new Float32Array(TEX_W * rows * 4);
      for (let i = 0; i < path.count; i++) {
        data[i * 4] = path.xy[i * 2];
        data[i * 4 + 1] = path.xy[i * 2 + 1];
        data[i * 4 + 2] = path.tan[i * 2];
        data[i * 4 + 3] = path.tan[i * 2 + 1];
      }
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, TEX_W, rows, 0, gl.RGBA, gl.FLOAT, data);

      // particle density follows the length of the route
      const stream = Math.round(Math.min(Math.max(path.length * 4.2, 5000), 55000));
      const rings = RIPPLE_SLOTS * RING_PER_SLOT;
      total = stream + rings;
      const seeds = new Float32Array(total * 4);
      const kinds = new Float32Array(total);
      for (let i = 0; i < stream; i++) {
        let lat = gauss();
        if (rand() < 0.06) lat *= 2.4; // stray grains thrown off the edge
        seeds.set([(i + rand()) / stream, lat, rand(), rand()], i * 4);
        kinds[i] = -1;
      }
      for (let i = 0; i < rings; i++) {
        const j = stream + i;
        seeds.set([rand(), gauss(), rand(), rand()], j * 4);
        kinds[j] = Math.floor(i / RING_PER_SLOT);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, seedBuf);
      gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(aSeed);
      gl.vertexAttribPointer(aSeed, 4, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, kindBuf);
      gl.bufferData(gl.ARRAY_BUFFER, kinds, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(aKind);
      gl.vertexAttribPointer(aKind, 1, gl.FLOAT, false, 0, 0);
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const ripple = (x: number, y: number, radius: number, now: number) => {
      ripples.set([x, y, now, radius], nextSlot * 4);
      nextSlot = (nextSlot + 1) % RIPPLE_SLOTS;
    };

    // pick a spot on the stretch of the stream that's currently on screen
    const rippleOnScreen = (now: number) => {
      if (!path) return;
      const top = window.scrollY + window.innerHeight * 0.08;
      const bottom = window.scrollY + window.innerHeight * 0.92;
      const visible: number[] = [];
      for (let i = 40; i < path.count - 80; i += 4) {
        const y = path.xy[i * 2 + 1];
        if (y > top && y < bottom) visible.push(i);
      }
      if (!visible.length) return;
      const i = visible[Math.floor(rand() * visible.length)];
      ripple(path.xy[i * 2], path.xy[i * 2 + 1], 38 + rand() * 46, now);
    };

    // pointer: parts the stream, and sets off a ripple when it touches it
    const pointer = { x: -1e4, y: -1e4, strength: 0, lastRipple: 0 };
    const start = performance.now();
    const clock = () => ((performance.now() - start) / 1000) * (still ? 0.2 : 1);
    const onPointer = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY + window.scrollY;
      pointer.strength = 1;
      const now = clock();
      if (!path || still || now - pointer.lastRipple < 1.1) return;
      for (let i = 0; i < path.count; i += 2) {
        const dx = path.xy[i * 2] - pointer.x;
        const dy = path.xy[i * 2 + 1] - pointer.y;
        if (dx * dx + dy * dy < 22 * 22) {
          ripple(pointer.x, pointer.y, 46 + rand() * 30, now);
          pointer.lastRipple = now;
          break;
        }
      }
    };
    const onLeave = () => {
      pointer.strength = 0;
    };

    // each exhibit's numeral is a station on the current: it rings out once as it arrives
    const rung = new WeakSet<Element>();
    const stations = new IntersectionObserver(
      (entries) => {
        if (still) return;
        for (const e of entries) {
          if (!e.isIntersecting || rung.has(e.target)) continue;
          rung.add(e.target);
          const r = e.target.getBoundingClientRect();
          ripple(r.left + r.width / 2, r.top + r.height / 2 + window.scrollY, 120, clock());
        }
      },
      { threshold: 0.9 },
    );
    main.querySelectorAll('[data-flow="mark"]').forEach((el) => stations.observe(el));

    let raf = 0;
    let nextAuto = 1.2;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (!path) return;
      const now = clock();
      if (!still && now > nextAuto) {
        rippleOnScreen(now);
        nextAuto = now + 1.8 + rand() * 2.8;
      }
      pointer.strength *= 0.96;

      gl.uniform1f(loc.count, path.count);
      gl.uniform1f(loc.len, path.length);
      gl.uniform1f(loc.time, now);
      gl.uniform1f(loc.scroll, window.scrollY);
      gl.uniform2f(loc.view, window.innerWidth, window.innerHeight);
      gl.uniform1f(loc.dpr, dpr);
      gl.uniform4fv(loc.ripple, ripples);
      gl.uniform3f(loc.pointer, pointer.x, pointer.y, pointer.strength);
      gl.drawArrays(gl.POINTS, 0, total);
    };

    // The route depends on the layout, so rebuild whenever it may have moved.
    let pending = 0;
    const schedule = () => {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => {
        resize();
        rebuild();
      });
    };
    resize();
    rebuild();
    const ro = new ResizeObserver(schedule);
    ro.observe(main);
    window.addEventListener("resize", schedule);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    document.fonts?.ready.then(schedule);
    // text blocks rise into place on load; settle the route once they have
    const settle = window.setTimeout(schedule, 2200);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(pending);
      window.clearTimeout(settle);
      ro.disconnect();
      stations.disconnect();
      window.removeEventListener("resize", schedule);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerleave", onLeave);
      gl.deleteBuffer(seedBuf);
      gl.deleteBuffer(kindBuf);
      gl.deleteTexture(tex);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-[5] h-full w-full" />;
}
