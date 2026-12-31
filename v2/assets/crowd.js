// FAN/IP home, version 2: the 1,860 cards on screen. One WebGL canvas fixed over the page, one instanced mesh of cards
// (plus the people of the stand). Units are CSS pixels on the plane z = 0, so a form can be laid on any box of the page.
import * as THREE from './vendor/three.module.min.js';
import { N, rng, qmul, qaxis, qeuler, qrot, PHONE } from './forms.js';

const smooth = (x) => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const lin = (hex) => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
const linCache = new Map();
const L = (hex) => { let v = linCache.get(hex); if (!v) linCache.set(hex, v = lin(hex)); return v; };

function cardGeometry(detail) {
  // a stiff card with rounded corners, a little thickness and a slight bend: flat cards would all catch the light at once
  const r = 0.09, h = 0.5, s = new THREE.Shape();
  s.moveTo(-h + r, -h); s.lineTo(h - r, -h); s.quadraticCurveTo(h, -h, h, -h + r); s.lineTo(h, h - r); s.quadraticCurveTo(h, h, h - r, h);
  s.lineTo(-h + r, h); s.quadraticCurveTo(-h, h, -h, h - r); s.lineTo(-h, -h + r); s.quadraticCurveTo(-h, -h, -h + r, -h);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: false, curveSegments: detail ? 3 : 1 });
  g.translate(0, 0, -0.0175);
  const n = g.attributes.normal, side = new Float32Array(n.count);
  for (let i = 0; i < n.count; i++) side[i] = n.getZ(i) < -0.5 ? 1 : 0;
  g.setAttribute('aSide', new THREE.BufferAttribute(side, 1));
  return g;
}

export function createCrowd(canvas, { small }) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
  const scene = new THREE.Scene(), FOV = 22, camera = new THREE.PerspectiveCamera(FOV, 1, 100, 9000);

  // a plain studio for the reflections: a large soft light above, a strip on each side, a warm floor
  {
    const room = new THREE.Scene(), add = (c, k, w, h, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); room.add(m); };
    room.background = new THREE.Color(0x6d675c);
    add(0xffffff, 7, 9, 5, [1, 8, 3]); add(0xfff1d6, 5, 2, 9, [-8, 1, 4]); add(0xffffff, 3.5, 2, 9, [8, 2, 1]); add(0xd9c9a4, 0.7, 20, 20, [0, -8, 0]);
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(room, 0.03).texture; pm.dispose();
  }
  scene.environmentIntensity = 0.95;
  const sun = new THREE.DirectionalLight(0xfffaf0, 2.9); sun.castShadow = true;
  sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); sun.shadow.radius = 5; sun.shadow.blurSamples = small ? 8 : 14; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.5;
  scene.add(sun, sun.target);

  const mat = new THREE.MeshStandardMaterial({ roughness: 0.46, metalness: 0.12 });
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSide; attribute vec3 aFront; attribute vec3 aBack; varying vec3 vCard;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCard = mix(aFront, aBack, aSide); transformed.z += (position.x * position.x + position.y * position.y) * -0.10;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCard;').replace('#include <color_fragment>', 'diffuseColor.rgb *= vCard;')
      // gold cards are foil, the others are board
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(0.92, roughness, smoothstep(0.02, 0.3, max(vCard.r, max(vCard.g, vCard.b))));')
      .replace('#include <metalnessmap_fragment>', 'float gold = smoothstep(0.35, 0.75, vCard.r - vCard.b) * smoothstep(0.3, 0.5, vCard.g); float metalnessFactor = mix(metalness, 0.42, gold);');
  };
  const geo = cardGeometry(!small), cards = new THREE.InstancedMesh(geo, mat, N);
  const front = new Float32Array(N * 3), back = new Float32Array(N * 3);
  geo.setAttribute('aFront', new THREE.InstancedBufferAttribute(front, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('aBack', new THREE.InstancedBufferAttribute(back, 3).setUsage(THREE.DynamicDrawUsage));
  cards.instanceMatrix.setUsage(THREE.DynamicDrawUsage); cards.castShadow = cards.receiveShadow = true; cards.frustumCulled = false;
  scene.add(cards);

  // the people: shoulders and a head behind each card
  const torso = new THREE.CapsuleGeometry(0.27, 0.5, small ? 2 : 3, small ? 6 : 9), head = new THREE.SphereGeometry(0.17, small ? 7 : 10, small ? 5 : 8);
  const cloth = new THREE.MeshStandardMaterial({ roughness: 0.95 });
  const bodies = new THREE.InstancedMesh(torso, cloth, N), heads = new THREE.InstancedMesh(head, new THREE.MeshStandardMaterial({ roughness: 0.7 }), N);
  {
    const r = rng(8), c = new THREE.Color(), CL = [0x2a2620, 0x37322a, 0x4a443a, 0x1f2430, 0x5c5548, 0x7a2a26, 0xb8954a, 0x8b8474], SK = [0xe6b995, 0xc98f66, 0x9a6440, 0x6b4128, 0xf0cdb0, 0x3a2a20, 0x2a2019];
    for (let i = 0; i < N; i++) { bodies.setColorAt(i, c.set(CL[Math.floor(r() * CL.length)])); heads.setColorAt(i, c.set(SK[Math.floor(r() * SK.length)])); }
  }
  for (const m of [bodies, heads]) { m.frustumCulled = false; m.castShadow = !small; m.receiveShadow = true; m.visible = false; scene.add(m); }

  // the wall the objects throw their shadow on: the page itself
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: 0.16, color: 0x2a1c05 }));
  wall.receiveShadow = true; wall.material.depthWrite = false; wall.renderOrder = -1; wall.position.z = -260; scene.add(wall);

  // the real screen inside the phone of cards
  const glass = (() => {
    const w = PHONE.w, h = PHONE.h, r = 0.95, s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0); s.lineTo(w / 2, h / 2 - r); s.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2);
    s.lineTo(-w / 2 + r, h / 2); s.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI); s.lineTo(-w / 2, -h / 2 + r); s.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5);
    const g = new THREE.ShapeGeometry(s, 8), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, color: 0xffffff, map: new THREE.Texture() })); m.visible = false; m.matrixAutoUpdate = false;
    const b = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x15130f, side: THREE.BackSide, roughness: 0.5 })); b.visible = false; b.matrixAutoUpdate = false; // the back of the phone
    m.castShadow = true; scene.add(m, b); return { m, b };
  })();
  const textures = new Map(), loader = new THREE.TextureLoader();
  function texture(url) {
    if (!textures.has(url)) { const t = loader.load(url, (x) => { renderer.initTexture(x); }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.generateMipmaps = true; textures.set(url, t); }
    return textures.get(url);
  }

  let W = 1, H = 1, dpr = 1;
  function resize(w, h, ratio) {
    W = w; H = h; dpr = ratio; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false);
    const d = h / 2 / Math.tan(FOV / 2 * Math.PI / 180); camera.aspect = w / h; camera.position.set(0, 0, d); camera.near = d * 0.3; camera.far = d + 3000; camera.updateProjectionMatrix();
    const s = sun.shadow.camera, e = Math.max(w, h) * 0.62; s.left = -e; s.right = e; s.top = e; s.bottom = -e; s.near = 10; s.far = 5200; s.updateProjectionMatrix();
    sun.position.set(-420, 820, 1700); sun.target.position.set(0, 0, -80);
    wall.scale.set(w * 1.8, h * 1.8, 1);
  }

  // per card: when it leaves, how it tumbles
  const R = rng(4), J = Array.from({ length: N }, () => ({ o: R(), x: R() - 0.5, y: R() - 0.5, z: R(), t: R() * 6.283, ax: (() => { const a = [R() - 0.5, R() - 0.5, R() - 0.5], l = Math.hypot(...a) || 1; return a.map((v) => v / l); })(), turns: R() < 0.5 ? 1 : -1, tone: 0.93 + R() * 0.12 }));
  const lit = new Map(); // form -> how far each card has turned
  const pointer = { x: 0, y: 0, k: 0 };
  let primed = false, t = 0;

  // state of the light side of a card in a form that writes with them
  function litOf(form, i, now, dt) {
    let st = lit.get(form); if (!st) lit.set(form, st = { v: new Float32Array(N), bits: null, at: 0 });
    return st;
  }
  function setBits(form, bits, now, order = 'left') { const st = litOf(form); st.bits = bits; st.at = now; st.order = order; }
  function stepLit(form, now, dt, still) {
    const st = lit.get(form); if (!st) return;
    if (form.rings) { // a post goes round: the light leaves the centre, reaches everyone, starts again
      const T = (now - st.at) % 7.5, f = still ? 9 : T < 5.9 ? T / 3.4 : 9, off = !still && T > 5.9;
      for (let i = 0; i < N; i++) { const g = form.cards[i].ring, on = off ? 0 : g < f ? 1 : 0; st.v[i] += (on - st.v[i]) * Math.min(1, dt * (off ? 4 : 9)); }
      return;
    }
    if (!st.bits) return;
    const el = now - st.at;
    for (let i = 0; i < N; i++) {
      const c = form.cards[i], wait = still ? -1 : (st.order === 'left' ? c.col / form.cols * 0.85 : 0) + J[i].o * 0.16;
      if (el < wait) continue;
      const d = st.bits[i] - st.v[i]; if (!d) continue;
      st.v[i] = still ? st.bits[i] : Math.abs(d) < 0.01 ? st.bits[i] : st.v[i] + Math.sign(d) * Math.min(Math.abs(d), dt * 3.2);
    }
  }

  const out = { p: [0, 0, 0], q: [0, 0, 0, 1], w: 0, h: 0, f: null, b: null };
  function seatOf(form, pl, i, now, still, o) {
    const c = form.cards[i], s = pl.s, st = (form.stand || form.rings) ? lit.get(form) : null;
    let q = c.q, [x, y, z] = c.p, w = c.s[0], h = c.s[1];
    if (st) {
      let v = st.v[i];
      if (form.stand) {
        let up = 0;
        if (!still) { const wv = form.wave ?? -99, b = Math.exp(-Math.pow((c.col - wv) / 4.5, 2)); up = b * 0.42; y += Math.sin(now * 1.7 + J[i].t) * 0.025; }
        if (pointer.k > 0.01) { const dx = (x * s + pl.x - pointer.x), dy = (y * s + pl.y - pointer.y), k = Math.exp(-(dx * dx + dy * dy) / (5200)) * pointer.k; v = Math.max(v, smooth(k * 1.7)); up += k * 0.35; }
        y += up; z += up * 0.8 + v * 0.12;
        q = qmul(q, qaxis(1, 0, 0, (1 - smooth(v)) * Math.PI + Math.sin(now * 1.1 + J[i].t) * (still ? 0 : 0.05) - 0.1 * up));
        // unlit cards are held lower and look smaller: the word reads at once
        const k = 0.82 + 0.18 * v; w *= k; h *= k;
      } else q = qmul(q, qaxis(1, 0, 0, (1 - smooth(v)) * Math.PI));
    }
    const rq = pl.q, r = qrot(rq, [x, y, z]);
    let X = r[0] * s + pl.x, Y = r[1] * s + pl.y, Z = r[2] * s; q = qmul(rq, q);
    if (!st && pointer.k > 0.01 && c.s[0]) { // the cards near the pointer lift like scales
      const dx = X - pointer.x, dy = Y - pointer.y, k = Math.exp(-(dx * dx + dy * dy) / 6500) * pointer.k;
      if (k > 0.02) { const n = qrot(q, [0, 0, 1]), a = k * s * (form.phone ? 0.3 : 1.1); X += n[0] * a; Y += n[1] * a; Z += n[2] * a; q = qmul(q, qaxis(1, 0, 0, -0.55 * k)); }
    }
    o.p[0] = X; o.p[1] = Y; o.p[2] = Z; o.q = q; o.w = w * s; o.h = h * s; o.f = L(c.f); o.b = L(c.b);
  }

  const A = { ...out, p: [0, 0, 0] }, B = { ...out, p: [0, 0, 0] }, M = cards.instanceMatrix.array;
  function put(arr, i, p, q, sx, sy, sz) {
    const [x, y, z, w] = q, k = i * 16, x2 = x + x, y2 = y + y, z2 = z + z, xx = x * x2, xy = x * y2, xz = x * z2, yy = y * y2, yz = y * z2, zz = z * z2, wx = w * x2, wy = w * y2, wz = w * z2;
    arr[k] = (1 - yy - zz) * sx; arr[k + 1] = (xy + wz) * sx; arr[k + 2] = (xz - wy) * sx; arr[k + 3] = 0;
    arr[k + 4] = (xy - wz) * sy; arr[k + 5] = (1 - xx - zz) * sy; arr[k + 6] = (yz + wx) * sy; arr[k + 7] = 0;
    arr[k + 8] = (xz + wy) * sz; arr[k + 9] = (yz - wx) * sz; arr[k + 10] = (1 - xx - yy) * sz; arr[k + 11] = 0;
    arr[k + 12] = p[0]; arr[k + 13] = p[1]; arr[k + 14] = p[2]; arr[k + 15] = 1;
  }
  // forms sway or spin by themselves; the page only says where they stand
  function pose(form, pl, now, still) {
    let q = [0, 0, 0, 1];
    const par = still ? [0, 0] : api.look;
    if (form.spin !== undefined && form.tilt) q = qmul(qeuler(...form.tilt), qaxis(0, 1, 0, still ? 0.6 : now * form.spin));
    else if (form.sway) q = qeuler(par[1] * 0.12, (still ? 0 : Math.sin(now * 0.45) * form.sway) + par[0] * 0.22, 0);
    else if (form.flat || form.rings) q = qeuler(par[1] * 0.08, par[0] * 0.1, 0);
    if (pl.turn) q = qmul(q, qaxis(0, 1, 0, pl.turn));
    return { ...pl, q };
  }

  const api = {
    N, look: [0, 0], renderer,
    // the people and the phone appear later in the page: prepare them now, so that they do not stop the scroll when they do
    warm() { const all = [bodies, heads, glass.m, glass.b, wall], was = all.map((m) => m.visible); all.forEach((m) => { m.visible = true; }); renderer.compile(scene, camera); all.forEach((m, i) => { m.visible = was[i]; }); },
    setBits, texture, resize,
    point(x, y, k) { pointer.x = x - W / 2; pointer.y = H / 2 - y; pointer.k = k; },
    restart(form, now) { const st = litOf(form); st.at = now; },
    // a, b: { form, place: { x, y, s }, screen? }; f: how far from a to b
    draw({ a, b, f, now, dt, slow = dt, still, shade }) {
      const pa = pose(a.form, a.place, now, still), pb = b && f > 0 ? pose(b.form, b.place, now, still) : null;
      stepLit(a.form, now, dt, still); if (b && b.form !== a.form) stepLit(b.form, now, dt, still);
      const spread = 0.55, kc = primed && !still ? 1 - Math.exp(-slow * 6) : 1; primed = true;
      const amp = Math.min(W, 900) * 0.16;
      for (let i = 0; i < N; i++) {
        const j = J[i]; let u = 0;
        if (pb) u = smooth(Math.min(1, Math.max(0, f * (1 + spread) - (i / N * 0.65 + j.o * 0.35) * spread)));
        let o = A;
        if (u < 1) seatOf(a.form, pa, i, now, still, A);
        if (u > 0) { seatOf(b.form, pb, i, now, still, B); o = B; }
        if (u > 0 && u < 1) {
          const v = 1 - u, arc = Math.sin(Math.PI * u), qa = A.q, qb = B.q, sg = qa[0] * qb[0] + qa[1] * qb[1] + qa[2] * qb[2] + qa[3] * qb[3] < 0 ? -1 : 1;
          const p = [A.p[0] * v + B.p[0] * u + j.x * arc * amp * 1.7, A.p[1] * v + B.p[1] * u + j.y * arc * amp * 1.5, A.p[2] * v + B.p[2] * u + j.z * arc * amp * 1.3];
          let q = [qa[0] * v + qb[0] * u * sg, qa[1] * v + qb[1] * u * sg, qa[2] * v + qb[2] * u * sg, qa[3] * v + qb[3] * u * sg]; const l = Math.hypot(...q) || 1; q = q.map((x) => x / l);
          q = qmul(qaxis(...j.ax, j.turns * Math.PI * 2 * u), q);
          // in the air every card has about the same size
          const fly = Math.max(6, Math.min(13, W * 0.009)), w = (A.w * v + B.w * u) * (1 - arc * 0.6) + fly * arc * 0.6, h = (A.h * v + B.h * u) * (1 - arc * 0.6) + fly * arc * 0.6;
          put(M, i, p, q, w, h, Math.max(w, h));
          o = u < 0.5 ? A : B;
        } else put(M, i, o.p, o.q, o.w, o.h, Math.max(o.w, o.h));
        for (let c = 0; c < 3; c++) { const k = i * 3 + c; front[k] += (o.f[c] * j.tone - front[k]) * kc; back[k] += (o.b[c] * j.tone - back[k]) * kc; }
      }
      cards.instanceMatrix.needsUpdate = geo.attributes.aFront.needsUpdate = geo.attributes.aBack.needsUpdate = true;

      // the people stand up behind their cards, and sit out of sight when the cards fly
      const wa = a.form.stand ? 1 - smooth(f * 2.2) : 0, wb = pb && b.form.stand ? smooth((f - 0.55) * 2.2) : 0;
      const sf = wa >= wb ? a.form : b.form, sp = wa >= wb ? pa : pb, sw = Math.max(wa, wb);
      bodies.visible = heads.visible = sw > 0.01;
      if (sw > 0.01) {
        const MB = bodies.instanceMatrix.array, MH = heads.instanceMatrix.array;
        for (let i = 0; i < N; i++) {
          const c = sf.cards[i], up = still ? 0 : Math.exp(-Math.pow((c.col - (sf.wave ?? -99)) / 4.5, 2)) * 0.4, s = sp.s, r = qrot(sp.q, [c.p[0] + j0(i) * 0.12, c.p[1] + up - (1 - sw) * 0.9, c.p[2] - 0.42]);
          put(MB, i, [r[0] * s + sp.x, (r[1] - 0.12) * s + sp.y, r[2] * s], sp.q, s * sw, s * sw, s * sw);
          put(MH, i, [r[0] * s + sp.x, (r[1] + 0.52) * s + sp.y, (r[2] + 0.12) * s], sp.q, s * sw, s * sw, s * sw);
        }
        bodies.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = true;
      }
      // the screen follows its frame
      const ph = a.form.phone ? [pa, 1 - smooth(f * 3), a] : pb && b.form.phone ? [pb, smooth((f - 0.7) * 3.4), b] : null;
      glass.m.visible = glass.b.visible = !!ph && ph[1] > 0.01;
      if (glass.m.visible) {
        const m = new THREE.Matrix4(); put(m.elements, 0, [ph[0].x, ph[0].y, 0], ph[0].q, ph[0].s, ph[0].s, ph[0].s);
        const zoff = new THREE.Matrix4().makeTranslation(0, 0, 0.3); glass.m.matrix.copy(m).multiply(zoff); glass.b.matrix.copy(m).multiply(new THREE.Matrix4().makeTranslation(0, 0, -0.3));
        const tx = texture(ph[2].screen); if (glass.m.material.map !== tx) { glass.m.material.map = tx; }
        glass.m.material.opacity = ph[1];
      }
      // the page is just behind the object, whatever its depth
      const da = (a.form.d || 0) * pa.s, db = pb ? (b.form.d || 0) * pb.s : da; wall.position.z = -(da + (db - da) * f) * 0.5 - 40;
      wall.material.opacity = shade; wall.visible = shade > 0.01;
      renderer.render(scene, camera);
    },
  };
  const j0 = (i) => J[i].x;
  return api;
}
