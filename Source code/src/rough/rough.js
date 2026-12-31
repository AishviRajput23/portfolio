/* A deliberately rough 3D model of the first transfer sketches: lumpy grey clay with pencil edges.
   Units are 10 cm. x is sideways (the car is at +x), y is up, z points to the front. */
import {
  AmbientLight, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, CylinderGeometry, DirectionalLight, EdgesGeometry, Group,
  LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial, MeshLambertMaterial, PerspectiveCamera, PlaneGeometry, Scene, SphereGeometry, TubeGeometry, Vector3, WebGLRenderer,
} from 'three';

let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5;
/** Knocks every corner a little out of place, moving shared corners together. */
function lumpy(geo, amount) {
  const p = geo.attributes.position, moved = new Map();
  for (let i = 0; i < p.count; i++) {
    const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(3)).join();
    if (!moved.has(k)) moved.set(k, [rnd() * amount, rnd() * amount, rnd() * amount]);
    const [a, b, c] = moved.get(k); p.setXYZ(i, p.getX(i) + a, p.getY(i) + b, p.getZ(i) + c);
  }
  const flat = geo.index ? geo.toNonIndexed() : geo; flat.computeVertexNormals(); return flat;
}
const clay = (c) => new MeshLambertMaterial({ color: c, flatShading: true });
const M = { clay: clay('#d3d3dd'), dark: clay('#a5a8b6'), pale: clay('#e6e4ec'), move: clay('#cf8090'), car: clay('#bdbecb') };
const pencil = new LineBasicMaterial({ color: '#2a1322', transparent: true, opacity: 0.75 });

function add(parent, geo, mat, at = [0, 0, 0], turn = [0, 0, 0], amount = 0.09, edge = 28) {
  const g = lumpy(geo, amount), m = new Mesh(g, mat);
  // Pencil lines, drawn twice and slightly off, like a sketch gone over by hand.
  const e = new EdgesGeometry(g, edge), a = e.attributes.position, n = a.count, two = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const v = [a.getX(i), a.getY(i), a.getZ(i)][k]; two[i * 3 + k] = v; two[(n + i) * 3 + k] = v * 1.006 + rnd() * 0.07; }
  m.add(new LineSegments(new BufferGeometry().setAttribute('position', new BufferAttribute(two, 3)), pencil));
  m.position.set(...at); m.rotation.set(...turn); parent.add(m); return m;
}
const box = (w, h, d, s = 2) => new BoxGeometry(w, h, d, s, 1, s);
const rod = (r, h, r2 = r, n = 9) => new CylinderGeometry(r2, r, h, n, 1);
const tube = (pts, r) => new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p))), 9, r, 6);
const Q = Math.PI / 2;

function build() {
  const world = new Group(), chair = new Group(); world.add(chair);
  // Everything tips about the wheels on the car side.
  const tip = new Group(); tip.position.set(2.75, 0, 0); const body = new Group(); body.position.x = -2.75; tip.add(body); chair.add(tip);
  add(body, box(4.6, 0.6, 4.6), M.clay, [0, 1.05, 0.5]); add(body, box(4.1, 0.22, 4.1), M.dark, [0, 1.45, 0.55]);
  for (const s of [-1, 1]) {
    add(body, rod(1.05, 0.42, 1.05, 14), M.dark, [s * 2.6, 1.05, -1.4], [0, 0, Q], 0.07); add(body, rod(0.2, 0.62), M.pale, [s * 2.6, 1.05, -1.4], [0, 0, Q], 0.05);
    add(body, rod(0.58, 0.36, 0.58, 11), M.dark, [s * 2.55, 0.58, 2.6], [0, 0, Q], 0.06); add(body, rod(0.15, 0.5), M.pale, [s * 2.55, 0.58, 2.6], [0, 0, Q], 0.04);
  }
  add(body, rod(0.86, 1.9, 0.78), M.pale, [0, 2.2, -0.9]);
  const mid = add(body, rod(0.58, 1.6), M.clay, [0, 3.0, -0.9], [0, 0, 0], 0.07), inner = add(body, rod(0.36, 1.9), M.pale, [0, 3.7, -0.9], [0, 0, 0], 0.05);
  const seat = new Group(); body.add(seat);
  add(seat, box(1.9, 0.4, 1.7), M.dark, [0, 4.55, -0.9]); add(seat, box(4.4, 0.55, 4.3), M.pale, [0, 5.15, 0.2], [0, 0, 0], 0.13);
  add(seat, box(3.7, 0.2, 3), M.dark, [0, 4.76, 0.6]);
  add(seat, box(4.3, 4.7, 0.42), M.pale, [0, 7.65, -2.15], [-0.1, 0, 0.012], 0.14); add(seat, box(1.5, 1.7, 0.2), M.dark, [0, 6.9, -2.42], [-0.1, 0, 0]);
  for (const s of [-1, 1]) {
    add(seat, tube([[s * 1.5, 9.7, -2.35], [s * 1.5, 9.8, -2.75], [s * 1.5, 10.4, -3.0], [s * 1.5, 10.45, -3.5]], 0.17), M.clay, [0, 0, 0], [0, 0, 0], 0.03, 40);
    add(seat, box(0.5, 0.5, 0.95, 1), M.dark, [s * 1.5, 10.32, -3.85], [0.25, 0, 0]);
    add(seat, tube([[s * 1.2, 5.0, 2.2], [s * 1.2, 4.95, 2.75], [s * 1.2, 3.4, 3.7], [s * 1.2, 2.5, 4.3], [s * 1.2, 2.35, 5.2]], 0.24), M.clay, [0, 0, 0], [0, 0, 0], 0.04, 40);
    add(seat, rod(0.72, 2.3, 0.5, 8), M.pale, [s * 1.2, 3.65, 3.32], [-0.55, 0, 0], 0.09); add(seat, box(1.35, 0.26, 1.2, 1), M.dark, [s * 1.2, 2.3, 4.9]);
  }
  const arms = [];
  for (const s of [-1, 1]) {
    add(seat, rod(0.42, 0.9), M.dark, [s * 2.35, 5.5, -1.15], [0.35, 0, 0]); add(seat, rod(0.27, 0.8), M.clay, [s * 2.35, 6.1, -0.95], [0.3, 0, 0], 0.05);
    const arm = new Group(); arm.position.set(s * 2.35, 6.7, -0.8); seat.add(arm); arms.push(arm);
    add(arm, new SphereGeometry(0.36, 8, 6), M.pale, [0, 0, 0], [0, 0, 0], 0.05, 40); add(arm, box(0.95, 0.42, 3.6), M.clay, [0, 0.52, 1.55], [0, 0, 0], 0.12); add(arm, box(0.75, 0.2, 3), M.pale, [0, 0.8, 1.5]);
    if (s < 0) { add(arm, box(0.7, 0.35, 0.8, 1), M.dark, [0, 1.0, 2.7]); add(arm, new SphereGeometry(0.24, 7, 5), M.move, [0, 1.3, 2.7], [0, 0, 0], 0.04, 40); }
  }
  const board = add(seat, box(3.7, 0.2, 2.5), M.move, [0.2, 4.6, 0.5], [0, 0, 0], 0.07);
  const rail = add(seat, rod(0.24, 3.7), M.move, [0.35, 7.6, -1.65], [0, 0, Q], 0.05);
  const weight = add(seat, new SphereGeometry(1.15, 9, 7), M.dark, [4, 6, 0.5], [0, 0, 0], 0.16, 60); weight.scale.y = 1.05;
  // A car seat to reach for.
  const car = new Group(); car.position.set(8.6, 0, -0.2); world.add(car);
  add(car, box(4.2, 1.1, 4.2, 3), M.car, [0, 4.6, 0.6], [0.04, 0, 0], 0.22); add(car, box(3.9, 5.4, 1, 3), M.car, [0, 7.8, -1.7], [-0.16, 0, 0], 0.22); add(car, box(2.1, 1.3, 0.8), M.car, [0, 11.3, -2.3], [-0.16, 0, 0], 0.18); add(car, box(3.4, 4, 3.4, 1), M.dark, [0, 2.05, 0.4]);
  return { world, tip, mid, inner, seat, arm: arms[1], board, rail, weight };
}

window.roughChair = (canvas, onMove) => {
  const r = new WebGLRenderer({ canvas, antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new Scene(), cam = new PerspectiveCamera(26, 1, 1, 200), parts = build();
  scene.add(parts.world, new AmbientLight('#ffffff', 1.7)); const sun = new DirectionalLight('#fff', 2.1); sun.position.set(-6, 12, 9); scene.add(sun);
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), f = g.createRadialGradient(64, 64, 4, 64, 64, 62); f.addColorStop(0, 'rgba(60,42,30,.42)'); f.addColorStop(1, 'rgba(60,42,30,0)'); g.fillStyle = f; g.fillRect(0, 0, 128, 128);
  const shade = (w, d, x) => { const m = new Mesh(new PlaneGeometry(w, d), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Q; m.position.set(x, 0.01, 0.4); scene.add(m); };
  shade(9, 9.5, 0); shade(7, 7.5, 8.6);
  const now = { turn: 0.55, lift: 0, arm: 0, board: 0, tip: 0, weight: 0 }, goal = { ...now }; let frame = 0, last = 0;
  const draw = (t) => {
    const k = 1 - Math.exp(-Math.min(0.05, (t - last) / 1000 || 0.016) * 7); last = t; let busy = false;
    for (const n in goal) { const d = goal[n] - now[n]; if (Math.abs(d) > 0.0015) { now[n] += d * k; busy = true; } else now[n] = goal[n]; }
    parts.seat.position.y = now.lift; parts.mid.position.y = 3 + now.lift * 0.5; parts.inner.position.y = 3.7 + now.lift * 0.9;
    parts.arm.rotation.x = -1.52 * now.arm; parts.board.position.x = 0.2 + 3.85 * now.board; parts.rail.position.x = 0.35 + 3.9 * now.board;
    parts.weight.visible = now.weight > 0.02; parts.weight.position.y = 5.95 + (1 - now.weight) * 4; parts.tip.rotation.z = -0.2 * now.tip;
    const d = 39 * Math.max(1, 1.32 / cam.aspect), tx = 3.1; cam.position.set(tx + Math.sin(now.turn) * d, 5.6 + d * 0.24, Math.cos(now.turn) * d); cam.lookAt(tx, 5.4, 0);
    r.render(scene, cam); frame = busy ? requestAnimationFrame(draw) : 0;
  };
  const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(draw); } };
  const size = () => { const { clientWidth: w, clientHeight: h } = canvas; if (!w) return; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); wake(); };
  const ro = new ResizeObserver(size); ro.observe(canvas); size();
  let from = null;
  canvas.addEventListener('pointerdown', (e) => { from = [e.clientX, goal.turn]; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (from) { goal.turn = from[1] - (e.clientX - from[0]) * 0.011; now.turn = goal.turn + (now.turn - goal.turn) * 0.4; onMove?.(); wake(); } });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { from = null; });
  return { set: (s) => { Object.assign(goal, s); wake(); }, turn: (d) => { goal.turn += d; wake(); }, stop: () => { cancelAnimationFrame(frame); ro.disconnect(); r.dispose(); } };
};
