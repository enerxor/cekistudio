// Scena za cekistudio.com: slušalice, laserski zvučni val i čestice. Sve je napravljeno u kodu, bez vanjskih modela.
import { WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, MeshStandardMaterial, MeshBasicMaterial, MeshPhysicalMaterial, ShaderMaterial, LatheGeometry, TorusGeometry, CylinderGeometry, PlaneGeometry, BoxGeometry, TubeGeometry, Vector2, Vector3, Curve, CatmullRomCurve3, BufferGeometry, BufferAttribute, Points, Color, PMREMGenerator, PointLight, CustomBlending, AddEquation, OneFactor, ZeroFactor, ACESFilmicToneMapping, BackSide, DoubleSide, CanvasTexture, RepeatWrapping, MathUtils } from 'three'

export function scena(canvas, { mob }) {
  const r = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = 1.15; r.setClearColor(0, 0)
  const s = new Scene(), cam = new PerspectiveCamera(30, 1, .1, 60), C = { main: new Color(), accent: new Color(), light: new Color(), dark: new Color() }

  // ---------- slušalice
  const h = new Group(), pivot = new Group(); pivot.add(h); s.add(pivot)
  // sitna zrnatost kože i plastike
  const zrno = (n, k) => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), d = g.createImageData(n, n); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (Math.random() - .5) * k; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255 } g.putImageData(d, 0, 0); const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; return t }
  const koza = zrno(128, 200); koza.repeat.set(10, 3)
  const M = {
    ljuska: new MeshPhysicalMaterial({ color: 0x0b0a10, metalness: .35, roughness: .34, clearcoat: 1, clearcoatRoughness: .12 }),
    mat: new MeshStandardMaterial({ color: 0x0d0c12, metalness: .2, roughness: .62 }),
    metal: new MeshStandardMaterial({ color: 0xb9b4c6, metalness: 1, roughness: .2 }),
    koza: new MeshStandardMaterial({ color: 0x100e15, roughness: .56, metalness: .05, bumpMap: koza, bumpScale: 1.2 }),
    tkanina: new MeshStandardMaterial({ color: 0x050407, roughness: 1 }),
    znak: new MeshBasicMaterial({ color: 0xffffff })
  }
  const add = (g, m, p = h) => { const o = new Mesh(g, m); p.add(o); return o }
  const lathe = (pts, n = 96) => { const g = new LatheGeometry(pts.map(p => new Vector2(...p)), n); g.rotateZ(-Math.PI / 2); return g } // os vrtnje je x
  const zaobli = (pts, k = 6) => new CatmullRomCurve3(pts.map(p => new Vector3(p[0], p[1], 0)), false, 'catmullrom', .35).getPoints(pts.length * k).map(v => [Math.max(v.x, 0), v.y])
  for (const sm of [-1, 1]) {
    const c = new Group(); c.position.set(sm * 1.08, -.62, 0); c.scale.set(sm, 1.14, 1); c.rotation.z = sm * .07; h.add(c)
    add(lathe(zaobli([[.66, -.10], [.70, 0], [.695, .12], [.62, .235], [.50, .275]])), M.ljuska, c)
    add(lathe([[.505, .272], [.49, .288], [.465, .288], [.452, .268]]), M.metal, c)
    add(lathe(zaobli([[.455, .27], [.42, .225], [.2, .205], [0, .20]])), M.ljuska, c)
    add(lathe([[.70, -.02], [.716, -.012], [.716, .012], [.70, .02]]), M.metal, c)
    add(lathe([[0, -.13], [.66, -.13], [.66, -.05]]), M.mat, c)
    const j = add(new TorusGeometry(.47, .185, 28, 90), M.koza, c); j.rotation.y = Math.PI / 2; j.scale.z = .82; j.position.x = -.21
    const t = add(new CylinderGeometry(.33, .33, .02, 48), M.tkanina, c); t.rotation.z = Math.PI / 2; t.position.x = -.16
    // Nightwave val na vanjskoj strani
    const pts = [[-.29, 0], [-.21, .02], [-.14, .08], [-.07, -.05], [0, .16], [.09, -.12], [.165, .09], [.225, .015], [.29, 0]].map(([z, y]) => new Vector3(.222, y, -z * sm))
    add(new TubeGeometry(new CatmullRomCurve3(pts), 90, .012, 10), M.znak, c)
    // vilica
    const v = add(new TorusGeometry(.775, .034, 14, 70, Math.PI), M.metal, c); v.rotation.y = Math.PI / 2; v.scale.set(1, 1 / 1.14 * 1.12, 1)
    for (const z of [-1, 1]) { const o = add(new CylinderGeometry(.062, .062, .09, 24), M.metal, c); o.rotation.x = Math.PI / 2; o.position.set(0, 0, z * .755) }
    const st = add(new CylinderGeometry(.036, .036, .62, 18), M.metal); st.position.set(sm * 1.115, .52, 0); st.rotation.z = sm * .085
  }
  class Luk extends Curve { constructor(a, b, y, k) { super(); Object.assign(this, { a, b, y, k }) } getPoint(t, o = new Vector3()) { const f = MathUtils.lerp(-this.k, Math.PI + this.k, t); return o.set(-Math.cos(f) * this.a, this.y + Math.sin(f) * this.b, 0) } }
  const luk = (l, w, d, e, n = 140, m = 36) => { // presjek je superelipsa, širina i debljina padaju prema krajevima
    const p = [], ix = [], c = new Vector3(), q = new Vector3()
    for (let i = 0; i <= n; i++) { const u = i / n; l.getPoint(u, c); l.getPoint(Math.min(1, u + .001), q); if (u > .998) { l.getPoint(u - .001, q); q.sub(c).negate() } else q.sub(c); q.normalize()
      const kr = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u * 2 - 1), e)), .5), ww = w * (.42 + .58 * Math.sin(Math.PI * u)) * kr, dd = d * kr
      for (let k = 0; k <= m; k++) { const a = k / m * 6.28318, x = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), .55) * dd / 2, z = Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), .55) * ww / 2; p.push(c.x - q.y * x, c.y + q.x * x, z) } }
    for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const a = i * (m + 1) + k, b = a + m + 1; ix.push(a, a + 1, b, b, a + 1, b + 1) }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(p.length / 3 * 2).map((_, i) => i % 2 ? (i >> 1) % (m + 1) / m : Math.floor((i >> 1) / (m + 1)) / n), 2)); g.setIndex(ix); g.computeVertexNormals(); return g }
  add(luk(new Luk(1.135, 1.02, .74, .24), .40, .075, 26), M.ljuska)
  add(luk(new Luk(1.045, .925, .74, -.2), .42, .17, 7), M.koza)
  add(luk(new Luk(1.178, 1.062, .74, .02), .05, .02, 12), M.metal)

  let sj = 7; const R = () => (sj = (sj * 16807) % 2147483647) / 2147483647

  // ---------- okoliš za odsjaje: tamni studio sa svjetlosnim trakama u bojama teme
  const env = new Scene(), pm = new PMREMGenerator(r), soba = new Mesh(new BoxGeometry(20, 20, 20), new MeshBasicMaterial({ color: 0x020203, side: BackSide })); env.add(soba)
  const traku = (x, y, z, w, hh, c, i) => { const o = new Mesh(new PlaneGeometry(w, hh), new MeshBasicMaterial({ side: DoubleSide })); o.position.set(x, y, z); o.lookAt(0, 0, 0); o.u = { c, i }; env.add(o); return o }
  const bijela = new Color(0xffffff)
  const trake = [traku(0, 8, 2, 9, 3, bijela, 8), traku(0, 7, -7, 12, 2.4, 'light', 9), traku(-8, 2.5, 3, 1.1, 9, bijela, 3.4), traku(8, 0, -3, 2.4, 10, 'main', 9), traku(-8, -1, -5, 2.6, 9, 'accent', 6), traku(3, -8, 3, 8, 2, 'main', 4), traku(5, 3, 8, .8, 6, bijela, 1.6)]
  const lm = new PointLight(0xffffff, 60, 14), la = new PointLight(0xffffff, 40, 14), srce = new PointLight(0xffffff, 9, 5); lm.position.set(3.4, 1.4, -2.2); la.position.set(-3.4, -.6, -2.2); srce.position.set(0, -.6, 0); s.add(lm, la, srce)

  // ---------- laserski zvučni val kroz slušalice (crta se dodavanjem svjetla, bez zamućivanja)
  const dodaj = { transparent: true, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor }
  const U = { t: { value: 0 }, glas: { value: .5 }, bm: { value: C.main }, ba: { value: C.accent }, jak: { value: 1 }, rez: { value: 0 } }
  const zraka = new Mesh(new PlaneGeometry(26, 3.4), new ShaderMaterial({ ...dodaj, uniforms: U, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 p;uniform float t,glas,jak,rez;uniform vec3 bm,ba;
  float f(float x){float e=exp(-x*x*.55)*.85+.05;return e*glas*(.34*sin(x*7.-t*5.)*sin(x*2.3+t*1.3)+.2*sin(x*17.+t*7.)*sin(x*1.1-t*.7)+.09*sin(x*41.-t*11.));}
  void main(){float y=f(p.x),n=(f(p.x+.012)-y)/.012,d=abs(p.y-y)/sqrt(1.+n*n);
  float d2=abs(p.y-y*.45);float jezgra=smoothstep(.017,.004,d),sj=.03/(d2+.05),aura=exp(-abs(p.y)*2.6)*exp(-p.x*p.x*.16);
  float kraj=exp(-p.x*p.x*.012)*smoothstep(1.7,1.,abs(p.y));
  vec3 c=mix(bm,ba,.35+.35*sin(p.x*.5+t*.3));
  gl_FragColor=vec4((vec3(1.)*jezgra*1.1+c*(sj*.95+aura*.42))*kraj*jak*mix(1.,smoothstep(-3.1,-1.5,p.x),rez),0.);}` })); zraka.position.y = -.62; s.add(zraka)

  // ---------- čestice: prašina (0), stupići tjedna (1), Nightwave val (2)
  const N = mob ? 2600 : 6500, A = new Float32Array(N * 3), B = new Float32Array(N * 3), D = new Float32Array(N * 3), Q = new Float32Array(N * 2)
  const tj = [54, 73, 128, 41, 95, 64, 78], znak = new CatmullRomCurve3([[-2.7, 0], [-2, .2], [-1.35, .85], [-.7, -.7], [0, 1.9], [.85, -1.4], [1.55, 1], [2.15, .15], [2.7, 0]].map(([x, y]) => new Vector3(x, y, 0)))
  const ukupno = tj.reduce((a, b) => a + b); const dan = []; tj.forEach((v, i) => { for (let k = 0; k < Math.round(v / ukupno * N * .86); k++) dan.push(i) })
  for (let i = 0; i < N; i++) {
    A.set([(R() - .5) * 13, (R() - .5) * 8, -7 + R() * 11], i * 3)
    const d = dan[i]; B.set(d === undefined ? [(R() - .5) * 13, (R() - .5) * 8, -6 + R() * 7] : [(d - 3) * .62 + (R() - .5) * .42, -1.5 + R() * tj[d] / 128 * 3, (R() - .5) * .42], i * 3)
    const v = znak.getPoint(R()), f = R() * 6.283, q = Math.pow(R(), .6) * .17; D.set(R() < .12 ? [(R() - .5) * 13, (R() - .5) * 8, -6 + R() * 7] : [v.x + Math.cos(f) * q, v.y + Math.sin(f) * q, Math.sin(f * 1.7) * q], i * 3)
    Q.set([Math.pow(R(), 5), R()], i * 2)
  }
  const pg = new BufferGeometry(); pg.setAttribute('position', new BufferAttribute(A, 3)); pg.setAttribute('b', new BufferAttribute(B, 3)); pg.setAttribute('d', new BufferAttribute(D, 3)); pg.setAttribute('q', new BufferAttribute(Q, 2))
  const PU = { ...U, m1: { value: 0 }, m2: { value: 0 }, vis: { value: 800 }, bl: { value: C.light } }
  const pr = new Points(pg, new ShaderMaterial({ ...dodaj, uniforms: PU, vertexShader: `attribute vec3 b,d;attribute vec2 q;uniform float t,m1,m2,vis,glas;varying float o,z,k;
  void main(){float e1=smoothstep(q.y*.45,q.y*.45+.55,m1),e2=smoothstep(q.y*.45,q.y*.45+.55,m2),sl=max(e1,e2);
  vec3 a=position;a.x=mod(a.x+t*(.05+q.y*.08)+6.5,13.)-6.5;a.y+=sin(t*.25+q.y*40.)*.25;
  vec3 p=mix(mix(a,b,e1),d,e2);p+=sin(e1*3.1416+e2*3.1416)*vec3(sin(q.y*90.),cos(q.y*70.),sin(q.y*50.))*.8*step(.001,sl);
  p.y+=sl*(.012+.03*glas)*sin(t*2.+p.x*3.+q.y*6.);
  vec4 v=modelViewMatrix*vec4(p,1.);float dz=abs(-v.z-8.5);gl_Position=projectionMatrix*v;
  float vel=mix(.012+q.x*.05,.024+q.x*.03,sl);z=smoothstep(1.5,6.,dz)*(1.-sl);gl_PointSize=min(vel*(1.+z*2.2)*vis/-v.z*2.1,vis*.05);o=mix(.95/(1.+z*5.),1.25,sl);k=q.y;}`,
    fragmentShader: `varying float o,z,k;uniform vec3 bm,ba,bl;void main(){float d=length(gl_PointCoord-.5)*2.;float a=mix(exp(-d*d*4.),smoothstep(1.,.86,d)*.55,z);if(d>1.)discard;vec3 c=k<.5?bl:k<.82?bm*1.5:ba;gl_FragColor=vec4(c*a*o,0.);}` })); pr.frustumCulled = false; s.add(pr)

  // ---------- kadrovi po dijelovima: položaj i okret slušalica, čestice, zraka
  const K = mob
    ? [{ x: 0, y: .12, z: 0, ry: -.5, rx: .14, rz: -.1, k: .74, zr: 1 }, { x: .2, y: 1.5, z: -.6, ry: 1.0, rx: .15, rz: .12, k: .8, zr: .9 }, { x: 0, y: 4.6, z: -3, ry: 2, rx: .3, rz: 0, k: .6, m1: 1, zr: 0, py: .85, pk: .44 }, { x: 0, y: 1.05, z: 0, ry: 0, rx: .06, rz: 0, k: .72, zr: .8 }, { x: .1, y: 1.75, z: 0, ry: -1.15, rx: .25, rz: -.2, k: .85, zr: .7 }, { x: 0, y: 4.6, z: -3, ry: -2, rx: 0, rz: 0, k: .5, zr: 0 }, { x: 0, y: 4.6, z: -3, ry: -2, rx: 0, rz: 0, k: .5, m2: 1, zr: 0, py: 1.1, pk: .4 }]
    : [{ x: 0, y: .12, z: 0, ry: -.5, rx: .14, rz: -.1, k: 1.06, zr: 1 }, { x: 2.05, y: .15, z: 0, ry: -1.05, rx: .12, rz: -.1, k: 1.32, zr: .9, rez: 1 }, { x: 9, y: 3, z: -3, ry: -2.2, rx: .3, rz: .3, k: 1, m1: 1, zr: 0, px: 1.45, py: .35, pk: .86, rez: 1 }, { x: 1.9, y: .1, z: 0, ry: .32, rx: .05, rz: .04, k: 1.2, zr: .9, rez: 1 }, { x: 2.3, y: -.1, z: 1.2, ry: 1.2, rx: .2, rz: .16, k: 1.3, zr: .8, rez: 1 }, { x: 9, y: 1.6, z: -3, ry: 2.4, rx: 0, rz: 0, k: 1, zr: 0 }, { x: 0, y: 5, z: -4, ry: 3, rx: 0, rz: 0, k: 1, m2: 1, zr: 0, py: .95, pk: .66 }]
  const P = ['x', 'y', 'z', 'ry', 'rx', 'rz', 'k', 'zr', 'm1', 'm2', 'px', 'py', 'pk', 'rez'], zad = { m1: 0, m2: 0, px: 0, py: 0, pk: 1, rez: 0 }, S = {}; for (const p of P) S[p] = K[0][p] ?? zad[p]
  let cilj = 0, mx = 0, my = 0, cx = 0, cy = 0, glas = .5, t = 0, uvod = 0, omjer = 1, sporo = 0, dpr = Math.min(devicePixelRatio, mob ? 2 : 1.75)
  const api = {
    dio(v) { cilj = v }, mis(x, y) { mx = x; my = y }, glas(v) { glas = v },
    boje(b) { for (const k in C) C[k].set(b[k]); for (const o of trake) o.material.color.copy(typeof o.u.c === 'string' ? C[o.u.c] : o.u.c).multiplyScalar(o.u.i); const st = s.environment; s.environment = pm.fromScene(env, .02, .1, 30).texture; st?.dispose(); lm.color.copy(C.main); la.color.copy(C.accent); srce.color.copy(C.main); M.znak.color.copy(C.accent) },
    velicina() { const w = canvas.clientWidth, hh = canvas.clientHeight; r.setPixelRatio(dpr); r.setSize(w, hh, false); omjer = w / hh; cam.aspect = omjer; const f = 2 * Math.atan(Math.tan(MathUtils.degToRad(15)) * Math.max(1, (mob ? .47 : 1.5) / omjer)); cam.fov = MathUtils.radToDeg(f); cam.updateProjectionMatrix(); PU.vis.value = hh * dpr / (2 * Math.tan(f / 2)) * .55 },
    crtaj(dt) {
      t += dt; uvod = Math.min(1, uvod + dt / 1.9); const u = 1 - Math.pow(1 - uvod, 4)
      if (dt < .2) { sporo = Math.max(0, sporo + (dt > .026 ? 1 : -1)); if (sporo > 40 && dpr > .75) { dpr = Math.max(.75, dpr * .75); sporo = 0; api.velicina() } } // spor uređaj: manje piksela
      const i = Math.min(K.length - 2, Math.floor(cilj)), f = cilj - i, g = f * f * (3 - 2 * f), l = 1 - Math.exp(-dt * 7)
      for (const p of P) S[p] += (MathUtils.lerp(K[i][p] ?? zad[p], K[i + 1][p] ?? zad[p], g) - S[p]) * l
      cx += (mx - cx) * l * .6; cy += (my - cy) * l * .6
      U.t.value = t; U.glas.value += (glas - U.glas.value) * .25; U.jak.value = S.zr * u; U.rez.value = S.rez; PU.m1.value = S.m1; PU.m2.value = S.m2
      pivot.position.set(S.x, S.y + Math.sin(t * .8) * .035 + (1 - u) * -1.6, S.z); pivot.scale.setScalar(S.k * (.86 + .14 * u)); pivot.rotation.set(S.rx + cy * .12, S.ry + cx * .28 + Math.sin(t * .45) * .05 + (1 - u) * 1.6, S.rz)
      zraka.position.set(S.x, S.y - .62 * S.k, S.z); zraka.scale.set(1, S.k, 1); zraka.visible = S.zr > .01; srce.position.set(S.x, S.y - .6, S.z); srce.intensity = (6 + 8 * U.glas.value) * S.zr
      pr.position.set(S.px, S.py, 0); pr.scale.setScalar(MathUtils.lerp(1, S.pk, Math.max(S.m1, S.m2))); pr.rotation.y = cx * .1 + Math.max(S.m1, S.m2) * Math.sin(t * .3) * .16
      cam.position.set(cx * .35, -cy * .22, 8.5); cam.lookAt(cx * .08, 0, 0); r.render(s, cam)
    }
  }
  api.velicina(); return api
}

// ---------- zvuk: mala petlja složena u pregledniku; zraka se miče po njoj
export function zvuk() {
  const a = new (window.AudioContext || window.webkitAudioContext)(), m = a.createGain(), an = a.createAnalyser(), kom = a.createDynamicsCompressor(), d = a.createDelay(1), fb = a.createGain(), dw = a.createGain()
  m.gain.value = 0; an.fftSize = 512; d.delayTime.value = 60 / 88 * .75; fb.gain.value = .42; dw.gain.value = .35; m.connect(kom).connect(an).connect(a.destination); d.connect(fb).connect(d); d.connect(dw).connect(m)
  const sum = a.createBuffer(1, a.sampleRate * .3, a.sampleRate), z = sum.getChannelData(0); for (let i = 0; i < z.length; i++) z[i] = Math.random() * 2 - 1
  const hz = n => 440 * 2 ** ((n - 69) / 12), ak = [[45, 57, 60, 64, 71], [41, 53, 57, 60, 67], [48, 55, 60, 64, 71], [43, 55, 59, 62, 69]]
  const ton = (f, t, l, g, tip, cut, e) => { const o = a.createOscillator(), v = a.createGain(), q = a.createBiquadFilter(); o.type = tip; o.frequency.value = f; o.detune.value = (Math.random() - .5) * 12; q.type = 'lowpass'; q.frequency.setValueAtTime(cut, t); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(g, t + (l > 1 ? .5 : .008)); v.gain.exponentialRampToValueAtTime(.0001, t + l); o.connect(q).connect(v).connect(m); if (e) v.connect(d); o.start(t); o.stop(t + l + .05) }
  const kor = 60 / 88 / 4, u8 = new Uint8Array(an.fftSize); let n = 0, iduci = 0, tajmer
  const red = () => { while (iduci < a.currentTime + .25) { const t = iduci, k = n % 16, c = ak[(n >> 5) % 4]
      if (n % 32 === 0) c.slice(1).forEach(x => ton(hz(x), t, kor * 34, .045, 'sawtooth', 620))
      if (k % 8 === 0 || k === 10) { const o = a.createOscillator(), v = a.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + .12); v.gain.setValueAtTime(.55, t); v.gain.exponentialRampToValueAtTime(.0001, t + .32); o.connect(v).connect(m); o.start(t); o.stop(t + .35) }
      if (k % 8 === 4 || k % 4 === 2) { const b = a.createBufferSource(), v = a.createGain(), q = a.createBiquadFilter(), s = k % 8 === 4; b.buffer = sum; q.type = s ? 'bandpass' : 'highpass'; q.frequency.value = s ? 1700 : 8000; v.gain.setValueAtTime(s ? .2 : .05, t); v.gain.exponentialRampToValueAtTime(.0001, t + (s ? .18 : .05)); b.connect(q).connect(v).connect(m); b.start(t); b.stop(t + .25) }
      if (k % 8 === 0 || k === 6 || k === 11) ton(hz(c[0] - 12), t, .34, .2, 'triangle', 500)
      if ([0, 3, 6, 10, 12, 14].includes(k)) ton(hz(c[1 + (n * 7 + (n >> 4)) % 4] + 12), t, .3, .06, 'square', 1500, 1)
      n++; iduci += kor } }
  return { pali() { a.resume(); iduci = Math.max(iduci, a.currentTime + .06); m.gain.setTargetAtTime(.8, a.currentTime, .25); clearInterval(tajmer); tajmer = setInterval(red, 60); red() }, gasi() { m.gain.setTargetAtTime(0, a.currentTime, .12); setTimeout(() => { clearInterval(tajmer); a.suspend() }, 500) }, razina() { an.getByteTimeDomainData(u8); let s = 0; for (const v of u8) s += (v - 128) ** 2; return Math.sqrt(s / u8.length) / 128 } }
}
