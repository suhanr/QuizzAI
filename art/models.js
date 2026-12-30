/* পেজের 3D ছবিগুলোর মডেল। render.js এগুলো থেকে img/ ফোল্ডারের ছবি বানায়। */
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const C = { blue: 0x0d6adc, blueD: 0x0a4ea6, base: 0xdfe8f6, mid: 0x4f93ee, deep: 0x2a78e6, soft: 0x9dc4f8, cream: 0xf6f9fe, white: 0xffffff, ink: 0x13264a, sky: 0xc9dcf6, wood: 0x34507f, woodD: 0x22395f, skin: 0xc98f69, leaf: 0x6ea3ea, grey: 0xe6ebf3 };
const mat = (c, o = {}) => new T.MeshPhysicalMaterial({ color: c, roughness: .5, clearcoat: .35, clearcoatRoughness: .45, ...o });
const put = (m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); return m; };
const mesh = (g, c, o) => { const m = new T.Mesh(g, c.isMaterial ? c : mat(c, o)); m.castShadow = m.receiveShadow = true; return m; };
const box = (w, h, d, c, r = .08) => mesh(new RoundedBoxGeometry(w, h, d, 6, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), c);
const cyl = (r1, r2, h, c) => mesh(new T.CylinderGeometry(r1, r2, h, 64), c);
const ball = (r, c) => mesh(new T.SphereGeometry(r, 48, 32), c);
const ring = (r, t, c, arc = Math.PI * 2) => mesh(new T.TorusGeometry(r, t, 20, 90, arc), c);
const pill = (r, l, c) => mesh(new T.CapsuleGeometry(r, l, 12, 32), c);
const tube = (pts, r, c) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, "catmullrom", .15), 60, r, 14), c);
const lathe = (pts, c, smooth) => { let v = pts.map(p => new T.Vector2(...p)); if (smooth) v = new T.SplineCurve(v).getPoints(60); const m = mesh(new T.LatheGeometry(v, 96), c); m.material.side = T.DoubleSide; return m; };
const slab = (shape, depth, c, bevel = .05) => { const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 8, curveSegments: 48 }); g.center(); return mesh(g, c); };
const group = (...k) => { const g = new T.Group(); g.add(...k); return g; };
const rot = (m, x = 0, y = 0, z = 0) => { m.rotation.set(x, y, z); return m; };
const star = (R, r) => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; s[i ? "lineTo" : "moveTo"](Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); return s; };

function wheel(r = .62) {
  const g = group(ring(r, .075, C.ink), ring(r - .09, .03, C.grey), rot(cyl(.1, .1, .14, C.soft), Math.PI / 2));
  for (let i = 0; i < 10; i++) { const s = cyl(.014, .014, (r - .08) * 2, C.grey); s.rotation.z = i * Math.PI / 10; g.add(s); }
  return g;
}
function rickshaw() {
  const g = new T.Group();
  g.add(put(wheel(), -1.05, .7, .62), put(wheel(), -1.05, .7, -.62), put(wheel(), 1.45, .7, 0));
  g.add(rot(put(cyl(.05, .05, 1.3, C.ink), -1.05, .7, 0), Math.PI / 2));
  // বসার জায়গা
  g.add(put(box(1.25, .34, 1.02, C.deep, .14), -1, 1.12, 0), put(box(.85, .22, .94, C.mid, .1), -.92, 1.38, 0), rot(put(box(.2, .8, .94, C.mid, .09), -1.42, 1.72, 0), 0, 0, .16));
  g.add(put(box(.55, .09, .8, C.deep, .04), -.22, .82, 0));
  for (let i = 0; i < 7; i++) g.add(put(ball(.055, C.soft), -1.5 + i * .165, 1.1, .54));
  // হুড
  const a0 = T.MathUtils.degToRad(62), a1 = T.MathUtils.degToRad(196), R = .98, cx = -.98, cy = 1.72;
  const arc = new T.Shape(); arc.absarc(0, 0, R, a0, a1, false); arc.absarc(0, 0, R - .06, a1, a0, true);
  g.add(put(slab2(arc, 1.12, C.white), cx, cy, 0));
  const side = new T.Shape(); side.moveTo(-.12, -.1); side.absarc(0, 0, R, T.MathUtils.degToRad(100), a1, false); side.closePath();
  g.add(put(slab2(side, .05, C.soft), cx, cy, .56), put(slab2(side, .05, C.soft), cx, cy, -.56));
  for (const d of [62, 95, 128, 162, 194]) { const a = T.MathUtils.degToRad(d), x = cx + Math.cos(a) * (R + .015), y = cy + Math.sin(a) * (R + .015); g.add(rot(put(pill(.035, 1.14, C.blue), x, y, 0), Math.PI / 2)); }
  for (let i = 0; i < 9; i++) { const a = T.MathUtils.degToRad(62); g.add(put(ball(.06, C.blue), cx + Math.cos(a) * R + .02, cy + Math.sin(a) * R - .07, -.54 + i * .135)); }
  // ফ্রেম
  const f = .052;
  g.add(tube([[-.5, .78, .2], [.35, .68, 0]], f, C.deep), tube([[-.5, .78, -.2], [.35, .68, 0]], f, C.deep), tube([[.35, .68, 0], [.12, 1.5, 0]], f, C.deep), tube([[.35, .68, 0], [1.12, 1.5, 0]], f, C.deep), tube([[.18, 1.32, 0], [1.1, 1.5, 0]], f, C.deep));
  g.add(tube([[1.45, .7, .11], [1.17, 1.42, .1], [1.08, 1.8, 0]], f, C.ink), tube([[1.45, .7, -.11], [1.17, 1.42, -.1], [1.08, 1.8, 0]], f, C.ink));
  g.add(tube([[.82, 1.86, .42], [1.05, 1.92, .26], [1.09, 1.82, 0], [1.05, 1.92, -.26], [.82, 1.86, -.42]], .045, C.ink), rot(put(pill(.065, .16, C.deep), .78, 1.85, .42), 0, 0, 1.45), rot(put(pill(.065, .16, C.deep), .78, 1.85, -.42), 0, 0, 1.45));
  const saddle = ball(.2, C.ink); saddle.scale.set(1.35, .42, .8); g.add(put(saddle, .08, 1.56, 0));
  g.add(rot(put(cyl(.17, .17, .05, C.soft), .35, .68, .06), Math.PI / 2), put(box(.24, .06, .16, C.ink, .03), .56, .5, .2), put(box(.24, .06, .16, C.ink, .03), .14, .86, -.2));
  const lamp = ball(.11, C.soft); g.add(put(lamp, 1.28, 1.56, 0));
  return g;
}
function slab2(shape, depth, c) { const m = mesh(new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 4, curveSegments: 60 }), c); m.geometry.translate(0, 0, -depth / 2); return m; }
const tree = (s, c = C.leaf) => { const g = group(put(cyl(.07, .1, .6, C.wood), 0, .3, 0), put(ball(.42, c), 0, .92, 0), put(ball(.3, c), .26, .72, .12), put(ball(.27, c), -.26, .7, .08)); g.scale.setScalar(s); return g; };
const cup = () => {
  const g = group(lathe([[0, 0], [.42, 0], [.5, .08], [.68, .72], [.72, .98], [.66, .98], [.6, .7], [.44, .12], [0, .1]], C.cream), put(cyl(.64, .64, .03, 0xb9774a), 0, .82, 0), lathe([[0, -.1], [.6, -.1], [1.05, .04], [1.03, .09], [.6, -.02], [0, -.02]], C.mid));
  g.add(rot(put(ring(.25, .07, C.cream), .84, .52, 0), 0, 0, 0)); return g;
};
const paper = (c = C.white, lines = 3) => { const g = group(box(.95, .045, 1.25, c, .02)); for (let i = 0; i < lines; i++) g.add(put(box(i === lines - 1 ? .4 : .65, .02, .07, c === C.soft ? C.mid : C.sky, .01), i === lines - 1 ? -.12 : 0, .03, -.32 + i * .25)); return g; };

export const MODELS = {
  hero: { size: [1280, 1000], cam: [4.9, 3.9, 8.8], at: [.05, .78, 0], fov: 32.5, make() {
    const base = put(cyl(2.75, 2.85, .34, C.base), 0, -.17, 0), road = put(box(5.1, .06, 1.75, 0x13264a, .03), 0, .02, 0), g = group(put(cyl(2.85, 2.7, .22, C.cream), 0, -.42, 0), base, road);
    for (let i = -2; i <= 2; i++) g.add(put(box(.5, .02, .1, C.cream, .01), i * .98, .06, .02));
    const r = rickshaw(); r.scale.setScalar(.95); g.add(put(r, -.1, .05, .1), put(tree(1.05), -1.5, 0, -1.65), put(tree(.8, 0x93bbf2), -.5, 0, -2.05), put(tree(.95), 1.75, 0, -1.5));
    const sign = group(put(cyl(.05, .05, 1.35, C.woodD), 0, .67, 0), put(box(.95, .44, .1, C.soft, .1), .08, 1.3, 0), put(box(.5, .07, .04, C.woodD, .02), .08, 1.36, .06), put(box(.32, .07, .04, C.woodD, .02), 0, 1.22, .06)); g.add(rot(put(sign, .75, 0, -1.6), 0, .3, 0));
    g.add(put(ball(.17, C.leaf), -1.8, .1, 1.35), put(ball(.12, 0x93bbf2), -1.55, .06, 1.5), put(ball(.14, C.leaf), 1.7, .08, 1.5));
    return g; } },
  rickshaw: { size: [560, 440], cam: [2.2, 2.1, 9], at: [.05, 1.33, 0], fov: 22, flat: true, make: rickshaw },
  chacha: { size: [560, 600], cam: [.9, 1.9, 8], at: [0, 1.38, 0], fov: 25, flat: true, make() {
    const g = new T.Group(), body = lathe([[0, 0], [1, 0], [1.14, .1], [1.14, .32], [.98, .66], [.6, .92], [0, 1]], C.blue, true); body.scale.z = .8; g.add(body);
    g.add(rot(put(ring(.42, .17, C.mid), 0, .98, .04), Math.PI / 2));
    const head = ball(.8, C.skin); head.scale.set(.95, 1.06, .93); g.add(put(head, 0, 1.75, 0), put(ball(.17, C.skin), -.78, 1.7, 0), put(ball(.17, C.skin), .78, 1.7, 0));
    const hair = mesh(new T.SphereGeometry(.86, 48, 32, 0, 7, 0, 1.25), C.white, { roughness: .8 }); hair.scale.set(.97, 1, .98); g.add(rot(put(hair, 0, 1.83, -.09), -.42)); for (const s of [-1, 1]) g.add(put(ball(.2, C.white), s * .7, 1.98, -.02));
    for (const s of [-1, 1]) { g.add(put(ring(.235, .042, C.ink), s * .3, 1.8, .76), put(ball(.075, C.ink), s * .28, 1.79, .72)); const b = pill(.05, .2, C.white); g.add(rot(put(b, s * .3, 2.13, .68), 0, 0, 1.57 - s * .16)); const m = pill(.115, .27, C.white); g.add(rot(put(m, s * .2, 1.42, .74), 0, s * .35, 1.57 - s * .38)); }
    g.add(put(ring(.075, .032, C.ink, Math.PI), 0, 1.81, .78)); const n = ball(.14, 0xbf835d); g.add(put(n, 0, 1.6, .8)); const sm = ring(.17, .03, 0x9b5d48, Math.PI); g.add(rot(put(sm, 0, 1.28, .67), .25, 0, Math.PI));
    return g; } },
  answer: { fov: 26, at: [.08, 1.02, 0], make: () => { const g = group(put(cup(), -.15, .1, .25)), sh = new T.Shape(); const w = .85, h = .55, r = .28; sh.moveTo(-w + r, -h); sh.lineTo(-.35, -h); sh.lineTo(-.5, -h - .35); sh.lineTo(0, -h); sh.lineTo(w - r, -h); sh.quadraticCurveTo(w, -h, w, -h + r); sh.lineTo(w, h - r); sh.quadraticCurveTo(w, h, w - r, h); sh.lineTo(-w + r, h); sh.quadraticCurveTo(-w, h, -w, h - r); sh.lineTo(-w, -h + r); sh.quadraticCurveTo(-w, -h, -w + r, -h);
    const b = group(slab(sh, .2, C.blue)); for (const x of [-.4, 0, .4]) b.add(put(ball(.12, C.cream), x, .1, .16)); g.add(rot(put(b, .35, 1.95, -.25), 0, .1, .04)); return g; } },
  learn: { fov: 23, at: [.08, .85, 0], make: () => { const g = group(put(cyl(.62, .62, 1.25, mat(0xe4eefb, { transparent: true, opacity: .55, roughness: .15 })), 0, .72, 0), put(cyl(.54, .54, .72, C.white), 0, .5, 0), put(cyl(.68, .68, .34, C.deep), 0, 1.48, 0), put(cyl(.2, .2, .14, C.soft), 0, 1.7, 0));
    g.add(put(box(.7, .4, .06, C.soft, .06), 0, .68, .6)); const sp = group(pill(.055, 1.15, C.wood)); const bowl = ball(.27, C.wood); bowl.scale.set(1, .5, 1.25); sp.add(put(bowl, 0, -.75, 0)); g.add(rot(put(sp, 1.02, .28, .75), 1.45, 0, -.55)); const pile = ball(.3, C.white); pile.scale.y = .38; g.add(put(pile, -.85, .05, .7)); return g; } },
  table: { make: () => { const g = group(put(box(2.5, .2, 1.65, C.wood, .09), 0, 1.05, 0)); for (const x of [-1, 1]) for (const z of [-.6, .6]) g.add(put(cyl(.1, .075, .95, C.woodD), x, .48, z)); g.add(rot(put(paper(), -.6, 1.2, .05), 0, .25, 0), rot(put(paper(), .12, 1.24, -.05), 0, -.15, 0), rot(put(paper(), .68, 1.29, .1), 0, -.4, 0), rot(put(paper(C.soft), 1.2, .06, .95), 0, .6, 0)); return g; } },
  wrong: { fov: 21, at: [.08, .85, 0], make: () => { const g = group(rot(put(paper(C.white, 4), -.2, .55, -.1), 1.15, 0, .06)); g.children[0].scale.setScalar(1.55); const l = group(ring(.55, .11, C.blue), rot(cyl(.5, .5, .05, mat(0xd5e6fb, { transparent: true, opacity: .5, roughness: .1 })), Math.PI / 2), rot(put(pill(.11, .7, C.mid), .68, -.68, 0), 0, 0, .785), put(box(.13, .42, .1, C.deep, .06), 0, .12, .06), put(ball(.085, C.deep), 0, -.24, .06)); g.add(rot(put(l, .35, 1.05, .75), -.12, -.1, 0)); return g; } },
  brief: { fov: 22, at: [.08, .85, 0], make: () => { const g = group(box(2, 1.35, .22, C.mid, .1)); const f = new T.Shape(); f.moveTo(-.93, .3); f.lineTo(.93, .3); f.lineTo(.08, -.42); f.quadraticCurveTo(0, -.48, -.08, -.42); f.closePath(); g.add(put(slab(f, .05, 0x7db0f5, .04), 0, .27, .13)); g.add(rot(put(cyl(.17, .17, .08, C.deep), 0, -.05, .2), Math.PI / 2)); const pin = group(lathe([[0, 0], [.1, .16], [.34, .58], [.38, .78], [.3, 1.02], [.14, 1.14], [0, 1.16]], C.blue), put(ball(.17, C.cream), 0, .78, .27)); const o = group(rot(put(g, 0, .78, 0), -.12, .22, 0)); o.add(put(pin, .82, .62, .72)); return o; } },
  boxes: { make: () => { const g = new T.Group(), c = [[C.blue, C.base], [C.soft, C.cream], [C.mid, 0xb5d2fa], [C.sky, 0xf1f6fd]]; [[-.62, .5, -.3], [.62, .5, -.3], [-.4, 1.5, -.3], [.8, .42, .95]].forEach((p, i) => { const s = i === 3 ? .85 : 1, b = group(box(1, 1, 1, c[i][0], .13), put(box(.56, .56, .06, c[i][1], .1), 0, 0, .5), put(box(.56, .06, .56, c[i][1], .03), 0, .5, 0)); b.scale.setScalar(s); g.add(rot(put(b, ...p), 0, [.08, -.06, .3, .4][i], 0)); }); return g; } },
  steps: { make: () => { const g = new T.Group(), c = [C.sky, C.base, 0x5b9af0, C.blue]; for (let i = 0; i < 4; i++) g.add(put(box(.58, .4 * (i + 1), 1.25, c[i], .08), -.95 + i * .6, .2 * (i + 1), 0)); g.add(put(cyl(.04, .04, 1, C.woodD), .9, 2.05, 0)); const f = new T.Shape(); f.moveTo(0, 0); f.lineTo(-.72, .22); f.lineTo(0, .46); f.closePath(); g.add(put(slab(f, .05, C.deep, .04), .5, 2.3, 0)); return g; } },
  safe: { fov: 22, at: [.08, .85, 0], make: () => { const g = group(put(box(1.6, 1.25, .62, C.soft, .2), 0, .66, 0)); const s = ring(.48, .13, C.blue, Math.PI); g.add(put(s, 0, 1.55, 0), put(cyl(.13, .13, .4, C.blue), .48, 1.4, 0), put(cyl(.13, .13, .4, C.blue), -.48, 1.4, 0), rot(put(cyl(.19, .19, .06, C.ink), 0, .78, .31), Math.PI / 2), put(box(.14, .4, .06, C.ink, .05), 0, .55, .31)); return group(rot(g, 0, .25, 0)); } },
  exam: { fov: 25, at: [.08, .85, 0], make: () => { const g = group(lathe([[0, 0], [.62, 0], [.62, .16], [.2, .3], [.13, .62], [.3, .78], [.72, 1.15], [.82, 1.9], [.74, 1.9], [.64, 1.22], [.2, .88], [0, .86]], C.soft), put(cyl(.72, .78, .26, C.blue), 0, -.1, 0)); for (const s of [-1, 1]) g.add(rot(put(ring(.3, .075, C.soft), s * .86, 1.42, 0), 0, 0, 0)); g.add(put(slab(star(.36, .17), .06, C.cream, .04), 0, 1.45, .78)); return group(put(g, 0, .24, 0)); } }
};

export async function draw(name) {
  const m = MODELS[name], [w, h] = m.size || [480, 480], S = 2;
  const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setSize(w * S, h * S, false); r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.02;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  const s = new T.Scene(), pm = new T.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), .05).texture; s.environmentIntensity = .62;
  const obj = m.make(); s.add(obj);
  // নরম ছায়ার জন্য একটা বড় আলোর বদলে পাশাপাশি আটটা ছোট আলো
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, q = i % 2 ? 2.1 : 1, sun = new T.DirectionalLight(0xfff3e2, 2.1 / 8);
    sun.position.set(-1.3 + Math.cos(a) * q, 9, 2.2 + Math.sin(a) * q); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.bias = -.0008; sun.shadow.normalBias = .02;
    Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, far: 24 }); s.add(sun);
  }
  s.add(new T.HemisphereLight(0xeaf6ff, 0xf3e3d3, .55));
  if (!m.flat) { const f = new T.Mesh(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({ color: 0x0b1a36, opacity: .15 })); f.rotation.x = -Math.PI / 2; f.position.y = name === "hero" ? -.53 : 0; f.receiveShadow = true; s.add(f); }
  const cam = new T.PerspectiveCamera(m.fov || 27, w / h, .1, 60); cam.position.set(...(m.cam || [3, 3.5, 7.4])); cam.lookAt(...(m.at || [.08, 1.02, 0]));
  r.render(s, cam);
  return r.domElement.toDataURL("image/png");
}
