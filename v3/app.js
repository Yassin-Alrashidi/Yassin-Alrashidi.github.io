/* Yassin Alrashidi — portfolio engine.
   Part 1: utils, scroll, chrome, plates. Part 2 (appended): WebGL. */

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- scroll ---------------- */
const S = { y: 0, target: 0, max: 0, smooth: !REDUCE };

function initScroll() {
  const measure = () => { S.max = Math.max(0, document.documentElement.scrollHeight - innerHeight); };
  measure();
  addEventListener('resize', measure, { passive: true });
  setTimeout(measure, 600); setTimeout(measure, 2000);

  addEventListener('wheel', e => {
    if (e.ctrlKey || !S.smooth) return;
    e.preventDefault();
    const d = e.deltaMode === 1 ? e.deltaY * 18 : e.deltaY;
    S.target = clamp(S.target + d, 0, S.max);
  }, { passive: false });

  addEventListener('scroll', () => {
    if (Math.abs(scrollY - S.y) > 2) { S.y = scrollY; S.target = scrollY; }
  }, { passive: true });

  addEventListener('keydown', e => { S.y = scrollY; S.target = scrollY; }, { passive: true });
}

function stepScroll() {
  if (S.smooth && Math.abs(S.target - S.y) > 0.4) {
    S.y += (S.target - S.y) * 0.5;
    if (Math.abs(S.target - S.y) < 0.4) S.y = S.target;
    window.scrollTo(0, S.y);
  } else if (!S.smooth) { S.y = scrollY; }
}

/* ---------------- chrome ---------------- */
const clockEl = $('#clock'), coordsEl = $('#coords'), pctEl = $('#pct'), railFill = $('#rail i');
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', hour12: false });
let mx = 0, my = 0, px = 0, py = 0;

addEventListener('pointermove', e => {
  mx = e.clientX; my = e.clientY;
  const r = e.target && e.target.closest ? e.target.closest('a') : null;
  document.body.style.cursor = r ? 'pointer' : 'default';
}, { passive: true });

function tickChrome() {
  px = lerp(px, mx, 0.35); py = lerp(py, my, 0.35);
  if (coordsEl) coordsEl.textContent = String(Math.round(px)).padStart(4, '0') + ' X ' + String(Math.round(py)).padStart(4, '0') + ' Y';
  const p = S.max > 0 ? clamp(scrollY / S.max, 0, 1) : 0;
  if (railFill) railFill.style.height = (p * 100).toFixed(2) + '%';
  if (pctEl) pctEl.textContent = String(Math.round(p * 100)).padStart(2, '0');
}
function tickClock() {
  if (!clockEl) return;
  const d = new Date();
  const off = -d.getTimezoneOffset();
  const tz = 'GMT' + (off >= 0 ? '+' : '-') + String(Math.floor(Math.abs(off) / 60)).padStart(1, '0');
  clockEl.textContent = 'GIZA, EGYPT · ' + tz + ' ' + fmt.format(d);
}
tickClock(); setInterval(tickClock, 20000);

/* ---------------- plates: 2D canvases used as textures ---------------- */
const PLATES = {
  crm: { bg: '#F3E7E4', fg: '#1A1113', ac: '#B3272D' },
  arcanum: { bg: '#111114', fg: '#F2F2EE', ac: '#8FA8FF' },
  shareh: { bg: '#F4F2EC', fg: '#14140F', ac: '#2C6E49' },
  alrawi: { bg: '#EDE3D2', fg: '#2A2018', ac: '#8A5A2B' },
  motioncade: { bg: '#DCE6EE', fg: '#12222E', ac: '#1F4E79' },
  shibuya: { bg: '#171719', fg: '#EAEAE6', ac: '#C4562F' },
  office: { bg: '#F1F0EA', fg: '#15150F', ac: '#3B3B8F' },
  ultron: { bg: '#0E0E10', fg: '#F2F2EE', ac: '#E0B341' },
  pledge: { bg: '#F7F1E3', fg: '#1A1A14', ac: '#2F4B7C' },
  namaste: { bg: '#C7643F', fg: '#F7EFE6', ac: '#2B1A12' },
  shadows: { bg: '#101010', fg: '#F4F4EF', ac: '#B3272D' },
  index: { bg: '#FBFAF4', fg: '#0B0B0A', ac: '#2340FF' },
  jjk: { bg: '#1B1420', fg: '#F2EFE6', ac: '#C9354A' }
};

function mkCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

/* every plate draws in a 1000 x H design space */
function drawPlate(name, W, H) {
  const c = mkCanvas(W, H);
  const x = c.getContext('2d');
  const P = PLATES[name] || PLATES.index;
  const k = H / 625;                     // scale factor from the 1000x625 reference box
  x.scale(W / 1000, H / 625);
  x.fillStyle = P.bg; x.fillRect(0, 0, 1000, 625);
  x.fillStyle = P.fg; x.strokeStyle = P.fg;
  const MONO = '600 13px "Geist Mono", monospace';
  const DISP = '700 100px "TikTok Sans", sans-serif';

  if (name === 'crm') {
    // dashboard: sidebar + rows
    x.fillStyle = 'rgba(26,17,19,.06)';
    rr(x, 70, 90, 150, 445, 10); x.fill();
    for (let i = 0; i < 6; i++) { x.fillStyle = i === 0 ? P.ac : 'rgba(26,17,19,.22)'; rr(x, 92, 118 + i * 34, i === 0 ? 106 : 84, 12, 6); x.fill(); }
    for (let i = 0; i < 4; i++) {
      x.fillStyle = 'rgba(26,17,19,.08)';
      rr(x, 258, 100 + i * 82, 672, 62, 8); x.fill();
      x.fillStyle = 'rgba(26,17,19,.30)';
      rr(x, 276, 122 + i * 82, 120 + (i % 3) * 60, 9, 4); x.fill();
      rr(x, 276, 140 + i * 82, 220 + (i % 2) * 90, 7, 3); x.fill();
      if (i === 1) { x.fillStyle = P.ac; x.beginPath(); x.arc(898, 131, 11, 0, 7); x.fill(); }
    }
    x.fillStyle = 'rgba(26,17,19,.42)'; x.font = MONO;
    x.fillText('ACCOUNTS · ATTENDANCE · TASKS · CHAT', 70, 585);
  }

  if (name === 'jjk') {
    x.strokeStyle = P.ac; x.lineWidth = 1.3;
    x.beginPath(); x.arc(500, 296, 172, 0, 7); x.stroke();
    x.beginPath(); x.arc(500, 296, 146, 0, 7); x.stroke();
    x.fillStyle = P.ac; x.beginPath(); x.arc(500, 296, 104, 0, 7); x.fill();
    x.fillStyle = P.bg; x.font = '700 66px "TikTok Sans", sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('JJK', 500, 300);
    x.fillStyle = P.fg; x.font = MONO; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    x.fillText('HAND CASTING · GODOT · VOICE', 70, 585);
  }

  if (name === 'arcanum') {
    x.strokeStyle = P.fg; x.lineWidth = 1.2; x.globalAlpha = .45;
    x.beginPath(); x.arc(500, 300, 190, 0, 7); x.stroke();
    x.globalAlpha = 1;
    x.font = '700 148px "TikTok Sans", sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.lineWidth = 2.4; x.strokeStyle = P.fg;
    x.strokeText('ARCANUM', 500, 300);
    x.fillStyle = P.ac; x.font = MONO; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    x.fillText('HAND TRACKING · GESTURE CASTING', 70, 585);
  }

  if (name === 'shareh') {
    x.fillStyle = 'rgba(20,20,15,.08)';
    for (let i = 0; i < 7; i++) rr(x, 70, 90 + i * 26, 150 - (i % 3) * 34, 10, 4), x.fill();
    x.fillStyle = 'rgba(20,20,15,.55)';
    for (let i = 0; i < 12; i++) {
      const w = [300, 420, 250, 360, 300, 200, 390, 260, 340, 220, 300, 180][i];
      rr(x, 280, 92 + i * 30, w, 8, 4); x.fill();
    }
    x.fillStyle = P.ac; x.fillRect(280, 92 + 3 * 30 - 4, 3, 16);
    x.font = MONO; x.fillStyle = P.ac;
    x.fillText('ONE REPORT · EVERY FILE · NO API KEY', 70, 585);
  }

  if (name === 'alrawi') {
    x.font = '700 190px "TikTok Sans", sans-serif'; x.fillStyle = P.ac; x.globalAlpha = .22;
    x.fillText('“', 60, 300); x.textAlign = 'right'; x.fillText('”', 940, 460);
    x.globalAlpha = 1; x.textAlign = 'left';
    x.fillStyle = P.fg;
    for (let i = 0; i < 5; i++) { rr(x, 210, 170 + i * 44, 520 - (i % 3) * 90, 11, 5); x.fill(); }
    x.fillStyle = P.ac; x.fillRect(210, 170 + 5 * 44, 60, 4);
    x.font = MONO; x.fillStyle = P.ac;
    x.fillText('ONE QUESTION AT A TIME · YOUR WORDS KEPT', 70, 585);
  }

  if (name === 'motioncade') {
    x.strokeStyle = P.fg; x.lineWidth = 2;
    rr(x, 150, 150, 190, 330, 18); x.stroke();
    rr(x, 560, 210, 300, 200, 10); x.stroke();
    x.beginPath(); x.moveTo(350, 315); x.lineTo(545, 315);
    x.setLineDash([7, 9]); x.stroke(); x.setLineDash([]);
    x.fillStyle = P.ac;
    x.beginPath(); x.arc(150 + 190, 315, 9, 0, 7); x.fill();
    x.beginPath(); x.arc(560, 315, 9, 0, 7); x.fill();
    x.font = MONO; x.fillStyle = P.ac;
    x.fillText('PHONE PAIRS OVER THE LOCAL NETWORK', 70, 585);
  }

  if (name === 'shibuya') {
    x.strokeStyle = 'rgba(234,234,230,.16)'; x.lineWidth = 1;
    for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(0, 60 + i * 62); x.lineTo(1000, 60 + i * 62); x.stroke(); }
    for (let i = 0; i < 13; i++) { x.beginPath(); x.moveTo(60 + i * 74, 0); x.lineTo(60 + i * 74, 625); x.stroke(); }
    x.strokeStyle = P.ac; x.lineWidth = 7;
    x.beginPath(); x.moveTo(0, 372); x.lineTo(1000, 300); x.stroke();
    x.fillStyle = P.ac;
    for (let i = 0; i < 26; i++) { const px2 = (i * 137) % 980, py2 = 70 + (i * 89) % 520; x.globalAlpha = .5; x.fillRect(px2, py2, 3, 3); }
    x.globalAlpha = 1;
    x.font = MONO; x.fillStyle = P.ac;
    x.fillText('SCANNED STREET · ONE CONTINUOUS WORLD', 70, 585);
  }

  if (name === 'office') {
    x.strokeStyle = 'rgba(21,21,15,.35)'; x.lineWidth = 1.5;
    const box = (cx, cy, w, h, fill) => { x.fillStyle = fill || 'rgba(21,21,15,.10)'; rr(x, cx - w / 2, cy - h / 2, w, h, 5); x.fill(); };
    x.beginPath(); x.moveTo(500, 190); x.lineTo(500, 250); x.stroke();
    x.beginPath(); x.moveTo(240, 250); x.lineTo(760, 250); x.stroke();
    [240, 500, 760].forEach(px2 => { x.beginPath(); x.moveTo(px2, 250); x.lineTo(px2, 300); x.stroke(); });
    box(500, 150, 210, 62, P.ac);
    box(240, 336, 190, 66); box(500, 336, 190, 66); box(760, 336, 190, 66);
    x.fillStyle = 'rgba(21,21,15,.28)';
    for (let i = 0; i < 3; i++) { rr(x, 190 + i * 260, 366, 90, 7, 3); x.fill(); }
    x.font = MONO; x.fillStyle = P.ac;
    x.fillText('MANAGER · EMPLOYEES · OUTPUT IN A FILE', 70, 585);
  }

  if (name === 'ultron') {
    x.strokeStyle = P.fg; x.lineWidth = 1.6; x.globalAlpha = .8;
    x.beginPath(); x.arc(500, 290, 132, 0, 7); x.stroke();
    x.globalAlpha = .3;
    x.beginPath(); x.arc(500, 290, 178, 0, 7); x.stroke();
    x.globalAlpha = 1;
    x.strokeStyle = P.ac; x.lineWidth = 2.2; x.beginPath();
    for (let i = 0; i <= 220; i++) {
      const px2 = 170 + i * 3;
      const a = Math.sin(i * 0.22) * Math.sin(i * 0.061) * 34 * Math.exp(-Math.pow((i - 110) / 90, 2));
      if (i === 0) x.moveTo(px2, 430 + a); else x.lineTo(px2, 430 + a);
    }
    x.stroke();
    x.fillStyle = P.ac; x.beginPath(); x.arc(500, 290, 6, 0, 7); x.fill();
    x.font = MONO; x.fillStyle = P.ac;
    x.fillText('A FACE AND A VOICE ON YOUR LAPTOP', 70, 585);
  }

  if (name === 'pledge') {
    for (let r2 = 0; r2 < 3; r2++) for (let c2 = 0; c2 < 4; c2++) {
      const i = r2 * 4 + c2;
      x.fillStyle = i === 6 ? P.ac : 'rgba(26,26,20,.09)';
      rr(x, 70 + c2 * 218, 90 + r2 * 158, 190, 134, 6); x.fill();
    }
    x.fillStyle = 'rgba(26,26,20,.30)';
    for (let c2 = 0; c2 < 4; c2++) { rr(x, 70 + c2 * 218, 236 + 0, 96, 8, 4); x.fill(); }
    x.font = MONO; x.fillStyle = P.ac;
    x.fillText('STATIONERY STORE · TWO PREVIEWS', 70, 585);
  }

  if (name === 'namaste') {
    for (let i = 0; i < 4; i++) {
      x.fillStyle = 'rgba(247,239,230,' + (0.12 + i * 0.07) + ')';
      x.fillRect(80 + i * 216, 110 + (i % 2) * 22, 190, 340);
      x.fillStyle = P.fg; x.globalAlpha = .5;
      rr(x, 108 + i * 216, 380 + (i % 2) * 22, 90, 9, 4); x.fill();
      x.globalAlpha = 1;
    }
    x.fillStyle = P.fg; x.font = MONO;
    x.fillText('CAROUSEL · AD · FINISHED FILES', 70, 585);
  }

  if (name === 'shadows') {
    x.font = '700 190px "TikTok Sans", sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.lineWidth = 2.6; x.strokeStyle = P.fg;
    x.strokeText('SHADOWS', 500, 300);
    x.fillStyle = P.ac; x.font = MONO; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    x.fillText('THE AGENCY SITE · IN DEVELOPMENT', 70, 585);
  }

  if (name === 'index') {
    x.font = MONO; x.fillStyle = 'rgba(11,11,10,.55)';
    const names = ['ARCANUM', 'ASCENT', 'SHADOWS CRM', 'SHAREH', 'AL-RAWI', 'MOTIONCADE', 'SHIBUYA', 'OFFICE BRAIN', 'ULTRON', 'PLEDGE', 'NAMASTÉ', 'SHADOWS'];
    for (let i = 0; i < 12; i++) {
      const y = 78 + i * 40;
      x.fillStyle = 'rgba(11,11,10,.28)';
      x.fillText(String(i + 1).padStart(2, '0'), 70, y);
      x.fillStyle = P.fg;
      x.fillText(names[i], 130, y);
      x.fillStyle = 'rgba(11,11,10,.18)';
      x.fillRect(70, y + 12, 860, 1);
    }
    x.fillStyle = P.ac; x.fillRect(70, 78 + 11 * 40 + 12, 860, 1);
  }

  // faint grid over every plate keeps them in the system
  x.globalAlpha = 0.06; x.strokeStyle = P.fg; x.lineWidth = 1;
  for (let i = 1; i < 12; i++) { x.beginPath(); x.moveTo(i * 1000 / 12, 0); x.lineTo(i * 1000 / 12, 625); x.stroke(); }
  x.globalAlpha = 1;
  return c;
}

function plateSize(ratio) {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const mobile = innerWidth < 900;
  const base = ratio === 1.6 ? 1000 : ratio === 1 ? 780 : 720;
  const w = Math.round(base * (mobile ? 0.62 : 1) * Math.min(dpr, 1.5));
  return [w, Math.round(w / ratio)];
}

/* =======================================================================
   Part 2: WebGL
   ======================================================================= */
const canvas = $('#gl');
const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', depth: true });
let VW = innerWidth, VH = innerHeight, DPR = Math.min(devicePixelRatio || 1, 2);

function shader(type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s), src);
  return s;
}
function program(vs, fs) {
  const p = gl.createProgram();
  gl.attachShader(p, shader(gl.VERTEX_SHADER, vs));
  gl.attachShader(p, shader(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.warn(gl.getProgramInfoLog(p));
  const u = {}, a = {};
  const nu = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < nu; i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); }
  const na = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES);
  for (let i = 0; i < na; i++) { const n = gl.getActiveAttrib(p, i).name; a[n] = gl.getAttribLocation(p, n); }
  return { p, u, a };
}

/* ---------- 1. textured quad ---------- */
const QUAD = program(`#version 300 es
in vec2 a_p; in vec2 a_uv;
uniform vec4 u_rect; uniform vec2 u_vp;
out vec2 v_uv;
void main(){
  vec2 p = vec2(u_rect.x + a_p.x * u_rect.z, u_rect.y + a_p.y * u_rect.w);
  v_uv = a_uv;
  gl_Position = vec4(p.x / u_vp.x * 2.0 - 1.0, 1.0 - p.y / u_vp.y * 2.0, 0.0, 1.0);
}`, `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_tex; uniform float u_ta; uniform float u_ra; uniform float u_alpha;
out vec4 o;
void main(){
  vec2 uv = v_uv;
  if (u_ra > u_ta) uv.y = (uv.y - 0.5) * (u_ta / u_ra) + 0.5;
  else uv.x = (uv.x - 0.5) * (u_ra / u_ta) + 0.5;
  o = texture(u_tex, uv) * u_alpha;
}`);
const quadBuf = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0,0,0,0, 1,0,1,0, 0,1,0,1, 1,1,1,1]), gl.STATIC_DRAW);

/* ---------- 2. chrome word ---------- */
const CHROME = program(`#version 300 es
in vec2 a_p;
uniform vec4 u_rect; uniform vec2 u_vp;
out vec2 v_uv;
void main(){
  v_uv = a_p;
  vec2 p = vec2(u_rect.x + a_p.x * u_rect.z, u_rect.y + a_p.y * u_rect.w);
  gl_Position = vec4(p.x / u_vp.x * 2.0 - 1.0, 1.0 - p.y / u_vp.y * 2.0, 0.0, 1.0);
}`, `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_tex;
uniform vec2 u_shift; uniform float u_alpha;
out vec4 o;

vec3 chrome(vec3 n, vec3 v, float h){
  float y = n.y;
  float e = 0.11;
  e += 0.89 * (smoothstep(-0.05, 0.05, y) - smoothstep(0.15, 0.40, y));
  e += 0.46 * smoothstep(0.42, 0.88, y);
  vec3 c = vec3(e);
  c = mix(vec3(0.055, 0.055, 0.065), c, smoothstep(-0.38, -0.03, y));
  c *= mix(vec3(0.86, 0.92, 1.0), vec3(1.0), smoothstep(-0.85, 0.25, n.x));
  vec3 L = normalize(vec3(-0.30, 0.55, 0.78));
  c += vec3(1.0) * pow(max(dot(reflect(-v, n), L), 0.0), 150.0) * 2.6;
  c *= mix(0.34, 1.0, smoothstep(0.10, 0.90, h));
  return c;
}
void main(){
  vec4 t = texture(u_tex, v_uv + u_shift);
  if (t.a < 0.02) discard;
  float h = t.b;
  float nx = t.r * 2.0 - 1.0, ny = t.g * 2.0 - 1.0;
  float nz = sqrt(max(0.001, 1.0 - nx * nx - ny * ny));
  vec3 n = vec3(nx, ny, nz);
  // slight cylindrical bend so the reflection sweeps across the word
  n = normalize(n + vec3((v_uv.x - 0.5) * 0.78, (v_uv.y - 0.5) * 0.20 + 0.06, 0.0));
  vec3 v = normalize(vec3((v_uv.x - 0.5) * 0.5, (v_uv.y - 0.5) * 0.5, 1.0));
  vec3 c = chrome(n, v, h);
  o = vec4(c, t.a * u_alpha);
}`);

/* ---------- 3. point cloud ---------- */
const POINTS = program(`#version 300 es
in vec3 a_seed;
uniform mat4 u_proj; uniform mat4 u_view;
uniform float u_p, u_time, u_dpr, u_h, u_w;
uniform vec2 u_mouse;
out float v_d;

vec3 scatter(vec3 s){
  vec3 v = (s - 0.5) * vec3(19.0, 11.0, 15.0);
  float r = length(v / vec3(9.5, 5.5, 7.5));
  v *= mix(0.45, 1.30, smoothstep(0.0, 1.10, r));
  return v;
}
vec3 solid(vec3 s){
  float f = floor(s.x * 6.0);
  vec2 uv = vec2(fract(s.y * 6.0), fract(s.z * 6.0)) - 0.5;
  vec3 h = vec3(4.3, 6.1, 2.7);
  if (f < 1.0) return vec3( h.x, uv.x * 2.0 * h.y, uv.y * 2.0 * h.z);
  if (f < 2.0) return vec3(-h.x, uv.x * 2.0 * h.y, uv.y * 2.0 * h.z);
  if (f < 3.0) return vec3(uv.x * 2.0 * h.x,  h.y, uv.y * 2.0 * h.z);
  if (f < 4.0) return vec3(uv.x * 2.0 * h.x, -h.y, uv.y * 2.0 * h.z);
  if (f < 5.0) return vec3(uv.x * 2.0 * h.x, uv.y * 2.0 * h.y,  h.z);
  return vec3(uv.x * 2.0 * h.x, uv.y * 2.0 * h.y, -h.z);
}
vec3 burst(vec3 s){
  vec3 d = normalize(s - 0.5 + 0.0001);
  float r = 6.0 + 13.0 * pow(fract(s.x * 13.7), 2.2);
  return d * r;
}
vec3 lattice(vec3 s){
  vec3 n = vec3(15.0, 9.0, 15.0);
  vec3 p = s - 0.5;
  p.y = (floor(s.y * n.y) + 0.5) / n.y - 0.5;
  p.z = (floor(s.z * n.z) + 0.5) / n.z - 0.5;
  vec3 j = fract(s * vec3(89.0, 61.0, 43.0)) - 0.5;
  p += j * vec3(0.16 / n.x, 0.10 / n.y, 0.10 / n.z);
  return p * vec3(21.0, 13.0, 21.0);
}
vec3 at(float i, vec3 s){
  if (i < 0.5) return scatter(s);
  if (i < 1.5) return solid(s);
  if (i < 2.5) return burst(s);
  return lattice(s);
}
mat3 rotY(float a){ float c = cos(a), s = sin(a); return mat3(c,0.0,-s, 0.0,1.0,0.0, s,0.0,c); }
mat3 rotX(float a){ float c = cos(a), s = sin(a); return mat3(1.0,0.0,0.0, 0.0,c,s, 0.0,-s,c); }

void main(){
  float p = clamp(u_p, 0.0, 3.0);
  float f = floor(p);
  float k = fract(p);
  vec3 a = at(f, a_seed);
  vec3 b = at(f + 1.0, a_seed);
  float st = clamp((k - a_seed.y * 0.32) / 0.68, 0.0, 1.0);
  st = st * st * (3.0 - 2.0 * st);
  vec3 pos = mix(a, b, st);
  pos += vec3(sin(u_time * 0.42 + a_seed.z * 6.283), cos(u_time * 0.33 + a_seed.x * 6.283), sin(u_time * 0.29 + a_seed.y * 6.283)) * 0.16;
  mat3 R = rotY(u_time * 0.045 + u_mouse.x * 0.55) * rotX(-0.12 + u_mouse.y * 0.22);
  pos = R * pos;
  vec4 mv = u_view * vec4(pos, 1.0);
  v_d = -mv.z;
  gl_Position = u_proj * mv;
  gl_PointSize = clamp((1.0 / max(v_d, 0.2)) * u_h * 0.042 * u_dpr, 1.0, 3.0);
}`, `#version 300 es
precision highp float;
in float v_d;
out vec4 o;
void main(){
  vec2 q = gl_PointCoord - 0.5;
  float r = length(q);
  if (r > 0.5) discard;
  float a = smoothstep(0.5, 0.12, r);
  float fog = smoothstep(70.0, 14.0, v_d);
  vec3 c = mix(vec3(0.38, 0.40, 0.46), vec3(0.97, 0.975, 0.99), fog);
  o = vec4(c, a * 0.95);
}`);

/* ---------- 4. cursor arrow ---------- */
const MAT = program(`#version 300 es
in vec3 a_p; in vec3 a_n;
uniform mat4 u_proj; uniform mat4 u_view; uniform mat4 u_model;
out vec3 v_n;
void main(){
  v_n = normalize(mat3(u_model) * a_n);
  gl_Position = u_proj * u_view * u_model * vec4(a_p, 1.0);
}`, `#version 300 es
precision highp float;
in vec3 v_n;
uniform float u_alpha;
out vec4 o;
void main(){
  vec3 n = normalize(v_n);
  float t = n.y * 0.5 + 0.5;
  vec3 c = mix(vec3(0.05,0.05,0.06), vec3(0.90,0.94,1.0), smoothstep(0.42,0.62,t));
  c += vec3(1.0) * exp(-pow((t - 0.66) * 9.0, 2.0)) * 1.1;
  c += vec3(1.0) * pow(max(n.z, 0.0), 6.0) * 0.9;
  c = mix(c, vec3(0.45,0.60,1.0), pow(1.0 - max(n.z,0.0), 3.0) * 0.45);
  o = vec4(c, u_alpha);
}`);

/* ---------- math ---------- */
function persp(fovy, aspect, near, far) {
  const f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
  return new Float32Array([f / aspect,0,0,0, 0,f,0,0, 0,0,(far+near)*nf,-1, 0,0,2*far*near*nf,0]);
}
function lookAt(eye, center, up) {
  let zx = eye[0]-center[0], zy = eye[1]-center[1], zz = eye[2]-center[2];
  let l = Math.hypot(zx,zy,zz); zx/=l; zy/=l; zz/=l;
  let xx = up[1]*zz - up[2]*zy, xy = up[2]*zx - up[0]*zz, xz = up[0]*zy - up[1]*zx;
  l = Math.hypot(xx,xy,xz) || 1; xx/=l; xy/=l; xz/=l;
  const yx = zy*xz - zz*xy, yy = zz*xx - zx*xz, yz = zx*xy - zy*xx;
  return new Float32Array([xx,yx,zx,0, xy,yy,zy,0, xz,yz,zz,0,
    -(xx*eye[0]+xy*eye[1]+xz*eye[2]), -(yx*eye[0]+yy*eye[1]+yz*eye[2]), -(zx*eye[0]+zy*eye[1]+zz*eye[2]), 1]);
}
function mul(a, b) {
  const o = new Float32Array(16);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    let s = 0; for (let k = 0; k < 4; k++) s += a[k*4+j] * b[i*4+k];
    o[i*4+j] = s;
  }
  return o;
}

/* ---------- textures ---------- */
function texFromCanvas(c, flip) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flip !== false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return { t, w: c.width, h: c.height };
}

/* chrome word: mask -> normal map */
function chromeWordTexture(word) {
  const W = 1400, H = 420;
  const c = mkCanvas(W, H), x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#fff';
  x.font = '700 300px "TikTok Sans", sans-serif';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(word, W / 2, H / 2 + 10);
  const img = x.getImageData(0, 0, W, H).data;
  const m = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) m[i] = img[i*4] > 127 ? 1 : 0;
  // two-pass chamfer distance inside the glyphs
  const d = new Float32Array(W * H);
  const BIG = 1e6;
  for (let i = 0; i < W * H; i++) d[i] = m[i] ? BIG : 0;
  const d1 = 1, d2 = 1.4142;
  for (let y = 1; y < H; y++) for (let xx = 1; xx < W - 1; xx++) {
    const i = y * W + xx; if (!m[i]) continue;
    d[i] = Math.min(d[i], d[i-1] + d1, d[i-W] + d1, d[i-W-1] + d2, d[i-W+1] + d2);
  }
  for (let y = H - 2; y >= 0; y--) for (let xx = W - 2; xx >= 1; xx--) {
    const i = y * W + xx; if (!m[i]) continue;
    d[i] = Math.min(d[i], d[i+1] + d1, d[i+W] + d1, d[i+W+1] + d2, d[i+W-1] + d2);
  }
  const out = new Uint8Array(W * H * 4);
  const R = 13;
  const hOf = (dd) => Math.pow(Math.max(0, 1 - Math.pow((R - dd) / R, 2)), 0.45);
  for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) {
    const i = y * W + xx, o4 = i * 4;
    const inside = m[i];
    const dist = Math.min(d[i], R);
    const hgt = inside ? hOf(dist) : 0;
    const hAt = (px, py) => {
      px = clamp(px, 0, W - 1); py = clamp(py, 0, H - 1);
      const j2 = py * W + px; if (!m[j2]) return 0;
      return hOf(Math.min(d[j2], R));
    };
    let nx = (hAt(xx - 2, y) - hAt(xx + 2, y)) * 0.55;
    let ny = (hAt(xx, y - 2) - hAt(xx, y + 2)) * 0.55;
    const l = Math.hypot(nx, ny, 1) || 1;
    out[o4]     = Math.round((nx / l * 0.5 + 0.5) * 255);
    out[o4 + 1] = Math.round((ny / l * 0.5 + 0.5) * 255);
    out[o4 + 2] = Math.round(clamp(hgt, 0, 1) * 255);
    out[o4 + 3] = inside ? Math.round(clamp(dist + 0.5, 0, 1) * 255) : 0;
  }
  const tc = mkCanvas(W, H);
  tc.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(out), W, H), 0, 0);
  return texFromCanvas(tc, false);
}

/* ---------- point buffer ---------- */
const N_POINTS = innerWidth < 900 ? 42000 : 90000;
const seedBuf = gl.createBuffer();
{
  const s = new Float32Array(N_POINTS * 3);
  for (let i = 0; i < N_POINTS * 3; i++) s[i] = Math.random();
  gl.bindBuffer(gl.ARRAY_BUFFER, seedBuf);
  gl.bufferData(gl.ARRAY_BUFFER, s, gl.STATIC_DRAW);
}

/* ---------- cursor mesh (extruded arrow) ---------- */
const cursorMesh = (() => {
  const poly = [[0,0],[0,17],[4.2,13.2],[6.8,19],[9.4,17.9],[6.9,12.3],[12,12.3]];
  const cx = 5, cy = 9;
  const P = poly.map(([x, y]) => [(x - cx) / 20, -(y - cy) / 20]);
  // ear clipping
  const idx = P.map((_, i) => i);
  const area = a => { let s = 0; for (let i = 0; i < a.length; i++) { const p = P[a[i]], q = P[a[(i+1)%a.length]]; s += p[0]*q[1] - q[0]*p[1]; } return s; };
  if (area(idx) < 0) idx.reverse();
  const tris = [];
  let guard = 0;
  while (idx.length > 3 && guard++ < 200) {
    let clipped = false;
    for (let i = 0; i < idx.length; i++) {
      const a = idx[(i + idx.length - 1) % idx.length], b = idx[i], c = idx[(i+1) % idx.length];
      const A = P[a], B = P[b], C = P[c];
      const cross = (B[0]-A[0])*(C[1]-A[1]) - (B[1]-A[1])*(C[0]-A[0]);
      if (cross <= 0) continue;
      let inside = false;
      for (const j of idx) {
        if (j === a || j === b || j === c) continue;
        const Q = P[j];
        const s1 = (B[0]-A[0])*(Q[1]-A[1]) - (B[1]-A[1])*(Q[0]-A[0]);
        const s2 = (C[0]-B[0])*(Q[1]-B[1]) - (C[1]-B[1])*(Q[0]-B[0]);
        const s3 = (A[0]-C[0])*(Q[1]-C[1]) - (A[1]-C[1])*(Q[0]-C[0]);
        if (s1 >= 0 && s2 >= 0 && s3 >= 0) { inside = true; break; }
      }
      if (inside) continue;
      tris.push([a, b, c]);
      idx.splice(i, 1); clipped = true; break;
    }
    if (!clipped) break;
  }
  if (idx.length === 3) tris.push([idx[0], idx[1], idx[2]]);
  const Z = 0.16;
  const verts = [], norms = [];
  const push = (p, n) => { verts.push(p[0], p[1], p[2]); norms.push(n[0], n[1], n[2]); };
  for (const [a, b, c] of tris) {
    push([P[a][0], P[a][1], Z], [0,0,1]); push([P[b][0], P[b][1], Z], [0,0,1]); push([P[c][0], P[c][1], Z], [0,0,1]);
    push([P[a][0], P[a][1], -Z], [0,0,-1]); push([P[c][0], P[c][1], -Z], [0,0,-1]); push([P[b][0], P[b][1], -Z], [0,0,-1]);
  }
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i+1) % P.length];
    const nx = b[1]-a[1], ny = -(b[0]-a[0]);
    const l = Math.hypot(nx, ny) || 1;
    const n = [nx/l, ny/l, 0];
    push([a[0],a[1],Z], n); push([b[0],b[1],Z], n); push([b[0],b[1],-Z], n);
    push([a[0],a[1],Z], n); push([b[0],b[1],-Z], n); push([a[0],a[1],-Z], n);
  }
  const vb = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
  const nb = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, nb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(norms), gl.STATIC_DRAW);
  return { vb, nb, count: verts.length / 3 };
})();

/* =======================================================================
   Part 3: boot + loop
   ======================================================================= */
function ortho(l, r, b, t, n, f) {
  return new Float32Array([2/(r-l),0,0,0, 0,2/(t-b),0,0, 0,0,-2/(f-n),0, -(r+l)/(r-l), -(t+b)/(t-b), -(f+n)/(f-n), 1]);
}
function translate(x, y, z) { return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1]); }
function scaleM(s) { return new Float32Array([s,0,0,0, 0,s,0,0, 0,0,s,0, 0,0,0,1]); }
function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]); }
function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]); }

let tiles = [];
let chromeTex = null;
let ascentTex = null;
let portraitEl = null, portraitInit = false, hdrEl = null, barEl = null, lastY = 0, vh0 = innerHeight;
let closingEl = null, heroEl = null;

// one statement per beat: hold, then move to the next cloud state inside the beat
function cloudP(p) {
  const b = clamp(p, 0, 1) * 4;
  const i = Math.floor(b), ph = b - i;
  const s = ph <= 0.15 ? 0 : ph >= 0.85 ? 1 : (ph - 0.15) / 0.7;
  const e = s * s * (3 - 2 * s);
  return clamp(i - 1 + e, 0, 3);
}
let darkness = 0;
let ready = false;

function loadImage(src) {
  return new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
}

function ascentFallback() {
  const c = mkCanvas(1000, 625), x = c.getContext('2d');
  x.fillStyle = '#050505'; x.fillRect(0, 0, 1000, 625);
  x.fillStyle = '#F4F4EF'; x.font = '700 150px "TikTok Sans", sans-serif';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('ASCENT', 500, 300);
  return c;
}

async function boot() {
  const bar = $('#loader .lb');
  const setBar = v => { if (bar) bar.style.setProperty('transform', 'scaleX(' + v + ')'), bar.style.transform = 'scaleX(' + v + ')'; };
  setBar(0.15);

  await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]);
  setBar(0.45);

  // tiles
  tiles = $$('.tile').map(el => {
    const frame = el.querySelector('.frame');
    const ratio = parseFloat(el.dataset.ratio) || 1.6;
    const name = el.dataset.plate;
    const [w, h] = plateSize(ratio);
    const tex = null; // tiles are DOM now: screenshots and type plates
    return { el, frame, ratio, name, tex };
  });

  setBar(0.75);

  chromeTex = chromeWordTexture('YASSIN');

  hdrEl = $('#hdr'); barEl = $('#bar'); vh0 = innerHeight;
  closingEl = $('#closing');
  portraitEl = $('#portrait');
  heroEl = $('#top');
  resize();
  ready = true;
  requestAnimationFrame(frame);

  setBar(1);
  setTimeout(() => { const l = $('#loader'); if (l) { l.classList.add('done'); setTimeout(() => l.remove(), 700); } }, 220);

  if (matchMedia('(pointer:fine)').matches) document.body.classList.add('nocursor');
}

function resize() {
  VW = innerWidth; VH = innerHeight;
  DPR = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(VW * DPR);
  canvas.height = Math.round(VH * DPR);
  canvas.style.width = VW + 'px';
  canvas.style.height = VH + 'px';
  gl.viewport(0, 0, canvas.width, canvas.height);
  S.max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
}
addEventListener('resize', () => { clearTimeout(window.__rz); window.__rz = setTimeout(resize, 120); });

const PAPER = [0.984, 0.980, 0.957];
const NIGHT = [0.031, 0.031, 0.039];
let stEls = [], stIdx = -1;
let t0 = performance.now();

function frame(now) {
  const time = (now - t0) / 1000;
  stepScroll();
  tickChrome();

  if (barEl) {
    const docH = document.documentElement.scrollHeight;
    const show = scrollY < vh0 * 0.85 || scrollY + vh0 > docH - vh0 * 0.85;
    barEl.style.opacity = show ? '1' : '0';
  }
  if (hdrEl) {
    const dir = scrollY > lastY ? 1 : -1;
    if (scrollY !== lastY) {
      hdrEl.classList.toggle('hide', scrollY > vh0 * 0.9 && dir > 0);
      lastY = scrollY;
    }
  }

  if (!portraitInit) {
    const pr = $('#portrait');
    if (pr) {
      const img = $('#pf-img');
      $$('#portrait .sig path').forEach(p => { try { p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + 6); } catch (e) {} });
      if (img) {
        const ok = () => { if (img.naturalWidth > 4) pr.classList.add('has-img'); };
        if (img.complete) ok(); else img.addEventListener('load', ok);
        img.addEventListener('error', () => { img.style.display = 'none'; });
      }
      portraitInit = true;
    }
  }
  if (portraitEl && !portraitEl.classList.contains('in')) {
    const pr = portraitEl.getBoundingClientRect();
    if (pr.top < innerHeight * 0.78) portraitEl.classList.add('in');
  }

  if (!ready) { requestAnimationFrame(frame); return; }

  // --- section state
  const vh = innerHeight;
  let dark = 0, prog = 0;
  if (closingEl) {
    const r = closingEl.getBoundingClientRect();
    const span = Math.max(1, r.height - vh);
    prog = clamp(-r.top / span, 0, 1);
    const enter = clamp((vh - r.top) / (vh * 0.8), 0, 1);
    const exit = clamp((r.bottom - vh * 0.2) / (vh * 0.6), 0, 1);
    dark = Math.min(enter, exit);
    if (stEls.length === 0) stEls = $$('.st');
    const idx = clamp(Math.floor(prog * 3.999), 0, 3);
    if (idx !== stIdx) { stIdx = idx; stEls.forEach((e, i) => e.classList.toggle('on', i === idx)); }
  }
  darkness = dark;
  document.body.classList.toggle('dark', dark > 0.5);

  // --- clear
  const bg = [
    lerp(PAPER[0], NIGHT[0], dark),
    lerp(PAPER[1], NIGHT[1], dark),
    lerp(PAPER[2], NIGHT[2], dark)
  ];
  gl.clearColor(bg[0], bg[1], bg[2], 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.DEPTH_TEST);

  // --- tiles
  gl.useProgram(QUAD.p);
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
  gl.enableVertexAttribArray(QUAD.a.a_p);
  gl.vertexAttribPointer(QUAD.a.a_p, 2, gl.FLOAT, false, 16, 0);
  gl.enableVertexAttribArray(QUAD.a.a_uv);
  gl.vertexAttribPointer(QUAD.a.a_uv, 2, gl.FLOAT, false, 16, 8);
  gl.uniform2f(QUAD.u.u_vp, VW, VH);
  gl.uniform1f(QUAD.u.u_alpha, 1);
  gl.uniform1i(QUAD.u.u_tex, 0);
  gl.activeTexture(gl.TEXTURE0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ZERO);
  for (const t of tiles) {
    if (!t.tex) continue;
    const r = t.frame.getBoundingClientRect();
    if (r.bottom < -200 || r.top > VH + 200 || r.width < 2) continue;
    gl.bindTexture(gl.TEXTURE_2D, t.tex.t);
    gl.uniform4f(QUAD.u.u_rect, r.left, r.top, r.width, r.height);
    gl.uniform1f(QUAD.u.u_ta, t.tex.w / t.tex.h);
    gl.uniform1f(QUAD.u.u_ra, r.width / r.height);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  // --- chrome word in the hero
  const chromeA = chromeTex ? 1 - clamp((scrollY - vh * 0.12) / (vh * 0.62), 0, 1) : 0;
  if (chromeA > 0.01) {
    const w = Math.min(VW * 0.86, 1180);
    const h = w * (420 / 1400);
    const cy = vh * 0.46 - h / 2 - scrollY * 0.22;
    const rect = [VW / 2 - w / 2 + (px - VW / 2) * 0.02, cy, w, h];
    gl.useProgram(CHROME.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.enableVertexAttribArray(CHROME.a.a_p);
    gl.vertexAttribPointer(CHROME.a.a_p, 2, gl.FLOAT, false, 16, 0);
    gl.uniform2f(CHROME.u.u_vp, VW, VH);
    gl.uniform4f(CHROME.u.u_rect, rect[0], rect[1], rect[2], rect[3]);
    gl.uniform1i(CHROME.u.u_tex, 0);
    gl.uniform2f(CHROME.u.u_shift, (px / VW - 0.5) * 0.012, (py / VH - 0.5) * 0.012);
    gl.uniform1f(CHROME.u.u_alpha, chromeA);
    gl.bindTexture(gl.TEXTURE_2D, chromeTex.t);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  // --- point cloud
  if (dark > 0.01) {
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.useProgram(POINTS.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, seedBuf);
    gl.enableVertexAttribArray(POINTS.a.a_seed);
    gl.vertexAttribPointer(POINTS.a.a_seed, 3, gl.FLOAT, false, 12, 0);
    const proj = persp(0.92, VW / VH, 0.1, 220);
    const camZ = 36 - prog * 5;
    const view = lookAt([0, 0, camZ], [0, 0, 0], [0, 1, 0]);
    gl.uniformMatrix4fv(POINTS.u.u_proj, false, proj);
    gl.uniformMatrix4fv(POINTS.u.u_view, false, view);
    gl.uniform1f(POINTS.u.u_p, cloudP(prog));
    gl.uniform1f(POINTS.u.u_time, REDUCE ? 0 : time);
    gl.uniform1f(POINTS.u.u_dpr, DPR);
    gl.uniform1f(POINTS.u.u_h, VH);
    gl.uniform1f(POINTS.u.u_w, VW);
    gl.uniform2f(POINTS.u.u_mouse, px / VW - 0.5, py / VH - 0.5);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.POINTS, 0, N_POINTS);
    gl.disable(gl.DEPTH_TEST);
  }

  // --- cursor arrow
  if (document.body.classList.contains('nocursor')) {
    gl.useProgram(MAT.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, cursorMesh.vb);
    gl.enableVertexAttribArray(MAT.a.a_p);
    gl.vertexAttribPointer(MAT.a.a_p, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, cursorMesh.nb);
    gl.enableVertexAttribArray(MAT.a.a_n);
    gl.vertexAttribPointer(MAT.a.a_n, 3, gl.FLOAT, false, 0, 0);
    const proj = ortho(-VW / 2, VW / 2, -VH / 2, VH / 2, -200, 200);
    const S2 = 30;
    const vx = clamp((mx - px) * 0.02, -0.5, 0.5);
    const model = mul(translate(px - VW / 2 + 10, -(py - VH / 2) + 14, 0), mul(scaleM(S2), mul(rotY(-0.30 - vx), rotX(0.34))));
    gl.uniformMatrix4fv(MAT.u.u_proj, false, proj);
    gl.uniformMatrix4fv(MAT.u.u_view, false, new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]));
    gl.uniformMatrix4fv(MAT.u.u_model, false, model);
    gl.uniform1f(MAT.u.u_alpha, dark > 0.5 ? 0.95 : 0.9);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.TRIANGLES, 0, cursorMesh.count);
  }

  requestAnimationFrame(frame);
}

initScroll();
boot();
