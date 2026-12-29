// Pozadinska prašina i slušalice u jednom WebGL platnu. Slušalice su niz unaprijed izrađenih slika (izvor/slusalice.py),
// sve su učitane u grafičku karticu prije nego zatrebaju, pa se dok skrolaš ništa ne slaže i ne dekodira.
const { sin, cos, min, max, abs, round, floor, exp, sqrt, PI } = Math
const mix = (a, b, t) => a + (b - a) * t, dva = n => String(n).padStart(2, '0')

/* Kadrovi po dijelovima 00 do 06. x, y: pomak od sredine ekrana (dio širine i visine); X, Y: isto, ali u mjeri slike m
   (visina ekrana na računalu, širina na mobitelu); s: veličina u m; f: sličica (slušalica 0-36, kutijica 0-15); r: nagib u stupnjevima. */
const V = { x: 0, y: 0, X: 0, Y: 0, s: .6, f: 20, r: 0 }
// poza s početka: kutijica otvorena i nagnuta dolje, slušalice lebde iznad; u = veličina, x i y = mjesto
const poza = (u, x, y) => ({ l: { x, y, X: -125 * u, Y: -345 * u, s: 549 * u, r: -29 }, d: { x, y, X: 69 * u, Y: -168 * u, s: 549 * u, r: 31 }, k: { x, y, Y: 194 * u, s: 933 * u, f: 0, r: -16 } })
const slozi = (p, z, k) => Object.fromEntries(['l', 'd', 'k'].map(n => [n, [p[n], ...k[n], z[n]]]))
const RACUNALO = slozi({ l: { x: -.13, y: -.13, s: .36, f: 36, r: -14 }, d: { x: .43, y: -.13, s: .34, f: 20, r: 20 }, k: { x: .1, y: 1.4, s: .8, f: 0, r: -16 } }, poza(.00036, 0, -.175), {
  l: [{ x: .29, y: .03, s: 1.2, f: 4, r: -10 }, { x: .45, y: -1.1, s: .9 }, { x: .13, y: -.02, s: .8, f: 36, r: -12 }, { x: .25, y: .04, s: 1.15, f: 0, r: 12 }, { x: .7, y: -.9, s: .7, f: 12 }],
  d: [{ x: .75, y: -.7, s: .8, f: 30, r: 60 }, { x: .8, y: .9, s: .8 }, { x: .32, y: .06, s: .8, f: 20, r: 18 }, { x: .8, y: .9, s: .8 }, { x: .8, y: .9, s: .6 }],
  k: [{ x: .14, y: 1.15, s: .95, f: 2, r: -30 }, { x: .2, y: 0, s: 1.15, f: 15, r: -4 }, { x: .2, y: -1.2, s: 1, f: 15, r: 20 }, { y: -1.3, f: 15 }, { y: -1.2, s: .4, f: 4 }]
})
const MOBITEL = slozi({ l: { x: -.32, y: .1, s: .52, f: 36, r: -16 }, d: { x: .33, y: -.13, s: .5, f: 20, r: 22 }, k: { y: 1.2, s: 1, f: 0, r: -16 } }, poza(.0007, 0, -.2), {
  l: [{ x: .14, y: -.27, s: 1, f: 4, r: -10 }, { x: -1, y: -.5, s: 1 }, { x: -.2, y: -.22, s: .78, f: 36, r: -10 }, { x: .16, y: -.27, s: .95, f: 0, r: 12 }, { x: .02, y: -.25, s: .7, f: 12, r: 18 }],
  d: [{ x: 1.1, y: -.6, s: .9, f: 30, r: 50 }, { x: 1.1, y: .2, s: .8 }, { x: .2, y: -.2, s: .78, f: 20, r: 16 }, { x: 1.1, y: 0, s: .8 }, { x: 1.1, y: -.7, s: .6 }],
  k: [{ x: -1.1, y: .3, s: 1, f: 2, r: -30 }, { y: -.21, s: 1.1, f: 15, r: -4 }, { x: 1.2, y: -.3, s: 1, f: 15 }, { y: -1, f: 15 }, { y: -1, s: .6, f: 4 }]
})

export function scena(c, mob) {
  const g = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' }); if (!g) return null
  const prog = (v, f) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(p, o) } g.linkProgram(p); const L = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const n = g.getActiveUniform(p, i).name; L[n] = g.getUniformLocation(p, n) } return [p, L] }
  // ---- prašina
  const [pp, A] = prog(`attribute vec3 a;attribute vec2 q;uniform float t,vis,glas,om,f,mx,my;varying float o,z,k;void main(){vec3 p=a;p.x=mod(p.x+t*(.05+q.y*.08)+6.5,13.)-6.5;p.y+=sin(t*.25+q.y*40.)*.25;float d=8.5-p.z;p.xy-=vec2(mx,-my)*(.12+.03*p.z);
  float dz=abs(d-8.5);z=smoothstep(1.5,6.,dz);gl_Position=vec4(p.x*f/om,p.y*f,0.,d);gl_PointSize=min((.012+q.x*.05)*(1.+z*2.2)*(.85+glas*.35)*vis/d*2.1,vis*.05);o=.95/(1.+z*5.);k=q.y;}`, `precision mediump float;varying float o,z,k;uniform vec3 bm,ba,bl;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float a=mix(exp(-d*d*4.),smoothstep(1.,.86,d)*.55,z);vec3 c=k<.5?bl:k<.82?bm*1.5:ba;gl_FragColor=vec4(c*a*o,0.);}`)
  const N = mob ? 1300 : 2600, d = new Float32Array(N * 5), R = Math.random, vp = g.createVertexArray()
  for (let i = 0; i < N; i++) d.set([(R() - .5) * 13, (R() - .5) * 8, -7 + R() * 11, R() ** 5, R()], i * 5)
  g.bindVertexArray(vp); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, d, g.STATIC_DRAW)
  for (const [n, k, o] of [['a', 3, 0], ['q', 2, 12]]) { const l = g.getAttribLocation(pp, n); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, k, g.FLOAT, false, 20, o) }
  // ---- slušalice: svaka slika ima tri siva polja jedno do drugog, osnovu, prozirnost i rubno svjetlo koje se boji temom
  const [ps, B] = prog(`#version 300 es
  uniform vec4 m;uniform vec2 c;out vec2 u;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);u=q;q-=.5;gl_Position=vec4(c+vec2(m.x*q.x+m.y*q.y,m.z*q.x+m.w*q.y),0.,1.);}`, `#version 300 es
  precision mediump float;in vec2 u;uniform sampler2D a,b,h;uniform float t,o;uniform vec3 bm,bl;out vec4 z;
  vec3 p(sampler2D s){float x=clamp(u.x,.003,.997)/3.;return vec3(texture(s,vec2(x,u.y)).r,texture(s,vec2(x+1./3.,u.y)).r,texture(s,vec2(x+2./3.,u.y)).r);}
  void main(){vec3 v=mix(mix(p(a),p(b),t),p(h),o);v.y=smoothstep(.02,.98,v.y);z=vec4(vec3(min(v.x,v.y))+mix(bm,bl,u.x)*v.z,v.y);}`), vs = g.createVertexArray()
  const tex = {}, red = []
  const ucitaj = async n => { try { const o = await createImageBitmap(await (await fetch(`p/${n}.webp?v=21`)).blob()); await new Promise(r => red.push([n, o, r])) } catch { } }
  // najviše jedna slika po osvježenju ekrana ide na karticu
  const posalji = () => { const e = red.shift(); if (!e) return; const [n, o, gotovo] = e; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, tex[n] = g.createTexture()); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texImage2D(g.TEXTURE_2D, 0, g.R8, g.RED, g.UNSIGNED_BYTE, o); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); o.close(); gotovo() }
  const vel = mob ? 'm' : 'v', spremno = Promise.all(['hc00', 'h20'].map(ucitaj))
  spremno.then(async () => { const n = [...Array.from({ length: 16 }, (_, i) => vel + 'c' + dva(i)), ...Array.from({ length: 37 }, (_, i) => vel + dva(i))].sort((a, b) => parseInt(a.slice(-2)) % 4 - parseInt(b.slice(-2)) % 4); await Promise.all(Array.from({ length: 4 }, async () => { while (n.length) await ucitaj(n.shift()) })); for (const x of ['h04', 'hc15', 'h36', 'h00']) await ucitaj(x) })
  const ime = (n, f) => (n == 'k' ? 'c' : '') + dva(f)
  const nadji = (n, f) => { for (let i = 0; i < 37; i++) for (const j of [f - i, f + i]) if (tex[vel + ime(n, j)]) return tex[vel + ime(n, j)]; return tex[n == 'k' ? 'hc00' : 'h20'] }

  let K = RACUNALO, mir = 0, vis = 1, dpr = 1, sporo = 0, W, H, P
  const T = {}
  const api = {
    spremno,
    boje(b) { P = Object.fromEntries(['main', 'accent', 'light'].map(k => [k, b[k].match(/\d+/g).slice(0, 3).map(v => v / 255)])); g.useProgram(pp); for (const [n, k] of [['bm', 'main'], ['ba', 'accent'], ['bl', 'light']]) g.uniform3fv(A[n], P[k].map(v => v ** 2.2)); g.useProgram(ps); g.uniform3fv(B.bm, P.main); g.uniform3fv(B.bl, P.light) },
    velicina(k = 1) {
      W = c.clientWidth; H = c.clientHeight; vis = mob ? document.documentElement.clientHeight : innerHeight; K = W > vis ? RACUNALO : MOBITEL; dpr = k * min(devicePixelRatio, 2, sqrt((mob ? 1.6e6 : 2.8e6) / W / H)); c.width = round(W * dpr); c.height = round(H * dpr); g.viewport(0, 0, c.width, c.height)
      g.useProgram(pp); g.uniform1f(A.om, W / H); g.uniform1f(A.f, 3.73); g.uniform1f(A.vis, c.height * 1.03); g.useProgram(ps); g.uniform1i(B.a, 0); g.uniform1i(B.b, 1); g.uniform1i(B.h, 2)
      for (const n of 'ldk') T[n] ??= { ...V, ...K[n][0], h: 0 }
    },
    crtaj(t, dt, gdje, stoj, mx, my, uvod, glas) {
      posalji(); if (dt < .1) { sporo = max(0, sporo + (dt > .024 ? 1 : -1)); if (sporo > 60 && api.kv !== .6) { sporo = 0; api.velicina(api.kv = api.kv ? .6 : .8) } } // spor uređaj: manje piksela
      g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.enable(g.BLEND)
      g.useProgram(pp); g.bindVertexArray(vp); g.blendFunc(g.ONE, g.ONE); g.uniform1f(A.t, t); g.uniform1f(A.glas, glas); g.uniform1f(A.mx, mx); g.uniform1f(A.my, my); g.drawArrays(g.POINTS, 0, N)
      if (!tex.h20 || !tex.hc00) return
      g.useProgram(ps); g.bindVertexArray(vs); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA)
      mir += (stoj - mir) * (1 - exp(-dt * 9)) // dok dio stoji, slušalice se i dalje lagano miču sa skrolom
      const i = min(5, floor(gdje)), q = gdje - i, e = q * q * (3 - 2 * q), l = 1 - exp(-dt * 9), u = 1 - (1 - uvod) ** 4, m = K == MOBITEL ? min(W, vis * .46) : vis
      ;['k', 'l', 'd'].forEach((n, j) => {
        const v = T[n], a = K[n][i], b = K[n][i + 1]
        for (const k in V) { const cilj = mix(a[k] ?? V[k], b[k] ?? V[k], e); v[k] += ((k == 'f' ? round(cilj) : cilj) - v[k]) * l } // sličica se uvijek smiri na cijelom broju, pa nema dvostruke slike
        const s = v.s * m * (1 + mir * .035), faza = t * .9 + j * 2.1, x = W / 2 + v.x * W + v.X * m - mx * s * (.015 + j * .012), y = vis / 2 + v.y * vis + v.Y * m - my * s * .02 + sin(faza) * s * .012 + (1 - u) * vis * (n == 'k' ? .35 : -.25)
        const f0 = floor(v.f + .001), f1 = min(f0 + 1, n == 'k' ? 15 : 36), fr = round(v.f), ostra = tex['h' + ime(n, fr)], blizu = abs(v.f - fr) < .06
        v.h = max(0, min(1, v.h + (ostra && blizu ? dt * 4 : -dt * 12)))
        if (x + s < 0 || x - s > W || y + s < 0 || y - s > H) return
        const mr = n == 'd' ? -1 : 1, kt = (v.r + (n == 'k' ? 2 : 7) * mir * (n == 'd' ? -1 : 1) + sin(faza * .7) * 1.4 + (1 - u) * 14 * -mr) * PI / 180, X = 2 * s / W, Y = 2 * s / H
        g.uniform4f(B.m, cos(kt) * mr * X, -sin(kt) * X, -sin(kt) * mr * Y, -cos(kt) * Y); g.uniform2f(B.c, x / W * 2 - 1, 1 - y / H * 2)
        g.uniform1f(B.t, blizu ? round(v.f - f0) : v.f - f0); g.uniform1f(B.o, ostra ? v.h : 0)
        ;[nadji(n, f0), nadji(n, f1), ostra ?? tex.h20].forEach((x, k) => { g.activeTexture(g.TEXTURE0 + k); g.bindTexture(g.TEXTURE_2D, x) }); g.drawArrays(g.TRIANGLE_STRIP, 0, 4)
      })
    }
  }
  return api
}

// ---------- zvuk: mala petlja složena u pregledniku; prašina diše s njom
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
