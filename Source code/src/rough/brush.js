// The DentIQ brush: a light metal body, a foam paste pod, and a spring pump. Units are roughly centimetres; bristles face +z.
import { AmbientLight, BufferGeometry, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, Color, CylinderGeometry, DirectionalLight, DoubleSide, Float32BufferAttribute, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PerspectiveCamera, Plane, PMREMGenerator, RepeatWrapping, Scene, Shape, ShapeGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3, WebGLRenderer } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const TAU = Math.PI * 2, clamp = (v) => Math.min(1, Math.max(0, v));
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function brushed(draw, x, y) {
  const c = document.createElement('canvas'); c.width = c.height = 256; draw(c.getContext('2d')); const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(x, y); return t;
}
const streaks = () => brushed((g) => { g.fillStyle = '#8c8c8c'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '40,40,40'},${rnd() * 0.16})`; g.fillRect(0, rnd() * 256, 256, 0.5 + rnd()); } }, 1, 2);
const netting = () => brushed((g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#fff'; g.lineWidth = 9; for (let i = 0; i <= 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } }, 1.6, 1.6);
const lathe = (p, m) => new Mesh(new LatheGeometry(p.map(([x, y]) => new Vector2(x, y)), 72), m);
const dome = (r, h, y, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI / 2; return [Math.sin(a) * r, y + h - Math.cos(a) * h]; });
/** Skin over a stack of circles [y, z, radius]. */
function loft(S, m) {
  const n = 60, P = [], I = [], U = [];
  S.forEach(([y, z, r], j) => { for (let i = 0; i <= n; i++) { const a = (i / n) * TAU; P.push(Math.sin(a) * r, y, z + Math.cos(a) * r); U.push(i / n, j / S.length); } });
  for (let j = 0; j < S.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return new Mesh(g, m);
}
const curve = (p) => new CatmullRomCurve3(p.map((q) => new Vector3(...q)));

const NECK = [[2.6, 0, 1.86], [2.75, 0, 1.82], [3.2, -0.13, 1.62], [3.9, -0.42, 1.24], [4.6, -0.76, 0.88], [5.2, -0.96, 0.66], [5.9, -1.05, 0.54], [7.4, -1.08, 0.48], [8.6, -1.08, 0.44], [8.9, -1.08, 0.34]];
function build() {
  const all = new Group(), knife = new Plane(new Vector3(-1, 0, 0), 9), cut = { clippingPlanes: [knife], clipShadows: false }, lines = streaks();
  const mat = (color, o = {}) => new MeshPhysicalMaterial({ color, roughness: 0.45, side: DoubleSide, ...o }), metal = (c, r) => mat(c, { metalness: 1, roughness: r, roughnessMap: lines, ...cut });
  const M = { alu: metal('#d3dbdd', 0.52), mint: metal('#74cfbf', 0.5), white: mat('#f8fcfb', { roughness: 0.28, clearcoat: 0.6 }), teal: mat('#138576', { roughness: 0.35 }), tealCut: mat('#138576', { roughness: 0.35, ...cut }), paste: mat('#2f74e0', { roughness: 0.2, clearcoat: 0.6, ...cut }), pod: mat('#bcd8ff', { roughness: 0.08, transparent: true, opacity: 0.34, depthWrite: false, ...cut }), glass: mat('#a9dcd3', { roughness: 0.06, transparent: true, opacity: 0.55, depthWrite: false, ...cut }), spring: mat('#ff6f78', { roughness: 0.28, clearcoat: 0.7 }), steel: mat('#cfd8da', { metalness: 1, roughness: 0.16 }), floss: mat('#ffffff', { roughness: 0.8 }), foam: mat('#e9f7ff', { roughness: 0.35, clearcoat: 0.3 }), face: mat('#5d7074', { roughness: 0.6 }), faceMint: mat('#2fa08e', { roughness: 0.6 }), facePaste: mat('#3f83ea', { roughness: 0.4 }) };
  const add = (p, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); p.add(m); return m; }, part = (y = 0) => { const g = add(all, new Group(), 0, y, 0); g.userData.y = y; return g; };
  const faces = [];
  /** The flat edge you see where a wall is sliced. Points are [z, y]. */
  const slice = (p, pts, m) => { const s = new Shape(pts.map(([z, y]) => new Vector2(-z, y))), f = add(p, new Mesh(new ShapeGeometry(s), m), 0.002, 0, 0); f.rotation.y = Math.PI / 2; faces.push(f); };
  const walls = (p, out, inn, m) => { for (const s of [1, -1]) slice(p, [...out.map(([r, y]) => [s * r, y]), ...[...inn].reverse().map(([r, y]) => [s * r, y])], m); };

  // Floss spool, in a cap that closes the bottom.
  const base = part(); add(base, lathe([...dome(1.74, 1.7, 0), [1.76, 1.9], [1.58, 1.9], [1.56, 1.7]], M.mint));
  const coil = add(base, new Group(), 0, 1.25, 0); for (let j = 0; j < 9; j++) for (let i = 0; i < 4; i++) { const t = add(coil, new Mesh(new TorusGeometry(0.62 + i * 0.2, 0.1, 8, 44), M.floss), 0, -0.45 + j * 0.17, 0); t.rotation.x = Math.PI / 2; }
  add(base, new Mesh(new CylinderGeometry(0.5, 0.5, 1.7, 28), M.teal), 0, 1.45, 0);
  const lip = add(base, new Mesh(new TorusGeometry(0.2, 0.075, 10, 28), M.teal), 0.75, 0.2, 0.5); lip.rotation.set(1.1, 0.3, 0);
  add(base, new Mesh(new TubeGeometry(curve([[0.75, 0.18, 0.5], [0.85, -0.4, 0.6], [0.55, -1, 0.7], [0.95, -1.6, 0.6], [1.5, -1.9, 0.5]]), 40, 0.055, 8), M.floss));

  // Metal handle: a thin tube with a ribbed grip.
  const shell = part(), rib = Array.from({ length: 61 }, (_, i) => [1.78 + 0.035 * Math.cos((i / 60) * TAU * 10), 3 + (i / 60) * 3]);
  const outer = [[1.76, 1.95], [1.78, 2.6], ...rib, [1.8, 6.4], [1.8, 10]]; add(shell, lathe([...outer, [1.62, 10], [1.62, 1.95], [1.76, 1.95]], M.alu)); walls(shell, outer, [[1.6, 1.95], [1.6, 10]], M.face);
  const light = add(shell, new Mesh(new CapsuleGeometry(0.1, 0.5, 6, 16), new MeshBasicMaterial({ color: '#8ff5df', clippingPlanes: [knife] })), 0, 8.2, 1.78); light.scale.z = 0.4;

  // Foam paste pod.
  const pod = part(); add(pod, lathe([...dome(1.5, 1.35, 2.05), [1.5, 7], [1.36, 7.25], [0.35, 7.25]], M.pod)).renderOrder = 4; const paste = add(pod, new Group(), 0, 2.15, 0);
  add(paste, lathe([...dome(1.42, 1.28, 0), [1.42, 4.6], [0.16, 4.6]], M.paste)); slice(paste, [...dome(1.42, 1.28, 0).map(([r, y]) => [r, y]), [1.42, 4.6], [-1.42, 4.6], ...dome(1.42, 1.28, 0).reverse().map(([r, y]) => [-r, y])], M.facePaste);

  // The pump: dip tube, one-way valve, spring, piston, mesh.
  const dip = part(); add(dip, new Mesh(new CylinderGeometry(0.17, 0.17, 4.8, 20, 1, true), mat('#eafaf6', { roughness: 0.15, transparent: true, opacity: 0.9 })), 0, 5.05, 0);
  const valve = part(); add(valve, lathe([[0.17, 7.4], [0.26, 7.55], [0.3, 7.7], [1.05, 7.72], [1.05, 10.05], [0.97, 10.05], [0.97, 7.84], [0.3, 7.84]], M.glass)).renderOrder = 5; walls(valve, [[0.2, 7.55], [0.3, 7.7], [1.08, 7.7], [1.08, 10.05]], [[0.12, 7.72], [0.24, 7.86], [0.94, 7.86], [0.94, 10.05]], M.faceMint);
  const ball = add(valve, new Mesh(new SphereGeometry(0.23, 28, 20), M.steel), 0, 7.95, 0);
  const dose = add(valve, new Group(), 0, 7.86, 0); add(dose, lathe([[0, 0], [0.92, 0], [0.92, 1.55], [0, 1.55]], M.paste)); slice(dose, [[0.93, 0], [0.93, 1.55], [-0.93, 1.55], [-0.93, 0]], M.facePaste);
  const spring = part(7.92); const wire = curve(Array.from({ length: 121 }, (_, i) => [Math.cos((i / 120) * TAU * 6) * 0.66, (i / 120) * 1.42, Math.sin((i / 120) * TAU * 6) * 0.66])); add(spring, new Mesh(new TubeGeometry(wire, 420, 0.085, 10), M.spring));
  const piston = part(); add(piston, lathe([[0.3, 9.42], [0.93, 9.42], [0.96, 9.5], [0.96, 9.72], [0.93, 9.8], [0.32, 9.8], [0.32, 11.1], [0.2, 11.1], [0.2, 9.42], [0.3, 9.42]], M.tealCut)); walls(piston, [[0.96, 9.42], [0.96, 9.8], [0.34, 9.8], [0.34, 11.1]], [[0.18, 9.42], [0.18, 11.1]], M.teal);
  const mesh = part(); const net = netting(); net.repeat.set(3, 3);
  const disc = add(mesh, new Mesh(new CylinderGeometry(1.2, 1.2, 0.02, 48), new MeshPhysicalMaterial({ color: '#e8f1f2', metalness: 0.9, roughness: 0.25, alphaMap: net, alphaTest: 0.4, side: DoubleSide })), 0, 11.5, 0); add(mesh, lathe([[1.18, 11.38], [1.34, 11.38], [1.34, 11.62], [1.18, 11.62], [1.18, 11.38]], M.steel)); void disc;

  // Shoulder and neck carry the foam to the bristles.
  const top = part(10); const skirt = [[1.82, 0], [1.9, 0.08], [1.9, 2.5], [1.86, 2.6]]; add(top, lathe([...skirt, [1.7, 2.6], [1.7, 0], [1.82, 0]], M.mint)); walls(top, skirt, [[1.7, 0], [1.68, 2.6]], M.faceMint); add(top, loft(NECK, M.alu));
  for (const s of [1, -1]) slice(top, [...NECK.map(([y, z, r]) => [z + s * r, y]), ...[...NECK].reverse().map(([y, z, r]) => [z + s * (r - 0.13), y])], M.face);
  const pipe = curve([[0, 1.7, 0], [0, 2.6, -0.02], [0, 3.6, -0.36], [0, 4.6, -0.78], [0, 5.9, -1.05], [0, 7.6, -1.08], [0, 8.75, -1.08], [0, 9.15, -0.75], [0, 9.2, 0.1]]);
  const flow = Array.from({ length: 150 }, (_, i) => ({ u: i / 150, r: 0.09 + rnd() * 0.12, a: rnd() * TAU, d: rnd() })), bubbles = new InstancedMesh(new SphereGeometry(1, 12, 9), M.foam, 150); bubbles.frustumCulled = false; top.add(bubbles);
  const air = new InstancedMesh(new SphereGeometry(1, 12, 9), mat('#ffffff', { roughness: 0.2, transparent: true, opacity: 0.85 }), 26); air.frustumCulled = false; top.add(air);

  // Slow-motion extras: paste climbing through the piston, and the next dose climbing the dip tube.
  const drips = new InstancedMesh(new SphereGeometry(1, 16, 12), mat('#4b93ff', { roughness: 0.25, clearcoat: 0.6 }), 46); drips.frustumCulled = false; piston.add(drips);
  const sips = new InstancedMesh(new SphereGeometry(1, 16, 12), mat('#4b93ff', { roughness: 0.25, clearcoat: 0.6 }), 12); sips.frustumCulled = false; dip.add(sips);

  // Round head, facing forward, with the sensor chip on its back.
  const head = part(19.2); head.position.z = -0.55; const plate = add(head, new Mesh(new CylinderGeometry(1.2, 1.08, 0.75, 56), M.white)); plate.rotation.x = Math.PI / 2; add(head, new Mesh(new TorusGeometry(1.18, 0.07, 12, 60), M.teal), 0, 0, 0.36);
  const spots = []; for (let r = 0; r < 6; r++) for (let i = 0, n = r ? r * 8 : 1; i < n; i++) spots.push([Math.cos((i / n) * TAU + r) * r * 0.2, Math.sin((i / n) * TAU + r) * r * 0.2, r]);
  const bristles = new InstancedMesh(new CapsuleGeometry(0.052, 1, 4, 8), mat('#fff', { roughness: 0.55 }), spots.length), q = new Matrix4(); spots.forEach(([x, y, r], i) => { q.makeRotationX(Math.PI / 2).setPosition(x, y, 0.85 + (r === 5 ? 0.08 : 0)); bristles.setMatrixAt(i, q); bristles.setColorAt(i, new Color(r === 5 || r === 2 ? '#7fd0c1' : '#fff')); }); head.add(bristles);
  const blob = add(head, new Group(), 0, 0, 1.4); [[0, 0, 0, 0.5], [0.42, 0.14, -0.02, 0.36], [-0.4, 0.1, 0, 0.38], [0.06, 0.44, 0, 0.35], [-0.1, -0.42, 0, 0.36], [0.34, -0.3, 0, 0.3], [0.02, 0.05, 0.34, 0.33], [-0.34, 0.36, 0.1, 0.24], [0.4, 0.42, 0.05, 0.2]].forEach(([x, y, z, r]) => add(blob, new Mesh(new SphereGeometry(r, 24, 18), M.foam), x, y, z));
  const chip = part(19.2); chip.position.z = -0.97; add(chip, new Mesh(new RoundedBoxGeometry(0.95, 0.95, 0.2, 4, 0.08), M.teal)); const core = add(chip, new Mesh(new RoundedBoxGeometry(0.45, 0.45, 0.1, 3, 0.04), new MeshBasicMaterial({ color: '#b9fff0' })), 0, 0, -0.12);
  return { all, knife, faces, paste, dose, ball, spring, pipe, flow, bubbles, air, drips, sips, blob, core, parts: { base, shell, pod, dip, valve, spring, piston, mesh, top, head, chip } };
}
/** How far each part slides along the brush when it is pulled apart, and where its label points. */
const AWAY = { base: [-10.3, 1], shell: [-8.5, 6], pod: [0.6, 5], dip: [5.6, 5], valve: [5.9, 8.8], spring: [8.6, 0.7], piston: [9.7, 10.2], mesh: [10.45, 11.5], top: [13.2, 5.2], head: [13.6, 0], chip: [16, 0] };

window.brushModel = (canvas, onDraw) => {
  const r = new WebGLRenderer({ canvas, antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.localClippingEnabled = true;
  const scene = new Scene(), cam = new PerspectiveCamera(20, 1, 1, 600), b = build(), lean = new Group();
  const pm = new PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; scene.environmentIntensity = 1.05;
  lean.add(b.all); scene.add(lean, new AmbientLight('#fff', 0.5)); const sun = new DirectionalLight('#fff', 2.2); sun.position.set(-8, 14, 12); scene.add(sun);
  // apart 0-1, cut 0-1 (slices the brush in half), stroke 0-1 (pump pressed), foam 0-1, len: how many units to fit, y: which point to centre on.
  const now = { turn: 0.5, apart: 0, cut: 0, stroke: 0, foam: 0, lean: 0, y: 10, len: 25, wide: 8, side: 0, slow: 0, drip: 0, air: 0, fizz: 0, sip: 0, clock: 0 }, goal = { ...now }, SPEED = { stroke: 9, foam: 3, apart: 5 };
  let frame = 0, last = 0, spin = 0, shown = false, wasUp = 0; const m4 = new Matrix4(), v = new Vector3(), n3 = new Vector3();
  const draw = (t) => {
    const dt = Math.min(0.05, Math.max(0, (t - last) / 1000) || 0.016); last = t; goal.turn += spin * dt; let busy = spin !== 0;
    for (const n in goal) { const d = goal[n] - now[n]; if (Math.abs(d) > 0.0008) { now[n] += d * (1 - Math.exp(-dt * (SPEED[n] || 8))); busy = true; } else now[n] = goal[n]; }
    const s = now.stroke * 0.82, e = now.apart; for (const n in b.parts) { const p = b.parts[n]; p.position.y = p.userData.y + AWAY[n][0] * e - (['piston', 'mesh', 'top', 'head', 'chip'].includes(n) ? s : 0); }
    b.parts.chip.position.z = -0.97 - e * 0.4; b.spring.scale.y = 1 - s / 1.42 * 0.98; b.dose.visible = e < 0.02; b.dose.scale.y = 1 - s / 1.56; b.paste.scale.y = 1 - now.foam * 0.14; wasUp += ((goal.stroke < 0.5 && now.stroke > 0.05 ? 1 : 0) - wasUp) * 0.2; b.ball.position.y = 7.95 + wasUp * 0.3;
    const fill = clamp(now.foam * 1.5), adv = now.slow ? now.clock * 0.05 : now.stroke * 0.035; b.flow.forEach((f, i) => { const u = clamp((f.u + adv) % 1), on = u < fill && e < 0.05 ? 1 : 0; b.pipe.getPoint(u, v); const w = u < 0.18 ? 0.95 * (1 - u / 0.18) + 0.22 : u < 0.4 ? 0.24 : 0.17; const k = f.r * (u < 0.18 ? 1.15 : now.slow ? 1.2 : 0.85) * on; m4.makeScale(k, k, k).setPosition(v.x - Math.abs(Math.cos(f.a)) * w * f.d * 0.9 * (now.cut > 0.5 ? 1 : Math.sign(f.d - 0.5)), v.y, v.z + Math.sin(f.a) * w * f.d); b.bubbles.setMatrixAt(i, m4); }); b.bubbles.instanceMatrix.needsUpdate = true; b.bubbles.visible = fill > 0.01 && e < 0.05;
    b.drips.visible = b.sips.visible = !!now.slow; b.air.material.color.set(now.slow ? '#ffd45e' : '#ffffff');
    if (now.slow) { // slow: 1 = every stage is driven by hand (drip, air, fizz, sip run 0-1; clock is seconds)
      const ease = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); }, melt = 1 - now.fizz;
      for (let i = 0; i < 46; i++) { const k = clamp(now.drip * 1.7 - (i / 46) * 0.7), up = clamp(k / 0.6), out = ease((k - 0.55) / 0.45), a = i * 2.4, rr = 1.02 * Math.sqrt((i + 0.5) / 46) * out, z = (0.13 + 0.05 * out) * (k > 0 ? 1 : 0) * melt; m4.makeScale(z, z, z).setPosition(-0.12 - Math.abs(Math.cos(a)) * rr, 9.3 + up * 1.75 + out * (0.08 + (i % 3) * 0.09) + Math.sin(now.clock * 3 + i) * 0.02 * out, Math.sin(a) * rr); b.drips.setMatrixAt(i, m4); }
      for (let i = 0; i < 26; i++) { const g = i % 2 ? 1 : -1, k = clamp(now.air * 1.8 - (i / 26) * 0.8), go = ease(k), z = (k > 0 ? 0.17 + (i % 3) * 0.03 : 0) * Math.min(1, k * 8) * melt, end = g * (0.12 + (i % 6) * 0.17); m4.makeScale(z, z, z).setPosition(-0.3 - (i % 4) * 0.12, 0.62 + (i % 4) * 0.1 + go * 0.5 + Math.sin(now.clock * 3 + i) * 0.03, g * 3.3 * (1 - go) + end * go); b.air.setMatrixAt(i, m4); }
      for (let i = 0; i < 12; i++) { const u = (i / 12 + now.clock * 0.35) % 1, z = 0.2 * now.sip * Math.min(1, u * 6, (1 - u) * 6); m4.makeScale(z, z * 1.25, z).setPosition(0.24, 2.9 + u * 4.75, 0); b.sips.setMatrixAt(i, m4); }
      b.drips.instanceMatrix.needsUpdate = b.air.instanceMatrix.needsUpdate = b.sips.instanceMatrix.needsUpdate = true;
    } else {
    const inward = clamp(now.stroke * 1.05); for (let i = 0; i < 26; i++) { const a = i % 2 ? 1 : -1, k = clamp(inward * 1.5 - (i % 7) * 0.07), rr = 1.5 - k * 1.25, z = 0.07 + (i % 4) * 0.022, on = now.stroke > 0.04 && now.stroke < 0.985 && e < 0.05 ? z : 0; m4.makeScale(on, on, on).setPosition(-0.1 - (i % 3) * 0.1, 0.45 + (i % 6) * 0.14 + k * 0.2, a * rr); b.air.setMatrixAt(i, m4); } b.air.instanceMatrix.needsUpdate = true;
    }
    const f = clamp(now.foam * 2.4 - 1.4); b.blob.visible = f > 0.01; b.blob.scale.setScalar(Math.max(0.01, f * (now.slow ? 1.75 : 1))); b.core.scale.setScalar(1.05);
    lean.rotation.z = now.lean; b.all.rotation.y = now.turn; b.all.position.y = -now.y; scene.updateMatrixWorld();
    n3.set(-1, 0, 0).transformDirection(b.all.matrixWorld); v.set(4 * (1 - now.cut), 0, 0).applyMatrix4(b.all.matrixWorld); b.knife.setFromNormalAndCoplanarPoint(n3, v); for (const q of b.faces) q.visible = now.cut > 0.96;
    const S = Math.abs(Math.sin(now.lean)), C = Math.abs(Math.cos(now.lean)), need = Math.max(C * now.len, S * now.len / cam.aspect, now.wide / cam.aspect), d = need / 2 / Math.tan(Math.PI / 18), sx = now.side * need * cam.aspect; cam.position.set(sx, d * 0.05, d); cam.lookAt(sx, 0, 0);
    r.render(scene, cam);
    if (onDraw) { const w = canvas.clientWidth, h = canvas.clientHeight, o = {}; for (const n in b.parts) { v.set(0, AWAY[n][1], n === 'top' ? -1 : 0).applyMatrix4(b.parts[n].matrixWorld).project(cam); o[n] = [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; } onDraw(o, now, h / need); }
    frame = busy && shown ? requestAnimationFrame(draw) : 0;
  };
  const wake = () => { if (!frame && shown) { last = performance.now(); frame = requestAnimationFrame(draw); } };
  const size = () => { const { clientWidth: w, clientHeight: h } = canvas; if (!w) return; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (shown) { cancelAnimationFrame(frame); frame = 0; last = performance.now(); draw(last); } };
  const seen = new IntersectionObserver(([e]) => { shown = e.isIntersecting; if (shown) wake(); }); seen.observe(canvas); const ro = new ResizeObserver(size); ro.observe(canvas); size();
  let from = null; const along = () => Math.abs(Math.sin(goal.lean)) > 0.7;
  canvas.addEventListener('pointerdown', (e) => { from = [along() ? e.clientY : e.clientX, goal.turn]; canvas.setPointerCapture(e.pointerId); }); canvas.addEventListener('pointermove', (e) => { if (from) { goal.turn = from[1] + ((along() ? e.clientY : e.clientX) - from[0]) * 0.011; wake(); } }); for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { from = null; });
  return { set: (s) => { Object.assign(goal, s); wake(); }, jump: (s) => { Object.assign(goal, s); Object.assign(now, s); wake(); }, spin: (x) => { spin = x; wake(); }, stop: () => { cancelAnimationFrame(frame); ro.disconnect(); seen.disconnect(); r.dispose(); } };
};
