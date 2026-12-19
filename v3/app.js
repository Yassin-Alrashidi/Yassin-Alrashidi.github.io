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
let mx = 0, my = 0, px = 0, py = 0, ptrMoved = false;

addEventListener('pointermove', e => {
  mx = e.clientX; my = e.clientY; ptrMoved = true;
  const r = e.target && e.target.closest ? e.target.closest('a') : null;
  document.body.style.cursor = document.documentElement.classList.contains('cur') ? 'none' : (r ? 'pointer' : 'default');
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

function shader(type, src, g) {
  g = g || gl;
  const s = g.createShader(type);
  g.shaderSource(s, src); g.compileShader(s);
  if (!g.getShaderParameter(s, g.COMPILE_STATUS)) {
    const log = g.getShaderInfoLog(s);
    throw new Error('shader compile failed: ' + log);
  }
  return s;
}
function program(vs, fs, g) {
  g = g || gl;
  const p = g.createProgram();
  g.attachShader(p, shader(g.VERTEX_SHADER, vs, g));
  g.attachShader(p, shader(g.FRAGMENT_SHADER, fs, g));
  g.linkProgram(p);
  if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error('program link failed: ' + g.getProgramInfoLog(p));
  const u = {}, a = {};
  const nu = g.getProgramParameter(p, g.ACTIVE_UNIFORMS);
  for (let i = 0; i < nu; i++) { const n = g.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = g.getUniformLocation(p, n); }
  const na = g.getProgramParameter(p, g.ACTIVE_ATTRIBUTES);
  for (let i = 0; i < na; i++) { const n = g.getActiveAttrib(p, i).name; a[n] = g.getAttribLocation(p, n); }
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

/* ---------- 1b. hero field: light ground, deep red shafts, bloom ---------- */
const BG = program(`#version 300 es
in vec2 a_p; in vec2 a_uv;
uniform vec4 u_rect; uniform vec2 u_vp;
out vec2 v_uv;
void main(){
  v_uv = a_uv;
  vec2 p = vec2(u_rect.x + a_p.x * u_rect.z, u_rect.y + a_p.y * u_rect.w);
  gl_Position = vec4(p.x / u_vp.x * 2.0 - 1.0, 1.0 - p.y / u_vp.y * 2.0, 0.0, 1.0);
}`, `#version 300 es
precision highp float;
in vec2 v_uv;
uniform vec2 u_size;
out vec4 o;
void main(){
  float asp = u_size.x / max(1.0, u_size.y);
  vec2 p = v_uv;
  vec2 q = vec2(p.x * asp, 1.0 - p.y);
  // two crossing sets of shafts, the way their sky lays light down
  float a1 = 0.58, a2 = -0.34;
  float d1 = cos(a1) * q.x - sin(a1) * q.y;
  float d2 = cos(a2) * q.x - sin(a2) * q.y;
  float w1 = exp(-pow((d1 - 0.42) / 0.078, 2.0));
  float c1 = exp(-pow((d1 - 0.42) / 0.026, 2.0));
  float w2 = exp(-pow((d2 - 0.34) / 0.092, 2.0));
  float c2 = exp(-pow((d2 - 0.34) / 0.032, 2.0));

  // one lit field, edge to edge: rose at the rim, warm light through the middle
  vec3 rim  = vec3(0.850, 0.455, 0.442);
  vec3 mid  = vec3(0.978, 0.800, 0.782);
  vec3 hot  = vec3(1.000, 0.960, 0.948);
  float rr = length((p - vec2(0.50, 0.46)) * vec2(asp * 0.92, 1.0));
  float f = smoothstep(0.08, 1.02, rr);
  vec3 col = mix(mid, rim, f * 0.88);
  // the shafts read as light inside the field, not as bands laid over the page
  float sh = clamp(w1 * 0.72 + w2 * 0.58, 0.0, 1.0);
  col = mix(col, hot, sh * 0.58);
  col += vec3(1.0, 0.978, 0.968) * (c1 * 0.55 + c2 * 0.34) * 0.42;
  col += vec3(1.0, 0.975, 0.960) * clamp(c1 * c2 * 3.0, 0.0, 1.0) * 0.42;
  // warm pool under the headline so the black type keeps its ground
  vec2 hp = (p - vec2(0.17, 0.845)) * vec2(asp, 1.0);
  col = mix(col, vec3(0.985, 0.905, 0.890), exp(-dot(hp, hp) / 0.060) * 0.62);
  // vermilion only at the far corners
  float vg = smoothstep(0.78, 1.30, rr);
  col = mix(col, vec3(0.700, 0.210, 0.225), vg * 0.30);
  o = vec4(col, 1.0);
}`);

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
void main(){
  vec4 t = texture(u_tex, v_uv + u_shift);
  if (t.a < 0.02) discard;
  o = vec4(t.rgb, t.a * u_alpha);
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
  // volumetric ellipsoid: points fill the volume, so it reads as a cloud with depth
  float u = fract(s.x * 7.31) * 2.0 - 1.0;
  float v = fract(s.y * 5.17);
  float w = fract(s.z * 6.53) * 6.2831853;
  float r = pow(v, 0.42);
  float rr = sqrt(max(0.0, 1.0 - u * u));
  vec3 p = vec3(rr * cos(w), u, rr * sin(w)) * r;
  p += (vec3(fract(s.z * 31.7), fract(s.x * 17.3), fract(s.y * 23.9)) - 0.5) * 0.55;
  return p * vec3(8.6, 5.6, 8.6);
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
const MAT_VS = `#version 300 es
in vec3 a_p; in vec3 a_n;
uniform mat4 u_proj; uniform mat4 u_view; uniform mat4 u_model;
out vec3 v_n; out vec3 v_p;
void main(){
  v_n = normalize(mat3(u_model) * a_n);
  v_p = a_p;
  gl_Position = u_proj * u_view * u_model * vec4(a_p, 1.0);
}`;
const MAT_FS = `#version 300 es
precision highp float;
in vec3 v_n; in vec3 v_p;
uniform float u_alpha;
out vec4 o;
void main(){
  vec3 n = normalize(v_n);
  vec3 L1 = normalize(vec3(-0.45, 0.62, 0.65));
  vec3 L2 = normalize(vec3(0.70, -0.25, 0.66));
  vec3 H1 = normalize(L1 + vec3(0.0, 0.0, 1.0));
  vec3 H2 = normalize(L2 + vec3(0.0, 0.0, 1.0));
  float d1 = max(0.0, dot(n, L1));
  float s1 = pow(max(0.0, dot(n, H1)), 150.0) * 4.0;
  float s2 = pow(max(0.0, dot(n, H2)), 40.0) * 0.55;
  float fr = pow(1.0 - max(n.z, 0.0), 2.2);
  float up = clamp(v_p.y * 1.05 + 0.52, 0.0, 1.0);
  vec3 c = mix(vec3(0.36, 0.014, 0.022), vec3(0.74, 0.075, 0.088), up);
  c *= 0.72 + 0.30 * d1;
  c *= 1.0 - 0.34 * pow(max(0.0, -n.y), 1.1);
  float hot = exp(-(pow(v_p.x + 0.02, 2.0) * 26.0 + pow(v_p.y - 0.10, 2.0) * 12.0));
  c += vec3(1.0, 0.96, 0.93) * (s1 + s2 + hot * 0.10);
  c += vec3(1.0, 0.97, 0.95) * pow(max(0.0, dot(n, normalize(vec3(-0.50, 0.78, 0.48)))), 22.0) * 1.15;
  c = mix(c, vec3(1.0, 0.92, 0.90), fr * 0.26 * (0.30 + 0.70 * d1));
  float al = u_alpha * mix(0.86, 1.0, clamp(up * 1.2, 0.0, 1.0));
  o = vec4(c, al);
}`;
const MAT = program(MAT_VS, MAT_FS);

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


/* ---------- glossy script wordmark: exact distance field -> dome normals -> glass ---------- */
function sdfFromText(word, fontSpec, bigW, bigH, fs, pad) {
  const probe = mkCanvas(bigW, bigH), px = probe.getContext('2d');
  px.fillStyle = '#000'; px.fillRect(0, 0, bigW, bigH);
  px.font = fontSpec; px.fillStyle = '#fff';
  px.textAlign = 'center'; px.textBaseline = 'middle';
  px.fillText(word, bigW / 2, bigH / 2);
  const d0 = px.getImageData(0, 0, bigW, bigH).data;
  let minX = bigW, maxX = -1, minY = bigH, maxY = -1;
  for (let y = 0; y < bigH; y++) for (let xx = 0; xx < bigW; xx++) {
    if (d0[(y * bigW + xx) * 4] > 127) {
      if (xx < minX) minX = xx; if (xx > maxX) maxX = xx;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
  }
  if (maxX < 0) { minX = 0; minY = 0; maxX = bigW - 1; maxY = bigH - 1; }

  const SS = 2;
  const W = (maxX - minX + 1) + pad * 2;
  const H = (maxY - minY + 1) + pad * 2;
  const SW = W * SS, SH = H * SS;
  const c = mkCanvas(SW, SH), x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, SW, SH);
  x.save(); x.scale(SS, SS); x.translate(pad - minX, pad - minY);
  x.font = fontSpec; x.fillStyle = '#fff';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(word, bigW / 2, bigH / 2);
  x.restore();

  const img = x.getImageData(0, 0, SW, SH).data;
  const SN = SW * SH;
  const inside = new Uint8Array(SN);
  for (let i = 0; i < SN; i++) inside[i] = img[i * 4] > 127 ? 1 : 0;
  const edt = (target) => {
    const dx = new Int16Array(SN), dy = new Int16Array(SN), d = new Float32Array(SN);
    for (let i = 0; i < SN; i++) {
      if (inside[i] === target) { dx[i] = 0; dy[i] = 0; d[i] = 0; }
      else { d[i] = 1e9; }
    }
    const cmp = (i, ox, oy) => {
      const k = i + oy * SW + ox;
      const jx = dx[k] + ox, jy = dy[k] + oy;
      const dd = jx * jx + jy * jy;
      if (dd < d[i]) { d[i] = dd; dx[i] = jx; dy[i] = jy; }
    };
    for (let y = 0; y < SH; y++) for (let xx = 0; xx < SW; xx++) {
      const i = y * SW + xx;
      if (xx > 0) cmp(i, -1, 0);
      if (y > 0) { cmp(i, 0, -1); if (xx > 0) cmp(i, -1, -1); if (xx < SW - 1) cmp(i, 1, -1); }
    }
    for (let y = SH - 1; y >= 0; y--) for (let xx = SW - 1; xx >= 0; xx--) {
      const i = y * SW + xx;
      if (xx < SW - 1) cmp(i, 1, 0);
      if (y < SH - 1) { cmp(i, 0, 1); if (xx < SW - 1) cmp(i, 1, 1); if (xx > 0) cmp(i, -1, 1); }
    }
    return d;
  };
  const dIn = edt(1), dOut = edt(0);
  const sdHi = new Float32Array(SN);
  for (let i = 0; i < SN; i++) sdHi[i] = inside[i] ? Math.sqrt(dOut[i]) : -Math.sqrt(dIn[i]);
  const n = W * H;
  const sd = new Float32Array(n);
  for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) {
    let a = 0;
    for (let oy = 0; oy < SS; oy++) {
      const row = (y * SS + oy) * SW + xx * SS;
      for (let ox = 0; ox < SS; ox++) a += sdHi[row + ox];
    }
    sd[y * W + xx] = a / (SS * SS);
  }
  const sm = new Float32Array(n);
  for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) {
    let a = 0, k = 0;
    for (let oy = -1; oy <= 1; oy++) {
      const yy = y + oy; if (yy < 0 || yy >= H) continue;
      for (let ox = -1; ox <= 1; ox++) {
        const x2 = xx + ox; if (x2 < 0 || x2 >= W) continue;
        a += sd[yy * W + x2]; k++;
      }
    }
    sm[y * W + xx] = a / k;
  }
  return { sd: sm, W, H };
}

function glossScriptTexture(word) {
  const fs = 560;
  const { sd, W, H } = sdfFromText(word, '400 ' + fs + 'px "Pacifico", cursive', 2400, 1400, fs, 60);

  const n = W * H;
  const BW = Math.max(10, fs * 0.052);       // bevel width in texture px
  const hg = new Float32Array(n);
  for (let i = 0; i < n; i++) { const d = sd[i]; hg[i] = d > 0 ? 1 - Math.exp(-d / BW) : 0; }

  const nrm = (a, b, c) => { const l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };
  const L1 = nrm(-0.46, 0.58, 0.67), L2 = nrm(0.58, -0.34, 0.74);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const H1 = nrm(L1[0], L1[1], L1[2] + 1), H2 = nrm(L2[0], L2[1], L2[2] + 1);

  const out = new Uint8Array(n * 4);
  const K = BW * 1.15;
  const GLOW = 26;
  const SPOT = [[0.17, 0.42, 0.034, 1.10], [0.47, 0.33, 0.026, 0.95], [0.79, 0.50, 0.030, 0.90]];
  for (let y = 0; y < H; y++) {
    const ty = y / H;
    const band = Math.exp(-Math.pow((ty - 0.34) * 7.4, 2)) * 1.15 + Math.exp(-Math.pow((ty - 0.60) * 16.0, 2)) * 0.30;
    for (let xx = 0; xx < W; xx++) {
      const i = y * W + xx, o4 = i * 4;
      const aIn = sd[i];
      if (aIn < -GLOW) { out[o4 + 3] = 0; continue; }
      if (aIn < 0) {
        const gl = Math.exp(aIn / (GLOW * 0.42)) * 0.42;
        out[o4] = 255; out[o4 + 1] = 244; out[o4 + 2] = 238;
        out[o4 + 3] = Math.round(gl * 255);
        continue;
      }
      const xm = xx > 0 ? i - 1 : i, xp = xx < W - 1 ? i + 1 : i;
      const ym = y > 0 ? i - W : i, yp = y < H - 1 ? i + W : i;
      const gx = (hg[xp] - hg[xm]) * 0.5 * K, gy = (hg[yp] - hg[ym]) * 0.5 * K;
      const N = nrm(-gx, -gy, 1);
      const d1 = Math.max(0, dot(N, L1));
      const s1 = Math.pow(Math.max(0, dot(N, H1)), 240) * 3.20;
      const s2 = Math.pow(Math.max(0, dot(N, H2)), 30) * 0.18;
      const fr = Math.pow(1 - Math.max(0, N[2]), 2.0);
      const hgt = hg[i];
      const up = 1 - ty;
      let r = 0.34 + (0.86 - 0.34) * up;
      let g = 0.018 + (0.135 - 0.018) * up;
      let b = 0.024 + (0.145 - 0.024) * up;
      const shade = 0.62 + 0.38 * d1;
      r *= shade; g *= shade; b *= shade;
      const low = Math.max(0, N[1]);
      const inner = 1 - 0.62 * Math.pow(low, 0.95);
      r *= inner; g *= inner; b *= inner;
      const refl = band * (0.25 + 0.75 * hgt) * 0.70;
      let hot = 0;
      const px2 = xx / W, py2 = y / H;
      for (let k = 0; k < SPOT.length; k++) {
        const ddx = px2 - SPOT[k][0], ddy = py2 - SPOT[k][1];
        hot += Math.exp(-(ddx * ddx + ddy * ddy) / (SPOT[k][2] * SPOT[k][2])) * SPOT[k][3];
      }
      hot *= 0.55 + 0.45 * hgt;
      const topRim = Math.pow(Math.max(0, -N[1]), 3.0) * 0.85 * (0.4 + 0.6 * fr);
      r += s1 + s2 * 0.92 + fr * 0.55 + refl + hot + topRim;
      g += s1 * 0.97 + s2 * 0.90 + fr * 0.45 + refl * 0.97 + hot * 0.97 + topRim * 0.96;
      b += s1 * 0.95 + s2 * 0.88 + fr * 0.43 + refl * 0.95 + hot * 0.95 + topRim * 0.94;
      const edge = Math.min(1, Math.max(0, (aIn + 1.6) / 1.6));
      const alpha = 0.78 * edge;
      out[o4]     = Math.min(255, Math.round(r * 255));
      out[o4 + 1] = Math.min(255, Math.round(g * 255));
      out[o4 + 2] = Math.min(255, Math.round(b * 255));
      out[o4 + 3] = Math.round(alpha * 255);
    }
  }
  const tc = mkCanvas(W, H);
  tc.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(out), W, H), 0, 0);
  return texFromCanvas(tc, false);
}

/* chrome word: high-res mask -> exact distance field -> even bevel normal map */
function chromeWordTexture(word) {
  const SS = 2;                       // supersample for a smooth distance field
  const W = 2000, H = 640;            // texture size
  const SW = W * SS, SH = H * SS;

  const c = mkCanvas(SW, SH), x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, SW, SH);
  let fs = 560 * SS;
  x.font = '800 ' + fs + 'px "TikTok Sans", sans-serif';
  const w0 = x.measureText(word).width || 1;
  fs = Math.floor(fs * (SW * 0.90) / w0);
  x.font = '800 ' + fs + 'px "TikTok Sans", sans-serif';
  x.fillStyle = '#fff';
  x.textAlign = 'center';
  x.textBaseline = 'alphabetic';
  const m = x.measureText(word);
  const asc = m.actualBoundingBoxAscent || fs * 0.72;
  const desc = m.actualBoundingBoxDescent || 0;
  x.fillText(word, SW / 2, (SH + asc - desc) / 2);

  const img = x.getImageData(0, 0, SW, SH).data;
  const SN = SW * SH;
  const inside = new Uint8Array(SN);
  for (let i = 0; i < SN; i++) inside[i] = img[i * 4] > 127 ? 1 : 0;

  // exact-ish two-pass euclidean distance transform
  const edt = (target) => {
    const dx = new Int16Array(SN), dy = new Int16Array(SN), d = new Float32Array(SN);
    for (let i = 0; i < SN; i++) {
      if (inside[i] === target) { dx[i] = 0; dy[i] = 0; d[i] = 0; }
      else { d[i] = 1e9; }
    }
    const cmp = (i, ox, oy) => {
      const k = i + oy * SW + ox;
      const jx = dx[k] + ox, jy = dy[k] + oy;
      const dd = jx * jx + jy * jy;
      if (dd < d[i]) { d[i] = dd; dx[i] = jx; dy[i] = jy; }
    };
    for (let y = 0; y < SH; y++) {
      for (let xx = 0; xx < SW; xx++) {
        const i = y * SW + xx;
        if (xx > 0) cmp(i, -1, 0);
        if (y > 0) { cmp(i, 0, -1); if (xx > 0) cmp(i, -1, -1); if (xx < SW - 1) cmp(i, 1, -1); }
      }
    }
    for (let y = SH - 1; y >= 0; y--) {
      for (let xx = SW - 1; xx >= 0; xx--) {
        const i = y * SW + xx;
        if (xx < SW - 1) cmp(i, 1, 0);
        if (y < SH - 1) { cmp(i, 0, 1); if (xx < SW - 1) cmp(i, 1, 1); if (xx > 0) cmp(i, -1, 1); }
      }
    }
    return d;
  };
  const dIn = edt(1), dOut = edt(0);

  // signed distance at supersampled resolution, then box-downsample: this is what
  // removes the stair-stepping that made the old bevel look dented.
  const sdHi = new Float32Array(SN);
  for (let i = 0; i < SN; i++) {
    sdHi[i] = inside[i] ? Math.sqrt(dOut[i]) : -Math.sqrt(dIn[i]);
  }
  const n = W * H;
  let sd = new Float32Array(n);
  for (let y = 0; y < H; y++) {
    for (let xx = 0; xx < W; xx++) {
      let a = 0;
      for (let oy = 0; oy < SS; oy++) {
        const row = (y * SS + oy) * SW + xx * SS;
        for (let ox = 0; ox < SS; ox++) a += sdHi[row + ox];
      }
      sd[y * W + xx] = a / (SS * SS);
    }
  }
  // one light 3x3 pass so the gradient is continuous everywhere
  const sm = new Float32Array(n);
  for (let y = 0; y < H; y++) {
    for (let xx = 0; xx < W; xx++) {
      let a = 0, k = 0;
      for (let oy = -1; oy <= 1; oy++) {
        const yy = y + oy; if (yy < 0 || yy >= H) continue;
        for (let ox = -1; ox <= 1; ox++) {
          const x2 = xx + ox; if (x2 < 0 || x2 >= W) continue;
          a += sd[yy * W + x2]; k++;
        }
      }
      sm[y * W + xx] = a / k;
    }
  }
  sd = sm;

  // --- flat extruded plate: front face + real side wall, baked in JS.
  const EX = 13, EY = 17;             // extrusion vector, texture px (down-right)
  const EL = Math.hypot(EX, EY);
  const out = new Uint8Array(n * 4);
  const ink = [15, 15, 17];
  const sideC = [74, 74, 84];
  const hiC = [255, 255, 255];
  const clampW = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
  for (let y = 0; y < H; y++) {
    for (let xx = 0; xx < W; xx++) {
      const i = y * W + xx, o4 = i * 4;
      const faceA = clampW(sd[i] + 0.5, 0, 1);
      // side wall = the silhouette shifted back along the extrusion
      const sx = xx - EX, sy = y - EY;
      const sideA = (sx < 0 || sy < 0) ? 0 : clampW(sd[sy * W + sx] + 0.5, 0, 1);
      const a = Math.max(faceA, sideA);
      if (a <= 0.002) { out[o4 + 3] = 0; continue; }
      // outward edge normal from the distance field gradient
      const gx = sd[y * W + Math.min(W - 1, xx + 1)] - sd[y * W + Math.max(0, xx - 1)];
      const gy = sd[Math.min(H - 1, y + 1) * W + xx] - sd[Math.max(0, y - 1) * W + xx];
      const gl2 = Math.hypot(gx, gy) || 1;
      const nx = -gx / gl2, ny = -gy / gl2;          // points out of the letter
      const lit = Math.max(0, -(nx * 0.62 + ny * 0.78));   // light from upper left
      // face: ink, with a fine lit rim on the upper-left edge
      const rim = faceA > 0 ? Math.min(1, Math.exp(-Math.max(0, sd[i]) / 2.0) * Math.pow(lit, 1.35) * 1.85) : 0;
      let fr = ink[0] + (hiC[0] - ink[0]) * rim;
      let fg = ink[1] + (hiC[1] - ink[1]) * rim;
      let fb = ink[2] + (hiC[2] - ink[2]) * rim;
      // side wall: lit where it leaves the face, falling into shadow as it recedes
      let kd = 0;
      if (sideA > 0.001 && faceA < 0.5) {
        for (let t = 1; t <= EL; t++) {
          const qx = Math.round(xx - EX / EL * t), qy = Math.round(y - EY / EL * t);
          if (qx < 0 || qy < 0 || qx >= W || qy >= H) { kd = EL; break; }
          if (sd[qy * W + qx] + 0.5 >= 0.5) { kd = t; break; }
        }
        if (!kd) kd = EL;
      }
      const wallF = 1.30 - 0.78 * (kd / EL);
      const sr = sideC[0] * wallF;
      const sg = sideC[1] * wallF;
      const sb = sideC[2] * wallF;
      const w = faceA / (faceA + sideA * (1 - faceA) || 1);
      out[o4]     = Math.round(sr + (fr - sr) * w);
      out[o4 + 1] = Math.round(sg + (fg - sg) * w);
      out[o4 + 2] = Math.round(sb + (fb - sb) * w);
      out[o4 + 3] = Math.round(a * 255);
    }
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
  return { vb, nb, count: verts.length / 3, verts: new Float32Array(verts), norms: new Float32Array(norms) };
})();

/* ---------- pointer canvas: our arrow draws above the page, not behind it ---------- */
const FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
const CUR_SIZE = 300;
const curCanvas = $('#cur');
let cgl = null, CUR = null, curVB = null, curNB = null, curW = 0;
if (FINE && curCanvas) {
  try {
    cgl = curCanvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: false, depth: true });
    if (cgl) {
      CUR = program(MAT_VS, MAT_FS, cgl);
      curVB = cgl.createBuffer(); cgl.bindBuffer(cgl.ARRAY_BUFFER, curVB);
      cgl.bufferData(cgl.ARRAY_BUFFER, cursorMesh.verts, cgl.STATIC_DRAW);
      curNB = cgl.createBuffer(); cgl.bindBuffer(cgl.ARRAY_BUFFER, curNB);
      cgl.bufferData(cgl.ARRAY_BUFFER, cursorMesh.norms, cgl.STATIC_DRAW);
      curCanvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault(); cgl = null;
        document.documentElement.classList.remove('cur');
      }, false);
    }
  } catch (e) { cgl = null; }
}
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  document.documentElement.classList.remove('cur');
  document.documentElement.classList.add('no-gl');
}, false);

function drawCursor(dark) {
  if (!cgl) return;
  const d = Math.min(devicePixelRatio || 1, 2);
  const w = Math.round(CUR_SIZE * d);
  if (curW !== w) {
    curW = w;
    curCanvas.width = w; curCanvas.height = w;
    cgl.viewport(0, 0, w, w);
  }
  curCanvas.style.transform = 'translate3d(' + (px - CUR_SIZE / 2) + 'px,' + (py - CUR_SIZE / 2) + 'px,0)';
  cgl.clearColor(0, 0, 0, 0);
  cgl.clear(cgl.COLOR_BUFFER_BIT | cgl.DEPTH_BUFFER_BIT);
  cgl.useProgram(CUR.p);
  cgl.bindBuffer(cgl.ARRAY_BUFFER, curVB);
  cgl.enableVertexAttribArray(CUR.a.a_p);
  cgl.vertexAttribPointer(CUR.a.a_p, 3, cgl.FLOAT, false, 0, 0);
  cgl.bindBuffer(cgl.ARRAY_BUFFER, curNB);
  cgl.enableVertexAttribArray(CUR.a.a_n);
  cgl.vertexAttribPointer(CUR.a.a_n, 3, cgl.FLOAT, false, 0, 0);
  const h = CUR_SIZE / 2;
  const vx = clamp((mx - px) * 0.02, -0.5, 0.5);
  const model = mul(translate(28, -50, 0), mul(scaleM(112), mul(rotY(-0.30 - vx), rotX(0.34))));
  cgl.uniformMatrix4fv(CUR.u.u_proj, false, ortho(-h, h, -h, h, -200, 200));
  cgl.uniformMatrix4fv(CUR.u.u_view, false, new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]));
  cgl.uniformMatrix4fv(CUR.u.u_model, false, model);
  cgl.uniform1f(CUR.u.u_alpha, dark > 0.5 ? 0.97 : 0.95);
  cgl.enable(cgl.BLEND);
  cgl.blendFunc(cgl.SRC_ALPHA, cgl.ONE_MINUS_SRC_ALPHA);
  cgl.drawArrays(cgl.TRIANGLES, 0, cursorMesh.count);
  if (ptrMoved && !document.documentElement.classList.contains('cur')) document.documentElement.classList.add('cur');
}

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
let portraitEl = null, portraitInit = false, hdrEl = null, barEl = null, wmEl = null, lastY = 0, vh0 = innerHeight;
let wmStatic = matchMedia('(max-width:900px)').matches;
let closingEl = null, heroEl = null;

// one statement per beat: hold, then move to the next cloud state inside the beat
let NST = 4;
function cloudP(p) {
  const b = clamp(p, 0, 1) * NST;
  const i = Math.floor(b), ph = b - i;
  const s = ph <= 0.15 ? 0 : ph >= 0.85 ? 1 : (ph - 0.15) / 0.7;
  const e = s * s * (3 - 2 * s);
  return clamp(i - 1 + e, 0, NST - 1);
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

  try { await document.fonts.load('400 560px Pacifico'); } catch (e) {}
  try { await document.fonts.load('400 40px "Alex Brush"'); } catch (e) {}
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

  chromeTex = glossScriptTexture('Yassin');

  hdrEl = $('#hdr'); barEl = $('#bar'); wmEl = document.querySelector('.wm'); vh0 = innerHeight;
  const xhEl = document.querySelector('.xh');
  if (xhEl && !xhEl.children.length) { for (let k = 0; k <= 12; k++) xhEl.appendChild(document.createElement('i')); }
  layoutXH();
  closingEl = $('#closing');
  portraitEl = $('#portrait');
  heroEl = $('#top');
  resize();
  ready = true;
  window.__pfReady = 1;
  if (window.__pfOk) window.__pfOk();
  requestAnimationFrame(frame);

  setBar(1);
  setTimeout(() => { const l = $('#loader'); if (l) { l.classList.add('done'); setTimeout(() => l.remove(), 700); } }, 220);

}

function layoutXH() {
  const xhEl = document.querySelector('.xh');
  if (!xhEl || !xhEl.children.length) return;
  const pad = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pad')) || 56;
  const col = (innerWidth - pad * 2) / 12;
  for (let k = 0; k < xhEl.children.length; k++) {
    xhEl.children[k].style.left = (pad + k * col).toFixed(1) + 'px';
  }
}

function resize() {
  VW = innerWidth; VH = innerHeight;
  wmStatic = matchMedia('(max-width:900px)').matches;
  layoutXH();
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

  if (barEl && barEl.style.opacity !== '1') barEl.style.opacity = '1';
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
    NST = stEls.length || 1;
    const idx = clamp(Math.floor(prog * NST), 0, NST - 1);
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

  // --- hero field
  if (heroEl) {
    const hr = heroEl.getBoundingClientRect();
    if (hr.bottom > 0 && hr.top < VH) {
      gl.useProgram(BG.p);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.enableVertexAttribArray(BG.a.a_p);
      gl.vertexAttribPointer(BG.a.a_p, 2, gl.FLOAT, false, 16, 0);
      gl.enableVertexAttribArray(BG.a.a_uv);
      gl.vertexAttribPointer(BG.a.a_uv, 2, gl.FLOAT, false, 16, 8);
      gl.uniform2f(BG.u.u_vp, VW, VH);
      gl.uniform4f(BG.u.u_rect, hr.left, hr.top, hr.width, hr.height);
      gl.uniform2f(BG.u.u_size, hr.width, hr.height);
      gl.disable(gl.BLEND);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.BLEND);
    }
  }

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

  // --- hero wordmark is a rendered still now, moved with the scroll
  if (wmEl) {
    const wmDy = (-scrollY * 0.18).toFixed(2), wmDx = ((px - VW / 2) * 0.02).toFixed(2);
    wmEl.style.transform = wmStatic
      ? 'translateY(' + wmDy + 'px) translateX(' + wmDx + 'px)'
      : 'translate(-50%,-50%) translateY(' + wmDy + 'px) translateX(' + wmDx + 'px)';
    wmEl.style.opacity = String(1 - clamp((scrollY - vh * 0.12) / (vh * 0.62), 0, 1));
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

  // --- cursor arrow (own canvas, above the page)
  drawCursor(dark);

  requestAnimationFrame(frame);
}

initScroll();
boot();
