import { Scene, PerspectiveCamera, WebGLRenderer, InstancedMesh, MeshStandardMaterial, Object3D, Color, Group, DirectionalLight, PMREMGenerator, Raycaster, Plane, Vector2, Vector3, Euler, Quaternion } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const N = 1600, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const texts = [...document.querySelectorAll('.in')], root = document.documentElement, sections = [...document.querySelectorAll('section')];
const bgs = ['#ffc53d', '#1c1246', '#8ccdf2', '#c9301d'].map(c => new Color(c));
const mids = ['#e8507a', '#4a6fe0', '#f08a7a'].map(c => new Color(c)); // keeps colour changes from turning brown
const fgs = ['#221a4d', '#ffffff', '#12294d', '#ffffff'].map(c => new Color(c));
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;

// A shape is a list of blocks {x,y,z,s,c,r}; unused blocks shrink to nothing.
function pack(list, w, h) {
  const a = { p: new Float32Array(N * 3), s: new Float32Array(N), r: new Float32Array(N), c: new Float32Array(N * 3), w, h, n: Math.min(N, list.length) }, k = new Color();
  for (let i = 0; i < N; i++) {
    const b = list[i] || { ...list[i % list.length], s: 0 };
    a.p.set([b.x, b.y, b.z], i * 3); a.s[i] = b.s ?? .94; a.r[i] = b.r || 0;
    k.set(b.c).offsetHSL(0, 0, (rnd() - .5) * .05); a.c.set([k.r, k.g, k.b], i * 3);
  }
  return a;
}
function letters(lines) {
  const cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true });
  for (let size = 34; size > 8; size--) {
    g.font = `800 ${size}px Unbounded`;
    const W = Math.ceil(Math.max(...lines.map(l => g.measureText(l).width))) + 2, lh = Math.round(size * .84), H = lh * lines.length + 2;
    cv.width = W; cv.height = H; g.font = `800 ${size}px Unbounded`; g.textBaseline = 'alphabetic';
    lines.forEach((l, i) => g.fillText(l, 1, lh * (i + 1) - Math.round(size * .06)));
    const d = g.getImageData(0, 0, W, H).data, cells = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 120) cells.push([x, y]);
    if (cells.length * 2 > N - 60) continue;
    const xs = cells.map(c => c[0]), ys = cells.map(c => c[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), out = [];
    for (const [x, y] of cells) for (let z = 0; z < 2; z++) out.push({ x: x - (x0 + x1) / 2, y: (y0 + y1) / 2 - y, z: -z, c: z ? '#5a45c9' : '#2c1f78' });
    out.sort(() => rnd() - .5);
    return pack(out, x1 - x0 + 1, y1 - y0 + 1);
  }
}
function wave() {
  const out = [];
  for (let i = 0; i < 50; i++) for (let j = 0; j < 32; j++) out.push({ x: (i - 24.5) * 1.12, y: 0, z: (j - 15.5) * 1.12, c: j % 8 ? '#6d55f0' : '#b7a6ff' });
  return pack(out, 40, 26);
}
function island() {
  const out = [], R = 10.5, top = {}, add = (x, y, z, c, s) => out.push({ x, y, z, c, s });
  for (let x = -11; x <= 11; x++) for (let z = -11; z <= 11; z++) {
    const r = Math.hypot(x, z); if (r > R) continue;
    const h = Math.round(1.6 + 1.7 * Math.sin(x * .42 + 1) * Math.cos(z * .38)), pond = Math.hypot(x - 4, z - 5) < 2.6;
    top[x + ',' + z] = pond ? 0 : h;
    add(x, pond ? 0 : h, z, pond ? '#2f8fe8' : (x + z) % 2 ? '#4fb63f' : '#5cc64a');
    const deep = Math.round((1 - (r / R) ** 2) * 7);
    if (r > R - 1.6) for (let y = h - 1; y >= -1; y--) add(x, y, z, '#8a5a34');
    for (let y = -2; y >= -1 - deep; y--) if (y <= -deep || r > R - 2.2) add(x, y, z, y % 2 ? '#7a4e2d' : '#946239');
  }
  for (const [x, z, t] of [[-6, 3, 4], [-3, -6, 5], [6, -4, 4], [-7, -3, 3]]) {
    const g = top[x + ',' + z] || 0;
    for (let i = 1; i <= t; i++) add(x, g + i, z, '#6b4123');
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let k = 0; k < 2; k++) add(x + a, g + t + k, z + b, k ? '#2f8f45' : '#267a3a');
    add(x, g + t + 2, z, '#3aa552');
  }
  const cols = ['#ff4d3d', '#ffc53d', '#ffffff', '#a86bff'];
  for (let i = 0; i < 9; i++) {                       // obby platforms climbing to a flag
    const a = i * .72 + 1.2, rr = 6.2 - i * .3, cx = Math.cos(a) * rr, cz = Math.sin(a) * rr, y = 5.5 + i * 1.25;
    for (let u = 0; u < 2; u++) for (let v = 0; v < 2; v++) add(cx + u, y, cz + v, cols[i % 4]);
    if (i === 8) { for (let k = 1; k < 5; k++) add(cx, y + k, cz, '#ffffff', .5); for (let k = 0; k < 3; k++) for (let m = 0; m < 2; m++) add(cx + .8 + k * .8, y + 4 - m * .8, cz, '#ff4d3d', .78); }
  }
  for (const b of out) b.y -= 4;
  return pack(out, 25, 27);
}
function vinyl() {
  const out = [];
  for (let k = 0; k < 19; k++) {
    const r = 2 + k * 1.1, n = Math.floor(2 * Math.PI * r / 1.1);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, shine = Math.abs(Math.sin(a)) < .16 && k > 6;
      out.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, z: 0, r: a, c: k < 6 ? (k === 5 ? '#ffffff' : '#ffc53d') : shine ? '#54444c' : k % 4 === 2 ? '#33232b' : '#140d11' });
    }
  }
  return pack(out, 45, 40);
}

async function start() {
  await Promise.race([document.fonts.load('800 40px Unbounded', 'CEKI'), new Promise(r => setTimeout(r, 2500))]);
  root.classList.add('live');
  const canvas = document.querySelector('canvas');
  const gl = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  const scene = new Scene(), cam = new PerspectiveCamera(28, 1, 1, 400), group = new Group();
  scene.environment = new PMREMGenerator(gl).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .42;
  const sun = new DirectionalLight('#fff', 2.1); sun.position.set(-14, 26, 30); scene.add(sun, group); cam.position.z = 100;
  const mesh = new InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 2, .13), new MeshStandardMaterial({ roughness: .34, metalness: .05 }), N);
  mesh.frustumCulled = false; group.add(mesh);
  const delay = Float32Array.from({ length: N }, rnd), fly = Float32Array.from({ length: N * 3 }, () => rnd() - .5);

  let tall, shapes, vw, vh, poses;
  function size() {
    const w = innerWidth, h = canvas.clientHeight, t = w / h < .9;
    gl.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 1.75 : 2)); gl.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
    vh = 2 * Math.tan(14 * Math.PI / 180) * 100; vw = vh * cam.aspect;
    if (t !== tall) { tall = t; seed = 11; shapes = [letters(t ? ['CE', 'KI'] : ['CEKI']), wave(), island(), vinyl()]; }
    const fit = (s, fw, fh) => Math.min(vw * fw / s.w, vh * fh / s.h);
    // where each shape sits: scale, x, y, tilt x, turn y
    poses = t
      ? [[fit(shapes[0], .84, .46), 0, vh * .13, -.12, -.3], [vw * 1.55 / 56, 0, vh * .1, .5, -.35], [fit(shapes[2], .9, .5), 0, vh * .12, .42, .6], [fit(shapes[3], 1.12, .6), 0, vh * .15, -.75, .25]]
      : [[fit(shapes[0], .8, .52), 0, vh * .09, -.1, -.22], [vw * 1.12 / 56, vw * .04, vh * .17, .36, -.22], [fit(shapes[2], .5, .7), vw * .2, -vh * .05, .4, .6], [fit(shapes[3], .52, .86), vw * .2, vh * .01, -.62, .3]];
  }
  size(); addEventListener('resize', size);

  const ptr = new Vector2(9, 9), hit = new Vector3(0, 0, 0), soft = new Vector3(99, 99, 0), ray = new Raycaster(), plane = new Plane(), nrm = new Vector3(), org = new Vector3();
  let touchAt = -9; const move = (x, y) => { ptr.set(x / innerWidth * 2 - 1, 1 - y / canvas.clientHeight * 2); touchAt = performance.now() / 1000; };
  addEventListener('mousemove', e => move(e.clientX, e.clientY), { passive: true });
  for (const n of ['touchstart', 'touchmove']) addEventListener(n, e => move(e.touches[0].clientX, e.touches[0].clientY), { passive: true });

  const o = new Object3D(), col = new Color(), bg = new Color(), fg = new Color(), spin = new Quaternion(), eu = new Euler();
  let shown = null, born = performance.now() / 1000, last = born;
  const target = () => {                                // 0 = first section, 1 = second, with a hold on each
    const y = scrollY; let i = 0; while (i < sections.length - 1 && y >= sections[i + 1].offsetTop) i++;
    const f = i < sections.length - 1 ? (y - sections[i].offsetTop) / (sections[i + 1].offsetTop - sections[i].offsetTop) : 0;
    return i + clamp((f - .3) / .62);
  };
  function frame(ms) {
    requestAnimationFrame(frame); if (document.hidden) return;
    const now = ms / 1000, dt = Math.min(.05, Math.max(0, now - last)), T = still ? 2 : now; last = now;
    const want = target(); shown = shown === null || still ? want : shown + (want - shown) * (1 - Math.exp(-dt * 7));
    const i = Math.min(shapes.length - 2, Math.floor(shown)), f = shown - i, A = shapes[i], B = shapes[i + 1], pa = poses[i], pb = poses[i + 1], e = ease(clamp(f));
    const m = clamp((f - .2) / .6); m < .5 ? bg.copy(bgs[i]).lerp(mids[i], m * 2) : bg.copy(mids[i]).lerp(bgs[i + 1], m * 2 - 1); fg.copy(fgs[i]).lerp(fgs[i + 1], f > .5 ? 1 : 0);
    root.style.setProperty('--bg', bg.getStyle()); root.style.setProperty('--fg', fg.getStyle());
    texts.forEach((x, n) => { const v = clamp(1 - (shown - n) * 3.2); if (x._v !== v) { x._v = v; x.style.opacity = v; } });
    const islandness = clamp(1 - Math.abs(shown - 2) * 1.4);
    group.scale.setScalar(mix(pa[0], pb[0], e)); group.position.set(mix(pa[1], pb[1], e), mix(pa[2], pb[2], e) + Math.sin(T * .8) * islandness * .5, 0);
    const near = clamp(1 - (now - touchAt - 1.5) / 2);
    group.rotation.set(mix(pa[3], pb[3], e) - ptr.y * .06 * near, mix(pa[4], pb[4], e) + Math.sin(T * .5) * .09 + islandness * Math.sin(T * .22) * .7 + ptr.x * .1 * near, 0);
    group.updateMatrixWorld();
    // pointer position on the shape's own plane; drifts by itself when nobody is touching
    const flat = clamp(1 - Math.abs(shown - 1) * 1.6) > .3;
    nrm.set(0, flat ? 1 : 0, flat ? 0 : 1).transformDirection(group.matrixWorld); org.setFromMatrixPosition(group.matrixWorld); plane.setFromNormalAndCoplanarPoint(nrm, org);
    if (now - touchAt < 3) { ray.setFromCamera(ptr, cam); if (ray.ray.intersectPlane(plane, hit)) group.worldToLocal(hit); }
    else flat ? hit.set(Math.sin(T * .5) * 14, 0, Math.cos(T * .37) * 8) : hit.set(Math.sin(T * .6) * 16, Math.sin(T * .9) * 8, 0);
    soft.lerp(hit, 1 - Math.exp(-dt * 6));

    const intro = still ? 1 : clamp((now - born) / 1.8);
    for (let k = 0; k < N; k++) {
      const q = k * 3, t = ease(clamp(f * 1.55 - delay[k] * .55)), arc = Math.sin(t * Math.PI), inn = ease(clamp(intro * 1.7 - delay[k] * .7));
      let x = mix(A.p[q], B.p[q], t), y = mix(A.p[q + 1], B.p[q + 1], t), z = mix(A.p[q + 2], B.p[q + 2], t);
      let s = mix(A.s[k], B.s[k], t), glow = 0, rz = mix(A.r[k], B.r[k], t);
      const w0 = i === 0 ? 1 - t : 0, w1 = i === 0 ? t : i === 1 ? 1 - t : 0, w3 = i === 2 ? t : 0;
      if (w0 > 0) { const d = Math.hypot(x - soft.x, y - soft.y), b = Math.exp(-d * d / 16); z += w0 * (b * 5 + Math.sin(x * .22 + T * 1.5) * .35); glow += w0 * b * .5; }
      if (w1 > 0) {
        const d = Math.hypot(x - soft.x, z - soft.z), h = Math.sin(x * .24 + T * 1.3) * 1.5 + Math.sin(z * .36 - T * 1.05 + x * .08) * 1.3 + Math.sin(d * .75 - T * 5) * 3 * Math.exp(-d * .16);
        y += w1 * h; glow += w1 * clamp(h * .13, -.12, .6);
      }
      if (w3 > 0) {
        const r = Math.hypot(B.p[q], B.p[q + 1]), a0 = B.r[k], a = a0 - T * .7;
        x = mix(x, Math.cos(a) * r, w3); y = mix(y, Math.sin(a) * r, w3); rz = mix(rz, a, w3);
        const beat = Math.max(0, Math.sin(T * 4.4)) ** 6, bars = r > 8.5 ? Math.abs(Math.sin(a0 * 6 + r * .5 - T * 2.4)) ** 3 * 1.3 * (.35 + beat) : beat * .9;
        z += w3 * bars; glow += w3 * (r > 8.5 ? bars * .06 : beat * .1);
      }
      const far = arc * 16 + (1 - inn) * 34;
      o.position.set(x + fly[q] * far, y + fly[q + 1] * far, z + fly[q + 2] * far * 1.3);
      o.quaternion.setFromEuler(eu.set(fly[q] * arc * 6 + (1 - inn) * 5 * fly[q], fly[q + 1] * arc * 6 + (1 - inn) * 4, rz));
      o.scale.setScalar(Math.max(.0001, s * inn)); o.updateMatrix(); mesh.setMatrixAt(k, o.matrix);
      col.setRGB(mix(A.c[q], B.c[q], t), mix(A.c[q + 1], B.c[q + 1], t), mix(A.c[q + 2], B.c[q + 2], t));
      if (glow > 0) { col.r += (1 - col.r) * glow; col.g += (1 - col.g) * glow; col.b += (1 - col.b) * glow; } else if (glow) col.multiplyScalar(1 + glow * 3);
      mesh.setColorAt(k, col);
    }
    mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;
    gl.render(scene, cam);
  }
  requestAnimationFrame(frame);
}
// Without WebGL the page keeps its plain coloured sections.
start().catch(e => { root.classList.remove('live'); console.warn('3D scene off:', e.message); });
