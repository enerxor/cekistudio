// "City Lights": izmišljena pjesma koju stranica sama sklada. Jedan sat vodi i stihove i zvuk, pa se riječ upali točno kad se odsvira.
// Bez zvuka sat i dalje teče, pa stihovi idu; kad se zvuk upali, nastavi s istog mjesta.
export const KORAK = 60 / 88 / 4, TAKT = KORAK * 16
// svaki stih traje jedan takt: riječ, korak na kojem počinje (0 do 15) i nota
export const STIHOVI = [
  [['City', 0, 76], ['lights', 4, 74], ['behind', 8, 72]],
  [['Follow', 0, 72], ['the', 5, 71], ['sound', 8, 69]],
  [['Every', 0, 69], ['wave', 4, 72], ['comes', 8, 76]],
  [['back', 0, 74], ['around', 4, 72], ['again', 10, 69]],
  [['Hold', 0, 67], ['on', 3, 69], ['to', 6, 71], ['the', 8, 72], ['night', 10, 76]],
  [['Keep', 0, 76], ['the', 3, 74], ['volume', 5, 72], ['low', 10, 67]],
  [['Let', 0, 71], ['the', 3, 74], ['chorus', 5, 76], ['stay', 10, 79]],
  [['We', 0, 76], ['were', 3, 74], ['never', 6, 71], ['lost', 10, 69]]
]
export const TRAJANJE = TAKT * 64
export function pjesma(gdjePocinje = TAKT * 26) {
  let baza = gdjePocinje, od = performance.now() / 1000, svira = false, a, m, an, d, u8, n = 0, iduci = 0, tajmer, cuo = 0, prekid
  const sad = () => svira ? a.currentTime - (a.outputLatency || a.baseLatency || 0) : performance.now() / 1000
  const mjesto = () => (((baza + sad() - od) % TRAJANJE) + TRAJANJE) % TRAJANJE
  const hz = n => 440 * 2 ** ((n - 69) / 12), ak = [[45, 57, 60, 64, 71], [41, 53, 57, 60, 67], [48, 55, 60, 64, 71], [43, 55, 59, 62, 69]]
  let sum
  function slozi(kontekst) {
    a = kontekst; m = a.createGain(); an = a.createAnalyser(); d = a.createDelay(1)
    const kom = a.createDynamicsCompressor(), fb = a.createGain(), dw = a.createGain()
    m.gain.value = 0; an.fftSize = 512; u8 = new Uint8Array(512); d.delayTime.value = KORAK * 3; fb.gain.value = .42; dw.gain.value = .35
    m.connect(kom).connect(an).connect(a.destination); d.connect(fb).connect(d); d.connect(dw).connect(m)
    sum = a.createBuffer(1, a.sampleRate * .3, a.sampleRate); const z = sum.getChannelData(0); for (let i = 0; i < z.length; i++) z[i] = Math.random() * 2 - 1
  }
  const ton = (f, t, l, g, tip, cut, e) => { const o = a.createOscillator(), v = a.createGain(), q = a.createBiquadFilter(); o.type = tip; o.frequency.value = f; o.detune.value = (Math.random() - .5) * 12; q.type = 'lowpass'; q.frequency.setValueAtTime(cut, t); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(g, t + (l > 1 ? .5 : .008)); v.gain.exponentialRampToValueAtTime(.0001, t + l); o.connect(q).connect(v).connect(m); if (e) v.connect(d); o.start(t); o.stop(t + l + .05) }
  // glas: dva formanta i lagani vibrato, jedna nota po riječi
  const glas = (f, t, l) => {
    const v = a.createGain(), vib = a.createOscillator(), vd = a.createGain(); vib.frequency.value = 5.2; vd.gain.setValueAtTime(0, t); vd.gain.linearRampToValueAtTime(f * .009, t + l); vib.connect(vd)
    v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(.17, t + .035); v.gain.setTargetAtTime(.10, t + .06, .12); v.gain.setTargetAtTime(.0001, t + l * .8, .07)
    const f1 = a.createBiquadFilter(), f2 = a.createBiquadFilter(), nis = a.createBiquadFilter(); f1.type = f2.type = 'bandpass'; f1.frequency.value = 760; f1.Q.value = 2.2; f2.frequency.value = 1500; f2.Q.value = 4; nis.type = 'lowpass'; nis.frequency.value = 900
    for (const dt of [-6, 6]) { const o = a.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .97, t); o.frequency.exponentialRampToValueAtTime(f, t + .05); o.detune.value = dt; vd.connect(o.frequency); for (const q of [f1, f2, nis]) o.connect(q); o.start(t); o.stop(t + l + .4) }
    for (const q of [f1, f2, nis]) q.connect(v); vib.start(t); vib.stop(t + l + .4); v.connect(m); v.connect(d)
  }
  const odsviraj = (n, t, prvi) => {
    const k = n % 16, c = ak[(n >> 5) % 4], ostalo = 32 - n % 32
    if (n % 32 === 0 || prvi) c.slice(1).forEach(x => ton(hz(x), t, KORAK * (ostalo + 2), .045, 'sawtooth', 620))
    if (k % 8 === 0 || k === 10) { const o = a.createOscillator(), v = a.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + .12); v.gain.setValueAtTime(.55, t); v.gain.exponentialRampToValueAtTime(.0001, t + .32); o.connect(v).connect(m); o.start(t); o.stop(t + .35) }
    if (k % 8 === 4 || k % 4 === 2) { const b = a.createBufferSource(), v = a.createGain(), q = a.createBiquadFilter(), s = k % 8 === 4; b.buffer = sum; q.type = s ? 'bandpass' : 'highpass'; q.frequency.value = s ? 1700 : 8000; v.gain.setValueAtTime(s ? .2 : .05, t); v.gain.exponentialRampToValueAtTime(.0001, t + (s ? .18 : .05)); b.connect(q).connect(v).connect(m); b.start(t); b.stop(t + .25) }
    if (k % 8 === 0 || k === 6 || k === 11) ton(hz(c[0] - 12), t, .34, .2, 'triangle', 500)
    if ([2, 6, 12, 14].includes(k)) ton(hz(c[1 + (n * 7 + (n >> 4)) % 4] + 12), t, .3, .035, 'square', 1500, 1)
    const st = STIHOVI[(n >> 4) % 8], j = st.findIndex(r => r[1] === k); if (j >= 0) glas(hz(st[j][2] - 12), t, KORAK * ((st[j + 1]?.[1] ?? 15) - k) * .92)
  }
  let prvi = true
  const poravnaj = () => { n = Math.ceil(mjesto() / KORAK); iduci = a.currentTime + n * KORAK - mjesto() - (a.outputLatency || a.baseLatency || 0); prvi = true; if (iduci < a.currentTime + .02) { n++; iduci += KORAK } }
  const red = () => { while (iduci < a.currentTime + .25) { odsviraj(n % 1024, iduci, prvi); prvi = false; n++; iduci += KORAK } }
  return {
    mjesto, get svira() { return svira }, slozi, odsviraj, get izlaz() { return m }, // zadnja tri i za probu zvuka
    // koliko je sekundi pjesma stvarno svirala na stranici
    slusano: () => cuo + (svira ? sad() - prekid : 0),
    skoci(t) { baza = t; od = sad(); if (svira) poravnaj() },
    async pali() { if (svira) return; if (!a) slozi(new (window.AudioContext || window.webkitAudioContext)()); clearTimeout(tajmer); await a.resume(); const t = mjesto(); svira = true; baza = t; od = prekid = sad(); poravnaj(); m.gain.setTargetAtTime(.8, a.currentTime, .15); clearInterval(tajmer); tajmer = setInterval(red, 60); red() },
    gasi() { if (!svira) return; const t = mjesto(); cuo += sad() - prekid; svira = false; baza = t; od = sad(); m.gain.setTargetAtTime(0, a.currentTime, .1); clearInterval(tajmer); tajmer = setTimeout(() => a.suspend(), 500) },
    razina() { an.getByteTimeDomainData(u8); let s = 0; for (const v of u8) s += (v - 128) ** 2; return Math.sqrt(s / u8.length) / 128 }
  }
}
