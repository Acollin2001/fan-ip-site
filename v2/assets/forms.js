// FAN/IP home, version 2: the shapes the crowd's cards take.
// One card = one view of a single fan's post: N is 1,860 and never changes.
// Every form returns N cards { p: position, q: orientation, s: [width, height], f: front colour, b: back colour }
// in its own units, plus its size (w, h). crowd.js fits it into a box on the page.
export const N = 1860;

export const INK = 0x1b1813, GOLD = 0xf7c843, PAPER = 0xf3ecd9, SEAT = 0x39342b, RED = 0xc8262f,
  KRAFT = 0xc79657, KRAFT_IN = 0x8f6535, STEEL = 0xb9b4a8;

/* ---------- small maths ---------- */
export function rng(a) {
  return () => { a |= 0; a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const norm = (v) => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const qmul = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const qaxis = (x, y, z, a) => { const s = Math.sin(a / 2); return [x * s, y * s, z * s, Math.cos(a / 2)]; };
export const qeuler = (x, y, z) => qmul(qaxis(0, 0, 1, z), qmul(qaxis(0, 1, 0, y), qaxis(1, 0, 0, x)));
export const qrot = (q, v) => {
  const [x, y, z, w] = q, ix = w * v[0] + y * v[2] - z * v[1], iy = w * v[1] + z * v[0] - x * v[2], iz = w * v[2] + x * v[1] - y * v[0], iw = -x * v[0] - y * v[1] - z * v[2];
  return [ix * w - iw * x - iy * z + iz * y, iy * w - iw * y - iz * x + ix * z, iz * w - iw * z - ix * y + iy * x];
};
// the card faces n, its top points towards up
export function face(n, up = [0, 1, 0]) {
  const z = norm(n); let x = cross(up, z);
  if (Math.hypot(...x) < 1e-4) x = cross([0, 0, 1], z);
  x = norm(x); const y = cross(z, x);
  const m00 = x[0], m11 = y[1], m22 = z[2], t = m00 + m11 + m22;
  if (t > 0) { const s = 0.5 / Math.sqrt(t + 1); return [(y[2] - z[1]) * s, (z[0] - x[2]) * s, (x[1] - y[0]) * s, 0.25 / s]; }
  if (m00 > m11 && m00 > m22) { const s = 2 * Math.sqrt(1 + m00 - m11 - m22); return [0.25 * s, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s]; }
  if (m11 > m22) { const s = 2 * Math.sqrt(1 + m11 - m00 - m22); return [(y[0] + x[1]) / s, 0.25 * s, (z[1] + y[2]) / s, (z[0] - x[2]) / s]; }
  const s = 2 * Math.sqrt(1 + m22 - m00 - m11); return [(z[0] + x[2]) / s, (z[1] + y[2]) / s, 0.25 * s, (x[1] - y[0]) / s];
}

/* ---------- finishing a form ---------- */
// exactly N cards: the spare ones hide (size 0) on top of cards already there
function pad(cards, n = N) {
  const r = rng(77), base = cards.length;
  while (cards.length < n) { const c = cards[Math.floor(r() * base)]; cards.push({ ...c, s: [0, 0] }); }
  cards.length = n;
  return cards;
}
const turn = (cards, q, at = [0, 0, 0]) => cards.map((c) => { const p = qrot(q, c.p); return { ...c, p: [p[0] + at[0], p[1] + at[1], p[2] + at[2]], q: qmul(q, c.q) }; });
// cards numbered from left to right, so a flight keeps its left on the left; box measured and centred
function done(cards, extra = {}, sort = true) {
  pad(cards);
  if (sort) { const r = rng(5); cards = cards.map((c) => [c.p[0] + (r() - 0.5) * 5, c]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); }
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const c of cards) { if (!c.s[0]) continue; const h = Math.max(...c.s) / 2; x0 = Math.min(x0, c.p[0] - h); x1 = Math.max(x1, c.p[0] + h); y0 = Math.min(y0, c.p[1] - h); y1 = Math.max(y1, c.p[1] + h); }
  const cx = extra.cx ?? (x0 + x1) / 2, cy = extra.cy ?? (y0 + y1) / 2;
  let z0 = 1e9, z1 = -1e9; for (const c of cards) if (c.s[0]) { z0 = Math.min(z0, c.p[2]); z1 = Math.max(z1, c.p[2]); }
  const cz = extra.stand || extra.phone ? 0 : (z0 + z1) / 2;
  for (const c of cards) c.p = [c.p[0] - cx, c.p[1] - cy, c.p[2] - cz];
  return { cards, w: x1 - x0, h: y1 - y0, d: z1 - z0, ...extra };
}

/* ---------- builders ---------- */
// a flat rectangle of cards, w x h, in the plane of q, centred on at
function sheet(w, h, pitch, col, q, at, back = INK, over = 1.04) {
  const nx = Math.max(1, Math.round(w / pitch)), ny = Math.max(1, Math.round(h / pitch)), out = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const u = (i + 0.5) / nx - 0.5, v = (j + 0.5) / ny - 0.5;
    const f = typeof col === 'function' ? col(u * w, v * h) : col;
    if (f === null) continue;
    const p = qrot(q, [u * w, v * h, ((i + j) % 2) * 0.05]);
    out.push({ p: [p[0] + at[0], p[1] + at[1], p[2] + at[2]], q: qmul(q, qeuler(0.05, ((i * 7 + j * 3) % 5 - 2) * 0.025, 0)), s: [w / nx * over, h / ny * over], f, b: back });
  }
  return out;
}
// a turned object: rings of overlapping cards along a profile of [radius, y, colour]
function lathe(profile, pitch, back = INK) {
  const out = [], seg = []; let L = 0;
  for (let i = 1; i < profile.length; i++) { const a = profile[i - 1], b = profile[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push({ a, b, l }); L += l; }
  let k = 0;
  for (const { a, b, l } of seg) {
    const rows = Math.max(1, Math.round(l / pitch));
    if (l < 1e-6) continue;
    for (let j = 0; j < rows; j++, k++) {
      const t = (j + 0.5) / rows, r = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
      const n = Math.max(1, Math.round(2 * Math.PI * r / pitch)), nr = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; // outward for a profile drawn from top to bottom
      for (let i = 0; i < n; i++) {
        const th = (i + (k % 2) * 0.5) / n * Math.PI * 2, nn = [Math.cos(th) * nr, ny, Math.sin(th) * nr];
        const tilt = norm([nn[0], nn[1] + 0.16, nn[2]]);
        out.push({ p: [Math.cos(th) * r, y, Math.sin(th) * r], q: face(tilt), s: [2 * Math.PI * r / n * 1.1 || pitch, l / rows * 1.22], f: b[2] ?? GOLD, b: back });
      }
    }
  }
  return out;
}
// the finest cards that still make at most n
function tuned(make, n = N, lo = 0.2, hi = 4) {
  for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (make(m).length > n) lo = m; else hi = m; }
  return make(hi);
}
const arcProfile = (r, a0, a1, cy, col, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [Math.max(0.001, Math.cos(a) * r), cy + Math.sin(a) * r, col]; });

/* ---------- the stand: 1,860 people, one card each ---------- */
// tall: how much taller than wide a seat is, so the stand fills the height it is given
export function stand(cols, rows, light = GOLD, tall = 1) {
  const cards = [], R = cols * 1.5, rise = 1.02 * tall, depth = 0.95;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const a = (c - (cols - 1) / 2) / R, rad = R + r * depth;
    cards.push({ p: [Math.sin(a) * rad, r * rise, R - Math.cos(a) * rad], q: qeuler(-0.1, -a, 0), s: [0.9, 0.82 * tall], f: light, b: SEAT, col: c, row: r, seat: 1 });
  }
  const f = done(cards, { stand: true, cols, rows, tall, cy: (rows - 1) * rise / 2 }, false);
  f.w = cols; f.h = rows * rise;
  return f;
}
// which cards of the stand turn to write a word
export function writeOn(form, text, { font = '"Funnel Display"', weight = 800, tall = 0.9 } = {}) {
  const { cols, rows, tall: ratio = 1 } = form, K = 10, bits = new Float32Array(N);
  text = (text || '').trim(); if (!text) return bits;
  const cv = document.createElement('canvas'); cv.width = cols * K; cv.height = rows * K;
  const g = cv.getContext('2d', { willReadFrequently: true });
  let lines = [text];
  if (text.length > 13 && /\s/.test(text)) { // two lines, cut at the space nearest the middle
    const sp = [...text.matchAll(/\s+/g)].map((m) => m.index).sort((a, b) => Math.abs(a - text.length / 2) - Math.abs(b - text.length / 2))[0];
    lines = [text.slice(0, sp), text.slice(sp).trim()];
  }
  const lh = rows * K / lines.length, maxW = cols * K * (cols < 70 ? 0.8 : 0.86);
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#000';
  // one size for both lines, from the ink of the letters
  g.font = `${weight} 100px ${font}, sans-serif`;
  const ms = lines.map((l) => g.measureText(l));
  const inkH = Math.max(...ms.map((m) => m.actualBoundingBoxAscent + m.actualBoundingBoxDescent)), inkW = Math.max(...ms.map((m) => m.width));
  // the canvas has square cells: a tall seat is drawn flatter, so that the letters keep their shape on the stand
  const sy = lh * (lines.length > 1 ? 0.84 : tall) / inkH, sx = Math.min(sy * ratio * 1.12, maxW / inkW), sy2 = Math.min(sy, sx * 1.7 / ratio);
  lines.forEach((l, i) => {
    const m = ms[i];
    g.setTransform(sx, 0, 0, sy2, cols * K / 2, lh * (i + 0.5) + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 * sy2);
    g.fillText(l, 0, 0);
  });
  const d = g.getImageData(0, 0, cv.width, cv.height).data;
  for (const [i, c] of form.cards.entries()) {
    let a = 0; const x0 = c.col * K, y0 = (rows - 1 - c.row) * K;
    for (let y = 1; y < K; y += 2) for (let x = 1; x < K; x += 2) a += d[((y0 + y) * cv.width + x0 + x) * 4 + 3];
    bits[i] = a / 25 / 255 > 0.47 ? 1 : 0;
  }
  return bits;
}
// n seats filled from the middle outwards
export function seatsTaken(form, n) {
  const o = form.cards.map((c, i) => [Math.hypot((c.col - (form.cols - 1) / 2) * 0.62, c.row * 1.5) + ((i * 7919) % 97) / 60, i]).sort((a, b) => a[0] - b[0]);
  const bits = new Float32Array(N); for (let i = 0; i < Math.min(n, N); i++) bits[o[i][1]] = 1;
  return bits;
}

/* ---------- the billboard, and what is left of it ---------- */
export function billboard(text) {
  const cols = 58, rows = 30, probe = { cols, rows, cards: [] };
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) probe.cards.push({ col: c, row: r });
  const bits = writeOn(probe, text, { tall: 0.6 }), cards = [];
  probe.cards.forEach((c, i) => cards.push({ p: [c.col, c.row + 14, ((c.col + c.row) % 2) * 0.05], q: qeuler(0, 0, 0), s: [0.97, 0.97], f: bits[i] ? INK : GOLD, b: STEEL }));
  for (const x of [14, 43]) for (let j = 0; j < 15; j++) for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2; cards.push({ p: [x + Math.sin(a) * 0.6, j * 0.98 - 0.6, -1.4 + Math.cos(a) * 0.6], q: qeuler(0, a, 0), s: [1.2, 1.0], f: INK, b: INK });
  }
  return done(turn(cards, qeuler(0.02, -0.42, 0)));
}
export function heap() {
  const r = rng(21), cards = [];
  for (let i = 0; i < N; i++) {
    const a = r() * 6.283, d = Math.pow(r(), 0.7) * 24, top = 15 * Math.exp(-d * d / 120);
    const k = r();
    cards.push({ p: [Math.cos(a) * d * 1.15, k * top, Math.sin(a) * d], q: qmul(qaxis(0, 1, 0, r() * 6.28), qeuler(-Math.PI / 2 + (r() - 0.5) * (0.3 + 1.5 * k * top / 11), (r() - 0.5) * 0.5, 0)), s: [1.7, 1.7], f: r() < 0.72 ? (r() < 0.75 ? GOLD : INK) : STEEL, b: STEEL });
  }
  return done(turn(cards, qeuler(0.42, 0, 0)));
}
// one fan, and the followers around: rings that light up from the centre (lit is set in crowd.js from ring)
export function rings() {
  const cards = [{ p: [0, 1.6, 0], q: qeuler(-0.95, 0, 0), s: [3.6, 3.6], f: RED, b: RED, ring: 0 }];
  let left = N - 1, r = 3.4;
  while (left > 0) {
    const n = Math.min(left, Math.round(2 * Math.PI * r / 1.12));
    for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + r; cards.push({ p: [Math.sin(a) * r, Math.pow(r / 25, 2.1) * 8, Math.cos(a) * r], q: qmul(qaxis(0, 1, 0, a), qeuler(-1.22 - 0.012 * r, 0, 0)), s: [0.95, 0.95], f: GOLD, b: INK, ring: r / 26 }); }
    left -= n; r += 1.12;
  }
  return done(turn(cards, qeuler(0.86, 0, 0)), { rings: true });
}

/* ---------- three worlds ---------- */
export function ball() {
  const g = (1 + Math.sqrt(5)) / 2, V = [];
  for (const a of [-1, 1]) for (const b of [-g, g]) V.push(norm([0, a, b]), norm([a, b, 0]), norm([b, 0, a]));
  const cards = [], R = 12, ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - 2 * (i + 0.5) / N, r = Math.sqrt(1 - y * y), n = [Math.cos(ga * i) * r, y, Math.sin(ga * i) * r];
    // the two nearest pentagon centres: the panel, and how close the seam between two white panels is
    const d = V.map((v) => Math.acos(Math.min(1, n[0] * v[0] + n[1] * v[1] + n[2] * v[2]))).sort((a, b) => a - b);
    // a pentagon has corners: the edge moves in and out around its centre
    const v = V.reduce((m, q) => (n[0] * q[0] + n[1] * q[1] + n[2] * q[2] > n[0] * m[0] + n[1] * m[1] + n[2] * m[2] ? q : m), V[0]);
    const w = V.filter((q) => Math.abs(q[0] * v[0] + q[1] * v[1] + q[2] * v[2] - 0.4472) < 0.01)[0];
    const e1 = norm(cross(cross(v, w), v)), e2 = cross(v, e1), an = Math.atan2(n[0] * e2[0] + n[1] * e2[1] + n[2] * e2[2], n[0] * e1[0] + n[1] * e1[1] + n[2] * e1[2]);
    const m = ((an % 1.2566) + 1.2566) % 1.2566 - 0.6283, edge = 0.292 / Math.cos(m);
    const pent = d[0] < edge, seam = !pent && d[1] - d[0] < 0.045 && d[0] > 0.36;
    cards.push({ p: n.map((x) => x * R), q: face(norm([n[0], n[1] + 0.12, n[2]])), s: [1.12, 1.12], f: pent ? INK : seam ? 0xa79f8d : PAPER, b: INK });
  }
  return done(cards, { spin: 0.22, tilt: [0.25, 0, 0.12] });
}
export function mic() {
  const prof = (p) => lathe([
    ...arcProfile(4.6, Math.PI / 2, 0.06, 0, GOLD, 10), [4.95, 0.2, INK], [4.95, -1.0, INK],
    ...arcProfile(4.6, -0.24, -0.95, 0, GOLD, 5), [2.9, -4.3, STEEL], [2.6, -5.4, STEEL], [2.45, -6, INK], [1.75, -21, INK], [1.9, -21.2, GOLD], [1.9, -22.2, GOLD], [0.01, -22.4, INK],
  ], p);
  return done(turn(tuned(prof), qeuler(0.35, 0, -0.62)), { spin: 0, sway: 0.28, axis: qeuler(0.35, 0, -0.62) });
}
export function lipstick() {
  const prof = (p) => {
    const bullet = lathe([[0.01, 13.2, RED], [1.5, 12.9, RED], [2.5, 12, RED], [2.85, 10.6, RED], [2.85, 3, RED]], p);
    for (const c of bullet) { const k = Math.max(0, (c.p[1] - 7.5) / 5.7); c.p[1] -= k * (c.p[0] + 2.85) * 0.95; if (c.p[1] > 9 && c.s[0]) c.q = qmul(qaxis(0, 0, 1, -0.5 * k), c.q); }
    return [...bullet, ...lathe([[3.3, 3.1, GOLD], [3.3, -2.6, GOLD], [4.3, -2.6, INK], [4.3, -12.4, INK], [4.42, -12.4, GOLD], [4.42, -13.4, GOLD], [0.01, -13.4, INK]], p)];
  };
  return done(turn(tuned(prof), qeuler(0.2, 0, 0.2)), { sway: 0.3 });
}

/* ---------- the steps ---------- */
export function parcel() {
  const make = (p) => {
    const W = 18, D = 14, H = 11, o = [], X = Math.PI / 2;
    const tape = (x) => (Math.abs(x) < 1.3 ? GOLD : KRAFT);
    o.push(...sheet(W, H, p, tape, qeuler(0, 0, 0), [0, 0, D / 2], KRAFT_IN), ...sheet(W, H, p, KRAFT, qeuler(0, Math.PI, 0), [0, 0, -D / 2], KRAFT_IN));
    o.push(...sheet(D, H, p, KRAFT, qeuler(0, X, 0), [W / 2, 0, 0], KRAFT_IN), ...sheet(D, H, p, KRAFT, qeuler(0, -X, 0), [-W / 2, 0, 0], KRAFT_IN));
    const F = 6.4, a = 0.62; // the four flaps, open
    o.push(...sheet(W, F, p, KRAFT_IN, qeuler(-a, 0, 0), [0, H / 2 + Math.cos(a) * F / 2 * 0.72, D / 2 + F / 2 * 0.72], KRAFT));
    o.push(...sheet(W, F, p, KRAFT_IN, qeuler(0.5, 0, 0), [0, H / 2 + F / 2 * 0.86, -D / 2 - F / 2 * 0.5], KRAFT));
    for (const s of [1, -1]) o.push(...sheet(D, F, p, KRAFT_IN, qmul(qaxis(0, 0, 1, -s * 0.85), qeuler(0, -s * X, 0)), [s * (W / 2 + F / 2 * 0.75), H / 2 + F / 2 * 0.66, 0], KRAFT));
    // what is inside, coming out: the lipstick's red box
    const g = [];
    g.push(...sheet(6, 9, p, (x, y) => (Math.abs(y) < 1 ? GOLD : RED), qeuler(0, 0, 0), [0, 0, 3]), ...sheet(6, 9, p, RED, qeuler(0, X, 0), [3, 0, 0]), ...sheet(6, 9, p, RED, qeuler(0, -X, 0), [-3, 0, 0]), ...sheet(6, 6, p, RED, qeuler(-X, 0, 0), [0, 4.5, 0]));
    o.push(...turn(g, qeuler(0.1, 0.4, -0.12), [0.5, 9.2, 0]));
    return o;
  };
  return done(turn(tuned(make), qeuler(0.42, -0.5, 0)), { sway: 0.14 });
}
export function camera() {
  const make = (p) => {
    const W = 24, H = 14.5, D = 7, o = [], X = Math.PI / 2;
    const skin = (x, y) => (y > 3.6 ? STEEL : INK);
    const inLens = (x, y) => (Math.hypot(x - 1.5, y + 0.6) < 5.1 ? null : skin(x, y));
    o.push(...sheet(W, H, p, inLens, qeuler(0, 0, 0), [0, 0, D / 2]), ...sheet(W, H, p * 1.6, skin, qeuler(0, Math.PI, 0), [0, 0, -D / 2]));
    o.push(...sheet(D, H, p, skin, qeuler(0, X, 0), [W / 2, 0, 0]), ...sheet(D, H, p, skin, qeuler(0, -X, 0), [-W / 2, 0, 0]));
    o.push(...sheet(W, D, p, STEEL, qeuler(-X, 0, 0), [0, H / 2, 0]));
    const lens = lathe([[4.2, 5.6, STEEL], [5.2, 5.6, STEEL], [5.2, 3.6, INK], [5.4, 3.6, INK], [5.4, 0, INK]], p);
    lens.push(...lathe([[0.01, 4.4, GOLD], [2.1, 4.2, GOLD], [3.3, 4.0, INK], [4.2, 5.3, INK]], p * 0.9));
    o.push(...turn(lens, qeuler(X, 0, 0), [1.5, -0.6, D / 2]));
    o.push(...turn(lathe([[0.01, 1.3, RED], [1.3, 1.3, RED], [1.3, 0, STEEL]], p * 0.8), [0, 0, 0, 1], [-8, H / 2, 0.4]));
    o.push(...turn(lathe([[0.01, 1.5, STEEL], [1.9, 1.5, STEEL], [1.9, 0, INK]], p * 0.8), [0, 0, 0, 1], [8, H / 2, 0]));
    o.push(...sheet(4, 2.2, p * 0.8, PAPER, qeuler(0, 0, 0), [-7.5, 5.2, D / 2 + 0.15]));
    return o;
  };
  return done(turn(tuned(make), qeuler(0.24, -0.42, 0.05)), { sway: 0.2 });
}
// a figure set card by card: exactly N seats inside the letters
export function figure(text) {
  const K = 1200, cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true });
  g.font = `800 ${K / 2}px "Funnel Display", sans-serif`; const w = g.measureText(text).width;
  cv.width = Math.ceil(w + 20); cv.height = Math.ceil(K * 0.56);
  g.font = `800 ${K / 2}px "Funnel Display", sans-serif`; g.fillText(text, 10, K * 0.43);
  const d = g.getImageData(0, 0, cv.width, cv.height).data, on = (x, y) => x >= 0 && y >= 0 && x < cv.width && y < cv.height && d[((y | 0) * cv.width + (x | 0)) * 4 + 3] > 120;
  const make = (p) => { const o = []; let j = 0; for (let y = p / 2; y < cv.height; y += p * 0.87, j++) for (let x = (j % 2) * p / 2; x < cv.width; x += p) if (on(x, y)) o.push([x, y]); return o; };
  let lo = 4, hi = 60; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (make(m).length > N) lo = m; else hi = m; }
  const r = rng(3), k = 1 / hi;
  const cards = make(hi).map(([x, y]) => ({ p: [x * k, -y * k, r() * 0.7], q: qeuler((r() - 0.5) * 0.34, (r() - 0.5) * 0.34, (r() - 0.5) * 0.3), s: [1.16, 1.16], f: r() < 0.965 ? INK : PAPER, b: PAPER }));
  // the last few seats: the figure holds N cards, not one less (the page invites you to count)
  for (let i = 0; cards.length < N; i++) { const c = cards[(i * 137) % cards.length]; cards.push({ ...c, p: [c.p[0] + 0.3, c.p[1] + 0.25, 1.1] }); }
  return done(cards, { flat: true });
}

/* ---------- two seasons: piles you can count. One card = 2 XP or 2 points ---------- */
export function piles() {
  const states = [[600, 600], [600, 350], [0, 350]], r = rng(12);
  const col = 15, cards = [];
  const seat = (i, cx, f) => { const layer = Math.floor(i / 20), k = i % 20, x = k % 5, z = Math.floor(k / 5); return { p: [cx + (x - 2) * 2.35 + (r() - 0.5) * 0.18, layer * 0.62, (z - 1.5) * 2.35 + (r() - 0.5) * 0.18], q: qeuler(-Math.PI / 2, 0, (r() - 0.5) * 0.12), s: [2.15, 2.15], f, b: f }; };
  for (let i = 0; i < 600; i++) cards.push({ ...seat(i, -col, INK), kind: 0, i });
  for (let i = 0; i < 600; i++) cards.push({ ...seat(i, 0, GOLD), kind: 1, i });
  // the level: a 3 that never moves
  const three = tuned((p) => { const cv = document.createElement('canvas'); cv.width = 200; cv.height = 240; const g = cv.getContext('2d', { willReadFrequently: true }); g.font = '800 300px "Funnel Display", sans-serif'; g.textAlign = 'center'; g.fillText('3', 100, 226); const d = g.getImageData(0, 0, 200, 240).data, o = []; for (let z = 0; z < 3; z++) for (let y = p * 5; y < 240; y += p * 10) for (let x = p * 5; x < 200; x += p * 10) if (d[((y | 0) * 200 + (x | 0)) * 4 + 3] > 120) o.push({ p: [col + (x - 100) / 13, (240 - y) / 13, (1 - z) * 1.1], q: qeuler((r() - 0.5) * 0.12, (r() - 0.5) * 0.12, 0), s: [p * 0.83, p * 0.83], f: RED, b: RED }); return o; }, 660, 0.3, 5);
  pad(three, 660); three.forEach((c) => cards.push({ ...c, kind: 2 }));
  const order = cards.map((c, i) => [c.p[0] + (r() - 0.5) * 4, i]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const q = qeuler(0.3, 0, 0), H = 30 * 0.62;
  return states.map((st) => {
    const out = order.map((i) => { const c = { ...cards[i] }; if (c.kind < 2 && c.i >= st[c.kind]) { c.p = [c.p[0] + 3, c.p[1] + 14, c.p[2] + 16]; c.s = [0, 0]; } return c; });
    const f = { cards: turn(out, q, [0, -H / 2 + 1, 0]), w: col * 3, h: H + 7, d: 10 };
    return f;
  });
}

/* ---------- the phone: a frame of cards around a real screen ---------- */
export const PHONE = { w: 7.8, h: 14 };
export function phone(front, side) {
  const cards = [], W = PHONE.w + 0.5, H = PHONE.h + 0.5, R = 1.15;
  const per = 2 * (W - 2 * R) + 2 * (H - 2 * R) + 2 * Math.PI * R;
  const at = (s) => { // a point of the rounded outline, and the way out
    const legs = [[W / 2 - R, H / 2, W - 2 * R, 0], [W / 2, -(H / 2 - R), H - 2 * R, -1.5708], [-(W / 2 - R), -H / 2, W - 2 * R, 3.1416], [-W / 2, H / 2 - R, H - 2 * R, 1.5708]];
    s = ((s % per) + per) % per;
    for (const [ex, ey, l, a] of legs) {
      const nx = Math.sin(-a), ny = Math.cos(a), tx = ny, ty = -nx;
      if (s < l) return [ex - tx * (l - s), ey - ty * (l - s), nx, ny];
      s -= l; const q = Math.PI / 2 * R;
      if (s < q) { const b = s / R, cx = ex - nx * R, cy = ey - ny * R, mx = nx * Math.cos(b) + tx * Math.sin(b), my = ny * Math.cos(b) + ty * Math.sin(b); return [cx + mx * R, cy + my * R, mx, my]; }
      s -= q;
    }
    return [0, 0, 0, 1];
  };
  const rows = 9, n = Math.floor(N / rows), sp = per / n;
  for (let j = 0; j < rows; j++) { // half a round section, front edge to back edge
    const b = -0.15 + (j / (rows - 1)) * (Math.PI + 0.1), T = 0.52;
    for (let i = 0; i < n; i++) {
      const [x, y, nx, ny] = at((i + (j % 2) / 2) * sp), out = Math.sin(b), z = Math.cos(b);
      cards.push({ p: [x + nx * out * 0.34, y + ny * out * 0.34, z * T], q: face([nx * out, ny * out, z * 0.9 + 0.0001], [-ny, nx, 0.001]), s: [0.26, sp * 1.25], f: j < 4 ? front : side, b: side });
    }
  }
  return done(cards, { phone: true, sway: 0.16, cx: 0, cy: 0, d: 5 }, true);
}

/* ---------- the mark ---------- */
export function mark() {
  const make = (p) => {
    const H = 22, w = 5.4, D = 4.4, sh = 8 / 22, o = [], X = Math.PI / 2; // the slash of the logo: 8 across for 22 up
    const slant = (cards) => cards.map((c) => ({ ...c, p: [c.p[0] + c.p[1] * sh, c.p[1], c.p[2]] }));
    o.push(...slant(sheet(w, H, p, GOLD, qeuler(0, 0, 0), [0, 0, D / 2])), ...slant(sheet(w, H, p * 1.5, GOLD, qeuler(0, Math.PI, 0), [0, 0, -D / 2])));
    o.push(...slant(sheet(D, H, p, GOLD, qeuler(0, X, 0), [w / 2, 0, 0])), ...slant(sheet(D, H, p, GOLD, qeuler(0, -X, 0), [-w / 2, 0, 0])));
    o.push(...slant(sheet(w, D, p, GOLD, qeuler(-X, 0, 0), [0, H / 2, 0])), ...slant(sheet(w, D, p, GOLD, qeuler(X, 0, 0), [0, -H / 2, 0])));
    const S = 32, t = 1.5; // the square around it
    for (let k = 0; k < 4; k++) for (const [dz, n] of [[t / 2, 0], [0, X]]) {
      const side = sheet(S + (n ? 0 : t), t, p, PAPER, qeuler(0, 0, 0), [0, 0, 0]);
      o.push(...turn(turn(side, qeuler(-n, 0, 0), [0, S / 2 + (n ? t / 2 : 0), dz]), qaxis(0, 0, 1, k * X)));
    }
    return o;
  };
  return done(turn(tuned(make), qeuler(0.08, -0.3, 0)), { sway: 0.3 });
}
