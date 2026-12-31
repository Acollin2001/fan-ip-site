// FAN/IP home, version 2: the page. Plain HTML first; the crowd (three.js) is loaded after the text.
// The scroll moves 1,860 cards from one shape to the next. Without WebGL 2 the shapes are pictures; with reduced motion
// each section shows its shape, still.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, body = document.body;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const T = JSON.parse($('#t').textContent);
const q = new URLSearchParams(location.search);

/* ---------- header: takes the colour of the section under it ---------- */
const header = $('.top'), sections = $$('[data-bg]');
function paintHeader() {
  let cur = sections[0];
  for (const s of sections) if (s.getBoundingClientRect().top <= 34) cur = s;
  const bg = getComputedStyle(cur).getPropertyValue("--bg").trim();
  if (header.dataset.c !== bg + cur.dataset.bg) { header.dataset.c = bg + cur.dataset.bg; header.style.backgroundColor = bg; header.dataset.bg = cur.dataset.bg; }
}
const menu = $('.menu');
menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.open = false; });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); } });

/* ---------- scroll positions ---------- */
const top = (el) => el.getBoundingClientRect().top + scrollY;
const mid = (el) => { const r = el.getBoundingClientRect(); return r.top + scrollY + r.height / 2 - innerHeight / 2; };
const narrow = () => innerWidth < 900;
const pinAt = (el, u) => top(el) + (el.offsetHeight - innerHeight) * u;

/* ---------- pinned panels: worlds and seasons ---------- */
const WORLDS = ['sport', 'artist', 'brand'];
const world = $('#world'), wCards = $$('.w-card'), wTabs = $$('.w-tabs button');
const season = $('#seasons'), sCards = $$('.s-card'), sTabs = $$('.s-tabs button'), sVals = $$('.pile b'), sNotes = $$('.pile small');
const STOPS = [0.1, 0.5, 0.9];
let wCur = -1, sCur = -1;
function pick(list, i) { list.forEach((e, k) => e.classList.toggle('on', k === i)); }
function pinned() {
  const near = (el) => { const u = (scrollY - top(el)) / Math.max(1, el.offsetHeight - innerHeight); return u < 0.3 ? 0 : u < 0.7 ? 1 : 2; };
  const w = near(world);
  if (w !== wCur) { wCur = w; pick(wCards, w); wTabs.forEach((b, k) => b.setAttribute('aria-pressed', k === w)); world.dataset.w = WORLDS[w]; world.dataset.bg = w === 2 ? 'light' : 'dark'; header.dataset.c = ''; paintHeader(); setTimeout(paintHeader, 0); stills(); }
  const s = near(season);
  if (s !== sCur) { sCur = s; pick(sCards, s); sTabs.forEach((b, k) => b.setAttribute('aria-pressed', k === s)); T.piles[s].forEach(([v, n], k) => { sVals[k].textContent = v; sNotes[k].textContent = n; }); stills(); }
}
const go = (y) => scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
wTabs.forEach((b, i) => b.addEventListener('click', () => go(pinAt(world, STOPS[i]))));
sTabs.forEach((b, i) => b.addEventListener('click', () => go(pinAt(season, STOPS[i]))));

// without WebGL: the same shapes, as pictures
const ASSETS = new URL('./stills/', import.meta.url);
function stills() {
  if (!root.classList.contains('no-gl')) return;
  $$('.still').forEach((i) => { const n = i.closest('.w-slot') ? ['ball', 'mic', 'lipstick'][Math.max(0, wCur)] : i.closest('.s-slot') ? 'piles' + Math.max(0, sCur) : i.dataset.still, u = new URL(n + '.webp', ASSETS).href; if (i.src !== u) i.src = u; });
}

/* ---------- the phone: whose app, and which side of it ---------- */
const app = $('#white-label'); let who = 0, side = 'fan', phoneTurn = 0, phoneShown = null, spinFrom = -9;
const whoTabs = $$('.who button'), sideTabs = $$('.side button'), appData = $$('.app-data');
function showApp() {
  app.dataset.brand = WORLDS[who];
  whoTabs.forEach((b, i) => b.setAttribute('aria-pressed', i === who));
  sideTabs.forEach((b) => b.setAttribute('aria-pressed', b.dataset.side === side));
  appData.forEach((d) => { d.hidden = !(+d.dataset.i === who && d.dataset.side === side); });
  const img = $('.app-still'); img.src = T.screens[who][side]; img.alt = T.alts[who][side];
  app.dataset.bg = who === 2 ? 'light' : 'dark'; header.dataset.c = ''; paintHeader();
  if (crowd) { spinFrom = clock; kick(); }
}
whoTabs.forEach((b, i) => b.addEventListener('click', () => { who = i; showApp(); }));
sideTabs.forEach((b) => b.addEventListener('click', () => { side = b.dataset.side; showApp(); }));

/* ---------- plans: the seats they fill ---------- */
const plans = $$('.plan'), seatLine = $('#seat-line'); let plan = 2;
function showPlan(i) {
  if (i === plan && seatLine.textContent) return;
  plan = i; pick(plans, i); seatLine.textContent = T.seats[i];
  if (crowd) { crowd.setBits(F.crowdPlan, planBits[i], clock, 'any'); kick(); }
}
plans.forEach((p, i) => { p.addEventListener('pointerenter', () => showPlan(i)); p.addEventListener('focusin', () => showPlan(i)); p.addEventListener('click', () => showPlan(i)); });

/* ---------- your name, written by the crowd ---------- */
const nameIn = $('#your-name'), nameForm = $('#name-form'); let nameTimer = 0;
nameIn.addEventListener('input', () => { clearTimeout(nameTimer); nameTimer = setTimeout(writeName, 160); });
function writeName() { if (crowd) { crowd.setBits(F.crowdName, forms.writeOn(F.crowdName, nameIn.value.trim() || T.yourName), clock); kick(); } }
nameForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const u = new URL(nameForm.action), n = nameIn.value.trim().slice(0, 80); if (n) u.searchParams.set('name', n);
  location.href = u.toString();
});

/* ---------- the crowd ---------- */
let crowd = null, forms = null, F = {}, planBits = [], ST = [], clock = 0, phase = 0, wide = true, raf = 0, last = 0, slow = 0, ratio = 1;
const slot = (s) => { const [d, m] = $$(s); return () => { const e = narrow() && m ? m : d; return e.getBoundingClientRect(); }; };
const canvas = $('#crowd');
function fit(r, form, fill = 0.94, mode) {
  const s = (mode === 'wide' ? r.width / form.w : Math.min(r.width / form.w, r.height / form.h)) * fill;
  return { x: r.left + r.width / 2 - innerWidth / 2, y: innerHeight / 2 - (r.top + r.height / 2), s };
}
const FRONT = [[0xef5b25, 0x16243d], [0x1b1813, 0xf3ecd9], [0xc9a24a, 0xf3e7e0]];
async function build() {
  const f = forms, small = narrow(); wide = !small;
  await Promise.all(['700 40px "Funnel Display"', '800 40px "Funnel Display"'].map((x) => document.fonts.load(x)));
  const nap = () => new Promise((r) => setTimeout(r));
  const grid = small ? [60, 31] : [93, 20];
  const tall = (s) => { const r = slot(s)(); return clamp(r.height * 0.95 / (r.width / grid[0] * grid[1] * 1.05), 0.72, 1.55); };
  F.hero = f.stand(...grid, f.GOLD, tall('.hero-slot')); F.crowdPlan = f.stand(...grid, f.GOLD, tall('.plan-slot')); F.crowdName = f.stand(...grid, 0xfffdf6, tall('.name-slot'));
  crowd.setBits(F.hero, new Float32Array(f.N), clock);
  await nap();
  F.board = f.billboard(T.board); F.heap = f.heap(); F.rings = f.rings(); await nap();
  F.ball = f.ball(); await nap(); F.mic = f.mic(); await nap(); F.lipstick = f.lipstick(); await nap();
  F.parcel = f.parcel(); await nap(); F.camera = f.camera(); await nap();
  F.figure = f.figure(T.figure); await nap(); F.piles = f.piles(); await nap();
  F.phones = FRONT.map(([a, b]) => f.phone(a, b)); await nap(); F.mark = f.mark();
  planBits = [150, 1500, f.N, f.N].map((n) => f.seatsTaken(F.crowdPlan, n));
  crowd.setBits(F.crowdPlan, planBits[plan], clock, 'any'); writeName();
  stations();
}
function stations() {
  const sm = narrow(), pins = (el, i) => () => pinAt(el, STOPS[i]);
  const step = (sel, i) => { const el = $$(sel)[i]; return () => mid(sm ? $('.slot', el) || el : el); };
  const inStep = (stage, sel, i) => () => (sm ? $('.slot', $$(sel)[i]) : $(stage)).getBoundingClientRect();
  const S = (name, form, rect, at, o = {}) => ({ name, form, rect, at, fill: 0.94, ...o });
  ST = [
    S('hero', F.hero, slot('.hero-slot'), () => 0, { mode: 'wide', fill: sm ? 1.02 : 1.03, hold: 0.12 }),
    S('board', F.board, inStep('.why-stage', '.why-step', 0), step('.why-step', 0), { fill: 0.88 }),
    S('heap', F.heap, inStep('.why-stage', '.why-step', 1), step('.why-step', 1), { fill: 0.96 }),
    S('rings', F.rings, inStep('.why-stage', '.why-step', 2), step('.why-step', 2), { fill: 1.04 }),
    S('ball', F.ball, slot('.w-slot'), pins(world, 0), { fill: 0.86 }),
    S('mic', F.mic, slot('.w-slot'), pins(world, 1), { fill: 0.98 }),
    S('lipstick', F.lipstick, slot('.w-slot'), pins(world, 2), { fill: 0.96 }),
    S('parcel', F.parcel, inStep('.how-stage', '.how-step', 0), step('.how-step', 0)),
    S('camera', F.camera, inStep('.how-stage', '.how-step', 1), step('.how-step', 1)),
    S('figure', F.figure, slot('.fig-slot'), () => mid($('#reach')), { fill: 1 }),
    ...[0, 1, 2].map((i) => S('piles' + i, F.piles[i], slot('.s-slot'), pins(season, i), { mode: 'wide', fill: 1 })),
    S('phone', F.phones[0], slot('.app-slot'), () => mid($('.app-slot')), { app: 1, fill: 0.97 }),
    S('plans', F.crowdPlan, slot('.plan-slot'), () => mid($('.plan-slot')), { mode: 'wide', fill: sm ? 1.02 : 1.0 }),
    S('name', F.crowdName, slot('.name-slot'), () => (sm ? mid($('.name-slot')) : mid($('#try'))), { mode: 'wide', fill: sm ? 1.02 : 1.03 }),
    S('mark', F.mark, slot('.end-slot'), () => Math.min(mid($('.end-slot')), root.scrollHeight - innerHeight - 1), { fill: 0.9 }),
  ];
}
// scroll -> where we are in the list: 3.4 is "40 % of the flight from shape 3 to shape 4"
function target() {
  const y = scrollY, H = innerHeight; let i = 0; const at = ST.map((s) => s.at());
  while (i < ST.length - 1 && y >= at[i + 1]) i++;
  if (i === ST.length - 1) return i;
  const gap = Math.max(1, at[i + 1] - at[i]), fly = Math.min(0.62 * H, gap * 0.72);
  // far apart: both boxes are out of sight at the middle, so the shape changes there without crossing the text
  if (gap > 1.75 * H) return y - at[i] < gap / 2 ? i : i + 1;
  const hold = ST[i].hold !== undefined ? ST[i].hold * H : (gap - fly) / 2;
  return i + clamp((y - at[i] - hold) / fly);
}
function placeOf(s) {
  const o = { form: s.form, place: fit(s.rect(), s.form, s.fill, s.mode) };
  if (s.app) {
    o.form = F.phones[who]; o.screen = T.screens[who][side];
    // a new brand: the phone goes round once, and comes back dressed
    const u = clamp((clock - spinFrom) / 1.1); if (u < 1 && !reduced) { o.place.turn = smooth(u) * Math.PI * 2; if (u < 0.42 && phoneShown) { o.form = phoneShown.form; o.screen = phoneShown.screen; } else phoneShown = { form: o.form, screen: o.screen }; } else phoneShown = { form: o.form, screen: o.screen };
  }
  return o;
}
const ptr = { x: 0, y: 0, k: 0, tx: 0, ty: 0, at: -9 };
if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', (e) => { ptr.tx = e.clientX; ptr.ty = e.clientY; ptr.at = clock; }, { passive: true });
let ringsOn = false, heroWave = 0;
function frame(ms) {
  raf = 0; if (!crowd || document.hidden) return;
  const dtr = Math.min(0.1, (ms - last) / 1000 || 0.016), dt = Math.min(0.08, dtr); last = ms; clock += dt;
  const want = target();
  if (reduced) phase = Math.round(want);
  else { const d = want - phase; phase = Math.abs(d) > 2.2 ? want : phase + d * (1 - Math.exp(-dt * 7)); if (Math.abs(want - phase) < 0.0004) phase = want; }
  const i = Math.min(ST.length - 1, Math.floor(phase)), f = phase - i, a = ST[i], b = ST[Math.min(ST.length - 1, i + 1)];
  // pointer
  ptr.x += (ptr.tx - ptr.x) * Math.min(1, dt * 14); ptr.y += (ptr.ty - ptr.y) * Math.min(1, dt * 14);
  const live = clock - ptr.at < 0.9 && !reduced ? 1 : 0; ptr.k += (live - ptr.k) * Math.min(1, dt * (live ? 9 : 2.2));
  crowd.point(ptr.x, ptr.y, ptr.k);
  crowd.look[0] += ((ptr.tx / innerWidth - 0.5) * 2 - crowd.look[0]) * dt * 3; crowd.look[1] += ((ptr.ty / innerHeight - 0.5) * 2 - crowd.look[1]) * dt * 3;
  // a wave goes round the stand now and then
  const wv = ((clock - heroWave) % 8.5) / 2.6 * 1.3 - 0.15;
  for (const s of [F.hero, F.crowdPlan, F.crowdName]) s.wave = clock > heroWave && wv < 1.3 ? wv * s.cols : -99;
  const isRings = (f < 0.5 ? a : b).name === 'rings'; if (isRings !== ringsOn) { ringsOn = isRings; if (isRings) crowd.restart(F.rings, clock); }
  const A = placeOf(a), B = f > 0 ? placeOf(b) : null;
  // nothing in sight: leave the last picture, which is empty
  const see = (o, s) => { const r = s.rect(); return r.bottom > -innerHeight * 0.4 && r.top < innerHeight * 1.4; };
  const vis = see(A, a) || (B && see(B, b));
  canvas.style.visibility = vis ? 'visible' : 'hidden';
  if (vis) {
    const light = (s) => (s.rect && ['board', 'heap', 'rings', 'parcel', 'camera', 'figure', 'piles0', 'piles1', 'piles2', 'phone', 'lipstick', 'ball', 'mic'].includes(s.name) ? 0.15 : 0);
    crowd.draw({ a: A, b: B, f: smooth(f) * 0.35 + f * 0.65, now: clock, dt, slow: dtr, still: reduced, shade: light(a) * (1 - f) + light(b) * f });
    // a slow machine gets fewer pixels, not fewer cards
    if (dtr > 0.03) slow++; else slow = Math.max(0, slow - 0.5);
    if (slow > 40 && ratio > 1) { ratio = Math.max(1, ratio - 0.35); slow = 0; crowd.resize(innerWidth, viewH(), ratio); }
  }
  if (!reduced) kick();
}
const kick = () => { if (!raf && crowd) raf = requestAnimationFrame(frame); };
const viewH = () => innerHeight;
let lastW = 0, lastH = 0;
function onResize() {
  // the address bar of a phone changes the height at every scroll: the canvas follows without starting again
  if (innerWidth === lastW && innerHeight === lastH) return; lastW = innerWidth; lastH = innerHeight;
  if (crowd) { crowd.resize(innerWidth, viewH(), ratio); if (narrow() === wide) build().then(() => { heroWord(); kick(); }); else stations(); }
  kick();
}
const heroWord = () => crowd.setBits(F.hero, forms.writeOn(F.hero, 'impact.'), clock);

function onScroll() { paintHeader(); pinned(); kick(); }
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', () => { onResize(); onScroll(); });
document.addEventListener('visibilitychange', () => { last = performance.now(); kick(); });
showApp(); showPlan(2); onScroll();

(async () => {
  const noGL = () => { root.classList.add('no-gl'); stills(); };
  try {
    if (q.has('nogl')) throw 0;
    const probe = document.createElement('canvas').getContext('webgl2'); if (!probe) throw 0; probe.getExtension('WEBGL_lose_context')?.loseContext();
    const [c, f] = await Promise.all([import('./crowd.js'), import('./forms.js')]);
    forms = f; ratio = Math.min(devicePixelRatio || 1, narrow() ? 1.75 : 2);
    crowd = c.createCrowd(canvas, { small: narrow() });
    crowd.resize(innerWidth, viewH(), ratio); lastW = innerWidth; lastH = innerHeight;
    await build();
    T.screens.forEach((s) => Object.values(s).forEach(crowd.texture)); crowd.warm();
    phase = Math.round(target());
    root.classList.add('gl'); last = performance.now(); heroWave = clock + 4; kick();
    setTimeout(() => { heroWord(); kick(); }, reduced ? 0 : 500);
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); root.classList.remove('gl'); noGL(); crowd = null; });
    if (q.has('debug')) window.__v2 = { ST, get phase() { return phase; }, target, F, crowd };
  } catch (e) { if (e) console.error(e); crowd = null; noGL(); }
})();
