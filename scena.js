// Pozadinska prašina, slušalice i globus u jednom WebGL platnu. Slušalice su niz unaprijed izrađenih slika (izvor/slusalice.py),
// sve su učitane u grafičku karticu prije nego zatrebaju, pa se dok skrolaš ništa ne slaže i ne dekodira.
const { sin, cos, min, max, abs, round, floor, exp, sqrt, PI } = Math
const mix = (a, b, t) => a + (b - a) * t, dva = n => String(n).padStart(2, '0')

/* Kadrovi po dijelovima 00 do 08. x, y: pomak od sredine ekrana (dio širine i visine); X, Y: isto, ali u mjeri slike m
   (visina ekrana na računalu, širina na mobitelu); s: veličina u m; f: sličica (slušalica 0-36, kutijica 0-15); r: nagib u stupnjevima. */
const V = { x: 0, y: 0, X: 0, Y: 0, s: .6, f: 20, r: 0 }
// poza s početka: kutijica otvorena i nagnuta dolje, slušalice lebde iznad; u = veličina, x i y = mjesto
const poza = (u, x, y) => ({ l: { x, y, X: -125 * u, Y: -345 * u, s: 549 * u, r: -29 }, d: { x, y, X: 69 * u, Y: -168 * u, s: 549 * u, r: 31 }, k: { x, y, Y: 194 * u, s: 933 * u, f: 0, r: -16 } })
const slozi = (p, z, k) => Object.fromEntries(['l', 'd', 'k'].map(n => [n, [p[n], ...k[n], z[n]]]))
const RACUNALO = slozi({ l: { x: -.13, y: -.13, s: .36, f: 36, r: -14 }, d: { x: .43, y: -.13, s: .34, f: 20, r: 20 }, k: { x: .1, y: 1.4, s: .8, f: 0, r: -16 } }, poza(.00036, 0, -.175), {
  l: [{ x: .29, y: .03, s: 1.2, f: 4, r: -10 }, { x: .45, y: -1.1, s: .9 }, { x: .045, y: .25, s: .4, f: 36, r: -14 }, { x: .25, y: .04, s: 1.15, f: 0, r: 12 }, { x: .7, y: -1.1, s: 1, f: 6 }, { x: .8, y: -1.2, s: .9, f: 12 }, { x: .7, y: -.9, s: .7, f: 12 }],
  d: [{ x: .75, y: -.7, s: .8, f: 30, r: 60 }, { x: .8, y: .9, s: .8 }, { x: .425, y: -.25, s: .4, f: 20, r: 18 }, { x: .8, y: .9, s: .8 }, { x: .8, y: 1.2, s: .7 }, { x: .8, y: 1.2, s: .6 }, { x: .8, y: .9, s: .6 }],
  k: [{ x: .14, y: 1.15, s: .95, f: 2, r: -30 }, { x: .2, y: 0, s: 1.15, f: 15, r: -4 }, { x: .2, y: -1.2, s: 1, f: 15, r: 20 }, { y: -1.3, f: 15 }, { y: -1.3, f: 15 }, { y: -1.3, f: 9 }, { y: -1.2, s: .4, f: 4 }]
})
const MOBITEL = slozi({ l: { x: -.32, y: .1, s: .52, f: 36, r: -16 }, d: { x: .33, y: -.13, s: .5, f: 20, r: 22 }, k: { y: 1.2, s: 1, f: 0, r: -16 } }, poza(.0007, 0, -.2), {
  l: [{ x: .14, y: -.27, s: 1, f: 4, r: -10 }, { x: -1, y: -.5, s: 1 }, { x: -.36, y: -.15, s: .44, f: 36, r: -12 }, { x: .16, y: -.27, s: .95, f: 0, r: 12 }, { x: .9, y: -.8, s: .9, f: 6 }, { x: .9, y: -.9, s: .8, f: 9 }, { x: .02, y: -.27, s: .62, f: 12, r: 18 }],
  d: [{ x: 1.1, y: -.6, s: .9, f: 30, r: 50 }, { x: 1.1, y: .2, s: .8 }, { x: .37, y: -.33, s: .42, f: 20, r: 18 }, { x: 1.1, y: 0, s: .8 }, { x: 1.2, y: 0, s: .7 }, { x: 1.2, y: -.4, s: .6 }, { x: 1.1, y: -.7, s: .6 }],
  k: [{ x: -1.1, y: .3, s: 1, f: 2, r: -30 }, { y: -.31, s: .8, f: 15, r: -4 }, { x: 1.2, y: -.3, s: 1, f: 15 }, { y: -1, f: 15 }, { y: -1.1, f: 15 }, { y: -1.1, f: 9 }, { y: -1, s: .6, f: 4 }]
})

/* globus po dijelovima: x, y središte kao gore, s polumjer u m, t nagib prema gore (geografska širina u sredini), u koliko drži Jadran u sredini */
const ISPOD = { x: 0, y: 2.6, s: 1.5, t: 30, u: 0 }
const GLOBUS_R = [ISPOD, ISPOD, ISPOD, ISPOD, { x: 0, y: 2.1, s: 1.5, t: 52, u: 1 }, { x: .02, y: .14, s: .37, t: 38, u: 0 }, { x: .26, y: .6, s: .92, t: 8, u: 1 }, { x: 1, y: .9, s: .8, t: 20, u: 0 }, { x: .36, y: -.2, s: .13, t: 24, u: 0 }]
const GLOBUS_M = [ISPOD, ISPOD, ISPOD, ISPOD, { x: 0, y: 1.25, s: 1.35, t: 52, u: 1 }, { x: 0, y: -.1, s: .47, t: 38, u: 0 }, { x: .1, y: .1, s: 1.05, t: 6, u: 1 }, { x: 1.6, y: -.4, s: .8, t: 20, u: 0 }, { x: .3, y: -.33, s: .13, t: 24, u: 0 }]
const GLOBUS_L = GLOBUS_R.map((g, i) => i == 5 ? { ...g, x: .25, y: .04, s: .4 } : g) // položen mobitel: globus desno, tekst lijevo

const PRASINA = [.45, 1, .8, .45, 1, .9, .6, 1, 1] // gdje je aplikacija na ekranu prašine je manje, da ne prlja sučelje

/* Svaka stranica bira kadrove: slus i globus su popisi brojeva kadrova, po jedan za svaki dio stranice. Bez njih ostaje samo prašina. */
export function scena(c, mob, { slus, globus, n: dijelova }, bio = new Uint8Array(256)) {
  const biraj = (p, k) => k.map(i => p[i]), kadrovi = p => slus && { l: biraj(p.l, slus), d: biraj(p.d, slus), k: biraj(p.k, slus) }
  const RAC = kadrovi(RACUNALO), MOB = kadrovi(MOBITEL), [GR, GM, GL] = [GLOBUS_R, GLOBUS_M, GLOBUS_L].map(p => globus && biraj(p, globus)), prasina = i => PRASINA[(slus ?? globus)?.[i]] ?? 1
  const g = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' }); if (!g) return null
  const prog = (v, f) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(p, o) } g.linkProgram(p); const L = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const n = g.getActiveUniform(p, i).name; L[n] = g.getUniformLocation(p, n) } return [p, L] }
  // ---- prašina
  const [pp, A] = prog(`attribute vec3 a;attribute vec2 q;uniform float t,vis,om,f,mx,my,ja;varying float o,z,k;void main(){vec3 p=a;p.x=mod(p.x+t*(.05+q.y*.08)+6.5,13.)-6.5;p.y+=sin(t*.25+q.y*40.)*.25;float d=8.5-p.z;p.xy-=vec2(mx,-my)*(.12+.03*p.z);
  float dz=abs(d-8.5);z=smoothstep(1.5,6.,dz);gl_Position=vec4(p.x*f/om,p.y*f,0.,d);gl_PointSize=min((.012+q.x*.05)*(1.+z*2.2)*.85*vis/d*2.1,vis*.05);o=.95*ja/(1.+z*5.);k=q.y;}`, `precision mediump float;varying float o,z,k;uniform vec3 bm,ba,bl;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float a=mix(exp(-d*d*4.),smoothstep(1.,.86,d)*.55,z);vec3 c=k<.5?bl:k<.82?bm*1.5:ba;gl_FragColor=vec4(c*a*o,0.);}`)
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
  // ---- globus: kugla se računa u shaderu, a iz slika dolaze rubovi (udaljenost do obale ili granice), države, reljef i svjetla gradova
  const [pg, C] = prog(`#version 300 es
  uniform vec4 m;out vec2 q;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;q*=1.5;gl_Position=vec4(m.xy+q*m.zw,0.,1.);}`, `#version 300 es
  precision highp float;in vec2 q;uniform sampler2D ru,dr,re,sv,bi;uniform float la,fi,px,zad;uniform vec4 val;out vec4 o;
  const vec3 MORE=vec3(.106,.176,.29),KOPNO=vec3(.365,.478,.604),SVJ=vec3(.725,.86,.98),BIO=vec3(.60,.85,1.);
  void main(){float r=length(q);
    float sun=dot(normalize(q+1e-5),normalize(vec2(-.62,.55)));
    float gl=exp(-max(r-1.,0.)*7.)*(.34+.30*sun)*smoothstep(1.5,1.15,r);vec3 sjaj=vec3(.30,.52,.95)*gl;
    if(r>1.+px){o=vec4(sjaj,0.);return;}
    float z=sqrt(max(0.,1.-r*r));vec3 p=vec3(q,z);float cf=cos(fi),sf=sin(fi);
    vec3 w=vec3(p.x,p.y*cf+z*sf,z*cf-p.y*sf);
    float lo=atan(w.x,w.z)+la,l=asin(clamp(w.y,-1.,1.));vec2 u=vec2(lo/6.2831853+.5,.5-l/3.14159265);
    vec2 dx=dFdx(u),dy=dFdy(u);dx.x-=round(dx.x);dy.x-=round(dy.x); // šav na 180. meridijanu
    float d=(textureGrad(ru,u,dx,dy).r*255.-128.)/14.,sx=length(dx*vec2(4096.,2048.)),sy=length(dy*vec2(4096.,2048.));
    float sir=clamp(length(vec2(dFdx(d),dFdy(d))),clamp(min(sx,sy),.12,8.),8.); // točaka slike po pikselu, mjereno poprijeko na rub
    float k=smoothstep(-.5,.5,d/sir+.5),crta=1.-smoothstep(.35,1.25,abs(d)/sir);
    float R=(textureGrad(re,u,dx,dy).r-.808)*2.4;
    int id=int(texture(dr,vec2(fract(u.x),u.y)).r*255.+.5);float b=texelFetch(bi,ivec2(id,0),0).r*k;
    vec3 a=vec3(cos(l)*sin(lo),sin(l),cos(l)*cos(lo));float udalj=acos(clamp(dot(a,val.xyz),-1.,1.));
    if(id==int(zad)&&id>0)b*=1.-smoothstep(val.w-.04,val.w,udalj);
    vec3 n=normalize(p+vec3(-R,R,0.)*.35*k);float dan=smoothstep(-.18,.62,dot(n,normalize(vec3(-.62,.55,.56))));
    vec3 ko=mix(KOPNO*.98,SVJ,clamp(R*1.1,0.,.55))*(1.+min(R,0.)*.75);ko=mix(ko,BIO*(1.+R*.35),b*.92);
    vec3 x=mix(MORE*(1.+.25*z),ko,k);
    x=mix(x,mix(SVJ,vec3(.10,.17,.28),b),crta*mix(.44,.42,step(.5,d/sir))*step(.0,d+sir));
    x*=mix(vec3(.23,.27,.40),vec3(1.12),dan);
    float grad=textureGrad(sv,u,dx,dy).r;x+=vec3(1.,.80,.50)*grad*(1.-dan)*1.15*k;
    float val2=exp(-pow((udalj-val.w)*60.,2.))*step(udalj,.5)*max(0.,1.-val.w*2.2)*step(.5,zad);x+=BIO*val2*.7; // prsten od dodira
    float rub=pow(1.-z,3.2);x+=vec3(.36,.60,1.)*rub*(.22+.75*dan);
    float A=1.-smoothstep(1.-px,1.+px,r);o=vec4(mix(sjaj,x,A),A);}`)
  const tex = {}, red = []
  const ucitaj = async n => { try { const o = await createImageBitmap(await (await fetch(`/p/${n}.webp?v=21`)).blob()); await new Promise(r => red.push([n, o, r])) } catch { } }
  // globus se učita tek kad su slušalice gotove ili kad mu se približiš
  let ids, imena = [], svijet
  const bt = g.createTexture(), biloJe = () => { g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, bt); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texImage2D(g.TEXTURE_2D, 0, g.R8, 256, 1, 0, g.RED, g.UNSIGNED_BYTE, bio); for (const k of ['MIN', 'MAG']) g.texParameteri(g.TEXTURE_2D, g[`TEXTURE_${k}_FILTER`], g.NEAREST) }
  biloJe()
  const ucitajSvijet = () => svijet ??= (async () => {
    imena = await (await fetch('/g/drzave.json')).json()
    for (const n of ['rub', 'reljef', 'svjetla', 'drzave']) {
      const o = await createImageBitmap(await (await fetch(`/g/${n}.webp?v=1`)).blob(), { colorSpaceConversion: 'none' })
      if (n == 'drzave') { const p = document.createElement('canvas'); p.width = 2048; p.height = 1024; const x = p.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; x.drawImage(o, 0, 0, 2048, 1024); const q = x.getImageData(0, 0, 2048, 1024).data; ids = new Uint8Array(2048 * 1024); for (let i = 0; i < ids.length; i++) ids[i] = q[i * 4] }
      await new Promise(r => red.push([n, o, r]))
    }
  })().catch(() => setTimeout(() => svijet = null, 5000)) // mreža pukla: probaj opet za 5 s, ne u svakoj sličici
  // najviše jedna slika po osvježenju ekrana ide na karticu
  const posalji = () => { const e = red.shift(); if (!e) return; const [n, o, gotovo] = e; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, tex[n] = g.createTexture()); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texImage2D(g.TEXTURE_2D, 0, g.R8, g.RED, g.UNSIGNED_BYTE, o); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE)
    if (n == 'drzave') for (const k of ['MIN', 'MAG']) g.texParameteri(g.TEXTURE_2D, g[`TEXTURE_${k}_FILTER`], g.NEAREST) // brojevi država se ne smiju miješati
    if (['rub', 'reljef', 'svjetla'].includes(n)) g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.REPEAT)
    o.close(); gotovo() }
  const vel = mob ? 'm' : 'v', spremno = Promise.all(slus ? ['hc00', 'h20'].map(ucitaj) : [])
  if (slus) spremno.then(async () => { const n = [...Array.from({ length: 16 }, (_, i) => vel + 'c' + dva(i)), ...Array.from({ length: 37 }, (_, i) => vel + dva(i))].sort((a, b) => parseInt(a.slice(-2)) % 4 - parseInt(b.slice(-2)) % 4); await Promise.all(Array.from({ length: 4 }, async () => { while (n.length) await ucitaj(n.shift()) })); for (const x of ['h04', 'hc15', 'h36', 'h00']) await ucitaj(x) })
  const ime = (n, f) => (n == 'k' ? 'c' : '') + dva(f)
  const nadji = (n, f) => { for (let i = 0; i < 37; i++) for (const j of [f - i, f + i]) if (tex[vel + ime(n, j)]) return tex[vel + ime(n, j)]; return tex[n == 'k' ? 'hc00' : 'h20'] }

  let K = RAC, uspravno = false, mir = 0, vis = 1, dpr = 1, sporo = 0, W, H, P
  let stup = RAC?.k[2]
  const T = {}, G = { ...ISPOD, l: .26, vl: 0, vt: 0, dt: 0, drzi: false, R: 1, X: 0, Y: 0, zad: 0, val: [0, 0, 1, 9] }, omotaj = a => a - 2 * PI * round(a / 2 / PI)
  const naKugli = (x, y) => { const p = (x - G.X) / G.R, q = (G.Y - y) / G.R, r = p * p + q * q; if (r > 1) return null; const z = sqrt(1 - r), f = G.fi, w = [p, q * cos(f) + z * sin(f), z * cos(f) - q * sin(f)]; return [omotaj(Math.atan2(w[0], w[2]) + G.la), Math.asin(max(-1, min(1, w[1])))] }
  const api = {
    spremno, bio, pomak: 0, naKugli: (x, y) => !!naKugli(x, y),
    // dodir na globus: vrati državu pod prstom, ili najbližu ako je prst malo promašio
    dodir(x, y) {
      const p = naKugli(x, y); if (!p || !ids) return null
      const u = (p[0] / 2 / PI + .5) * 2048 | 0, v = (.5 - p[1] / PI) * 1024 | 0; let n = 0
      for (let r = 0; r < 9 && !n; r++) for (let j = -r; j <= r && !n; j++) for (let i = -r; i <= r && !n; i++) if (max(abs(i), abs(j)) == r) n = ids[max(0, min(1023, v + j)) * 2048 + (u + i + 2048) % 2048]
      if (!n) return null
      bio[n] = bio[n] ? 0 : 255; biloJe(); G.zad = n; G.val = [cos(p[1]) * sin(p[0]), sin(p[1]), cos(p[1]) * cos(p[0]), bio[n] ? 0 : 9]
      return { ime: imena[n], bio: !!bio[n] }
    },
    // kutijica stoji na stupcu grafa: x je sredina stupca, y njegov vrh, w željena širina kutijice u pikselima
    naStupac(x, y, w) { const m = uspravno ? min(W, vis * .46) : vis, s = w / .717; stup = { x: x / W - .5, y: (y - s * .285) / vis - .5, s: s / m, f: 15, r: 5 } },
    sredina: () => [G.X, G.Y, G.R],
    vuci(dx, dy, dt) { const k = 1 / G.R; G.l -= dx * k; G.dt = max(-.6, min(.7, G.dt + dy * k)); G.vl = mix(G.vl, -dx * k / max(dt, .004), .5) },
    drzi(v) { G.drzi = v; if (v) G.vl = 0 },
    boje(b) { P = Object.fromEntries(['main', 'accent', 'light'].map(k => [k, b[k].match(/\d+/g).slice(0, 3).map(v => v / 255)])); g.useProgram(pp); for (const [n, k] of [['bm', 'main'], ['ba', 'accent'], ['bl', 'light']]) g.uniform3fv(A[n], P[k].map(v => v ** 2.2)); g.useProgram(ps); g.uniform3fv(B.bm, P.main); g.uniform3fv(B.bl, P.light) },
    velicina(k = 1) {
      W = c.clientWidth; H = c.clientHeight; vis = mob ? document.documentElement.clientHeight : innerHeight; uspravno = W <= vis; K = uspravno ? MOB : RAC; dpr = k * min(devicePixelRatio, 2, sqrt((mob ? 1.6e6 : 2.8e6) / W / H)); c.width = round(W * dpr); c.height = round(H * dpr); g.viewport(0, 0, c.width, c.height)
      g.useProgram(pp); g.uniform1f(A.om, W / H); g.uniform1f(A.f, 3.73); g.uniform1f(A.vis, c.height * 1.03); g.useProgram(ps); g.uniform1i(B.a, 0); g.uniform1i(B.b, 1); g.uniform1i(B.h, 2); g.useProgram(pg); ['ru', 'dr', 're', 'sv', 'bi'].forEach((n, k) => g.uniform1i(C[n], k))
      if (K) for (const n of 'ldk') T[n] ??= { ...V, ...K[n][0], h: 0 }
    },
    crtaj(t, dt, gdje, stoj, mx, my, uvod) {
      posalji(); if (dt < .1) { sporo = max(0, sporo + (dt > .024 ? 1 : -1)); if (sporo > 60 && api.kv !== .6) { sporo = 0; api.velicina(api.kv = api.kv ? .6 : .8) } } // spor uređaj: manje piksela
      g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.enable(g.BLEND)
      g.useProgram(pp); g.bindVertexArray(vp); g.blendFunc(g.ONE, g.ONE); g.uniform1f(A.t, t); g.uniform1f(A.mx, mx); g.uniform1f(A.my, my); for (const [n, k] of [['bm', 'main'], ['ba', 'accent'], ['bl', 'light']]) g.uniform3fv(A[n], P[k].map(v => v ** 2.2)); g.uniform1f(A.ja, mix(prasina(floor(gdje)), prasina(floor(gdje) + 1), gdje % 1)); g.drawArrays(g.POINTS, 0, N)
      mir += (stoj - mir) * (1 - exp(-dt * 9)) // dok dio stoji, slušalice se i dalje lagano miču sa skrolom
      const i = max(0, min(dijelova - 2, floor(gdje))), q = gdje - i, e = q * q * (3 - 2 * q), l = 1 - exp(-dt * 9), m = uspravno ? min(W, vis * .46) : vis
      if (globus) ucitajSvijet()
      if (globus && tex.drzave) {
        const S = uspravno ? GM : vis < 560 ? GL : GR, a = S[i], b = S[i + 1]
        for (const k in ISPOD) G[k] += (mix(a[k], b[k], e) - G[k]) * l
        if (!G.drzi) { G.l += (G.vl + .035) * dt; G.vl *= exp(-dt * 2.2); G.dt *= exp(-dt * .5) }
        G.val[3] += dt * .55
        G.la = G.l + omotaj(.27 - G.l) * G.u; G.fi = G.t * PI / 180 + G.dt * (1 - G.u) + my * .03; G.la += mx * .04 * (1 - G.u)
        G.R = G.s * m * (1 + mir * .03); G.X = W / 2 + G.x * W; G.Y = vis / 2 + G.y * vis
        if (G.Y - G.R * 1.4 < H && G.X - G.R * 1.4 < W) {
          g.useProgram(pg); g.bindVertexArray(vs); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA)
          g.uniform4f(C.m, G.X / W * 2 - 1, 1 - G.Y / H * 2, 2 * G.R / W, 2 * G.R / H); g.uniform1f(C.la, G.la); g.uniform1f(C.fi, G.fi); g.uniform1f(C.px, 1 / (G.R * dpr)); g.uniform1f(C.zad, G.zad); g.uniform4fv(C.val, G.val)
          ;[tex.rub, tex.drzave, tex.reljef, tex.svjetla, bt].forEach((x, k) => { g.activeTexture(g.TEXTURE0 + k); g.bindTexture(g.TEXTURE_2D, x) }); g.drawArrays(g.TRIANGLE_STRIP, 0, 4)
        }
      }
      if (!slus || !tex.h20 || !tex.hc00) return
      g.useProgram(ps); g.bindVertexArray(vs); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA)
      const u = 1 - (1 - uvod) ** 4
      ;['k', 'l', 'd'].forEach((n, j) => {
        const v = T[n], a = n == 'k' && i == 2 ? stup : K[n][i], b = n == 'k' && i == 1 ? stup : K[n][i + 1]
        for (const k in V) { const cilj = mix(a[k] ?? V[k], b[k] ?? V[k], e) + (n == 'k' && k == 'y' && i == 2 ? api.pomak / vis * (1 - e) : 0); v[k] += ((k == 'f' ? round(cilj) : cilj) - v[k]) * l } // sličica se uvijek smiri na cijelom broju, pa nema dvostruke slike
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
