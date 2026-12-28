// Prašina u pozadini (WebGL) i slušalice kao niz fotografskih slika (2D). Slike radi izvor/slusalice.py.
const { sin, min, max, round, floor, exp, PI } = Math
const mix = (a, b, t) => a + (b - a) * t

export function prasina(c, mob) {
  const g = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!g) return null
  const p = g.createProgram(), sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(p, o) }
  sh(g.VERTEX_SHADER, `attribute vec3 a;attribute vec2 q;uniform float t,vis,glas,om,f,mx,my;varying float o,z,k;void main(){vec3 p=a;p.x=mod(p.x+t*(.05+q.y*.08)+6.5,13.)-6.5;p.y+=sin(t*.25+q.y*40.)*.25;float d=8.5-p.z;p.xy-=vec2(mx,-my)*(.12+.03*p.z);
  float dz=abs(d-8.5);z=smoothstep(1.5,6.,dz);gl_Position=vec4(p.x*f/om,p.y*f,0.,d);gl_PointSize=min((.012+q.x*.05)*(1.+z*2.2)*(.85+glas*.35)*vis/d*2.1,vis*.05);o=.95/(1.+z*5.);k=q.y;}`)
  sh(g.FRAGMENT_SHADER, `precision mediump float;varying float o,z,k;uniform vec3 bm,ba,bl;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float a=mix(exp(-d*d*4.),smoothstep(1.,.86,d)*.55,z);vec3 c=k<.5?bl:k<.82?bm*1.5:ba;gl_FragColor=vec4(c*a*o,0.);}`)
  g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return null
  g.useProgram(p); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE)
  const N = mob ? 1500 : 3500, d = new Float32Array(N * 5), R = Math.random
  for (let i = 0; i < N; i++) d.set([(R() - .5) * 13, (R() - .5) * 8, -7 + R() * 11, R() ** 5, R()], i * 5)
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, d, g.STATIC_DRAW)
  for (const [n, k, o] of [['a', 3, 0], ['q', 2, 12]]) { const l = g.getAttribLocation(p, n); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, k, g.FLOAT, false, 20, o) }
  const u = n => g.getUniformLocation(p, n), L = Object.fromEntries(['t', 'vis', 'glas', 'om', 'f', 'mx', 'my', 'bm', 'ba', 'bl'].map(n => [n, u(n)])), dpr = min(devicePixelRatio, 1.5)
  return {
    velicina() { c.width = c.clientWidth * dpr; c.height = c.clientHeight * dpr; g.viewport(0, 0, c.width, c.height); g.uniform1f(L.om, c.width / c.height); g.uniform1f(L.f, 3.73); g.uniform1f(L.vis, c.height * 1.03) },
    boje(b) { for (const [n, k] of [['bm', 'main'], ['ba', 'accent'], ['bl', 'light']]) g.uniform3fv(L[n], b[k].match(/\d+/g).slice(0, 3).map(v => (v / 255) ** 2.2)) },
    crtaj(t, glas, mx, my) { g.uniform1f(L.t, t); g.uniform1f(L.glas, glas); g.uniform1f(L.mx, mx); g.uniform1f(L.my, my); g.drawArrays(g.POINTS, 0, N) }
  }
}

/* Kadrovi po dijelovima 00 do 06. x i y su udaljenost od sredine ekrana (dio širine i visine), s je veličina slike
   prema visini (računalo) ili širini (mobitel), f je sličica okreta 0-40, r nagib u stupnjevima. */
const V = { x: 0, y: 0, s: .6, f: 23, r: 0 }
const RACUNALO = {
  l: [{ x: -.1, y: .1, s: .76, r: -13 }, { x: .29, y: .05, s: 1.25, f: 11, r: -8 }, { x: .42, y: -1.1, s: .9, f: 30 }, { x: .13, y: .0, s: .86, f: 38, r: -10 }, { x: .24, y: .04, s: 1.25, f: 2, r: 12 }, { x: .7, y: -.9, s: .8, f: 20 }, { x: -.2, y: -.2, s: .5, r: -16 }],
  d: [{ x: .1, y: .1, s: .76, r: 13 }, { x: .8, y: -.5, s: 1, f: 30, r: 40 }, { x: .8, y: .9, s: .8, f: 30 }, { x: .31, y: .05, s: .86, f: 23, r: 14 }, { x: .8, y: .9, s: .9, f: 10 }, { x: .8, y: .9, s: .8 }, { x: .2, y: -.2, s: .5, r: 16 }],
  k: [{ y: 1.3 }, { x: .22, y: 1.3, s: 1 }, { x: .2, y: 0, s: .98, r: -4 }, { x: .2, y: -1.3, s: 1, r: 20 }, { y: -1.3 }, { y: -1.2, s: .5 }, { y: -.2, s: .5 }]
}
const MOBITEL = {
  l: [{ x: -.17, y: .05, s: .98, r: -13 }, { x: .16, y: -.27, s: 1.05, f: 11, r: -8 }, { x: -.9, y: -.5, s: 1, f: 20 }, { x: -.2, y: -.22, s: .8, f: 38, r: -8 }, { x: .16, y: -.27, s: .95, f: 2, r: 12 }, { x: .9, y: -.7, s: .8, f: 12 }, { x: -.33, y: -.2, s: .44, r: -10 }],
  d: [{ x: .17, y: .05, s: .98, r: 13 }, { x: 1, y: -.6, s: 1, f: 30, r: 40 }, { x: 1, y: .2, s: .8, f: 30 }, { x: .2, y: -.22, s: .8, f: 23, r: 14 }, { x: 1.1, y: 0, s: .8, f: 10 }, { x: 1, y: -.7, s: .8 }, { x: .33, y: -.2, s: .44, r: 10 }],
  k: [{ x: .3, y: 1 }, { x: 1.1, y: -.2, s: .9 }, { x: 0, y: -.21, s: .9, r: -4 }, { x: -1.1, y: -.3, s: .9 }, { y: -1 }, { y: -1, s: .5 }, { y: -.2, s: .4 }]
}
const OSTRE = [23, 11, 38, 2]

export function slusalice(c, mob) {
  const g = c.getContext('2d'), put = mob ? 'm' : 'v', dva = n => String(n).padStart(2, '0')
  let K = innerWidth > innerHeight ? RACUNALO : MOBITEL
  const slike = {}, ucitaj = async n => { try { const [a, b] = await Promise.all([n, n + 'r'].map(async x => createImageBitmap(await (await fetch(`p/${x}.webp`)).blob()))); slike[n] = [a, b] } catch { } }
  const spremno = ucitaj('h23')
  spremno.then(async () => { await Promise.all([ucitaj('hcase'), ...Array.from({ length: 41 }, (_, i) => ucitaj(put + dva(i)))]); for (const i of OSTRE.slice(1)) await ucitaj('h' + dva(i)) })
  const T = Object.fromEntries(['l', 'd', 'k'].map(n => [n, { c: document.createElement('canvas'), kljuc: '', v: { ...V, ...K[n][0] } }]))
  let P, dpr = 1, W, H
  // osnovna slika plus rubno svjetlo obojano temom; slaže se samo kad se promijeni sličica ili tema
  const slozi = (n, o) => {
    const f = max(0, min(40, round(o.v.f))); let ime = n == 'k' ? 'hcase' : OSTRE.includes(f) && slike['h' + dva(f)] ? 'h' + dva(f) : put + dva(f)
    if (!slike[ime]) { if (o.kljuc || !(ime = n != 'k' && slike.h23 && 'h23')) return !!o.kljuc }
    const kljuc = ime + P.main; if (o.kljuc == kljuc) return true
    const [a, b] = slike[ime], q = o.c, x = q.getContext('2d'); q.width = a.width; q.height = a.height
    const l = x.createLinearGradient(0, 0, q.width, 0); l.addColorStop(0, P.main); l.addColorStop(1, P.light)
    x.drawImage(b, 0, 0, q.width, q.height); x.globalCompositeOperation = 'source-in'; x.fillStyle = l; x.fillRect(0, 0, q.width, q.height)
    x.globalCompositeOperation = 'lighter'; x.drawImage(a, 0, 0); o.kljuc = kljuc; return true
  }
  return {
    spremno, boje(b) { P = b },
    velicina() { dpr = min(devicePixelRatio, 2); W = c.clientWidth; H = c.clientHeight; K = W > innerHeight ? RACUNALO : MOBITEL; c.width = W * dpr; c.height = H * dpr; g.imageSmoothingQuality = 'high' },
    crtaj(t, dt, gdje, mx, my, uvod) {
      const i = min(5, floor(gdje)), f = gdje - i, e = f * f * (3 - 2 * f), l = 1 - exp(-dt * 8), u = 1 - (1 - uvod) ** 4, vis = innerHeight, m = K == MOBITEL ? min(W, vis * .46) : vis
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height)
      ;['k', 'd', 'l'].forEach((n, j) => {
        const o = T[n], v = o.v; for (const k in V) v[k] += (mix(K[n][i][k] ?? V[k], K[n][i + 1][k] ?? V[k], e) - v[k]) * l
        const s = v.s * m, faza = t * .9 + j * 2.1, x = W / 2 + v.x * W - mx * s * (.02 + j * .012), y = vis / 2 + v.y * vis - my * s * .02 + sin(faza) * s * .014 + (1 - u) * vis * .5
        if (x + s < 0 || x - s > W || y + s < 0 || y - s > H || !slozi(n, o)) return
        const smjer = n == 'd' ? -1 : 1, h = s * o.c.height / o.c.width
        g.setTransform(dpr, 0, 0, dpr, x * dpr, y * dpr); g.rotate((v.r + sin(faza * .7) * 1.6 + (1 - u) * 25 * -smjer) * PI / 180); g.scale(smjer, 1); g.drawImage(o.c, -s / 2, -h / 2, s, h)
      })
    }
  }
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
