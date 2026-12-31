// "City Lights": izmišljena pjesma za primjer. Bez zvuka: ovdje su samo stihovi i sat po kojem se riječi pale. Vlasnik ne želi zvuk na stranici.
export const KORAK = 60 / 88 / 4, TAKT = KORAK * 16
// svaki stih traje jedan takt: riječ i korak na kojem počinje (0 do 15)
export const STIHOVI = [
  [['City', 0], ['lights', 4], ['behind', 8]],
  [['Follow', 0], ['the', 5], ['sound', 8]],
  [['Every', 0], ['wave', 4], ['comes', 8]],
  [['back', 0], ['around', 4], ['again', 10]],
  [['Hold', 0], ['on', 3], ['to', 6], ['the', 8], ['night', 10]],
  [['Keep', 0], ['the', 3], ['volume', 5], ['low', 10]],
  [['Let', 0], ['the', 3], ['chorus', 5], ['stay', 10]],
  [['We', 0], ['were', 3], ['never', 6], ['lost', 10]]
]
export const TRAJANJE = TAKT * 64
export function pjesma(pomak = TAKT * 26) {
  const sad = () => performance.now() / 1000
  return { mjesto: () => (pomak + sad()) % TRAJANJE, skoci(t) { pomak = t - sad() + TRAJANJE * 1e4 } }
}
