# Upute za rad na cekistudio.com

Ceki Studio je stranica koja predstavlja aplikaciju Nightwave (kod: `enerxor/nightwave`). Bez frameworka, builda i ovisnosti.
Vlasniku odgovaraj na hrvatskom, kratko i jednostavno. Komentari u kodu su na hrvatskom.

Repozitorij je javan, a GitHub Pages poslužuje svaku datoteku iz njega, i ovu. Nikad ne spremaj ključeve, lozinke ni privatne adrese. Javna adresa je samo hello@cekistudio.com.

## Objava

- Push na `main` odmah objavljuje uživo (GitHub Pages iz korijena grane, minuta do dvije). Pushaj samo kad vlasnik to kaže.
- Prije rada povuci zadnje stanje (`git pull`), jer se na stranici može raditi i s drugog mjesta.
- Ne diraj `CNAME` ni `.nojekyll`. Bez `CNAME` domena prestane raditi.
- Ne seli hosting na Netlify: vlasnik ne želi oznaku „Powered by Netlify“ ni na jednoj javnoj stranici.
- Kad promijeniš `scena.js` ili slike u `p/`, povećaj `?v=21` na svim mjestima u `index.html` i `scena.js`, inače posjetitelji vide staro. Kad promijeniš `og.jpg`, povećaj i njegov `?v=`.

## Kako je složeno

| Što | Čemu služi |
|---|---|
| `index.html` | cijela stranica: sadržaj, CSS i glavna skripta |
| `scena.js` | WebGL2 platno (`scena`: prašina i slušalice) i glazba za gumb Sound (`zvuk`) |
| `p/` | unaprijed izrađene slike slušalica i kutijice; `app0`-`5` i `pc0`-`5` su snimke Nightwavea za mobitel i računalo, po jedna za svaku temu (pjesma je izmišljena) |
| `pagella-*.woff2`, `inter.woff2` | fontovi |
| `izvor/` | Blender skripte kojima su nastale slike; stranica ih ne učitava |
| `novo/index.html` | samo preusmjerava staru probnu adresu na početnu |

Ne koriste se više: `img/`, `playfair*.woff2`, `syne-lyrics.woff2` i sve u `novo/` osim `index.html`. Obriši ih samo ako vlasnik to potvrdi.

Slojevi od dna prema gore: `.nebo` (pozadina), `.naziv` (veliki naslov), `canvas.scena`, `main` (tekst), zaglavlje. Slušalice zato prelaze preko naslova, a tekst preko slušalica.

Dijelovi su `.dio` s oznakama `top`, `lyrics`, `stats`, `themes`, `start`, `questions`, `contact`, brojčano 00 do 06. Stilovi pojedinog dijela idu na `.s-ime`. Dodaš li ili makneš dio, promijeni i kadrove u `scena.js`, oba popisa u navigaciji (`.popis` na računalu, `.tabs` na mobitelu), `00 / 06` i brojeve 6 u `gdje()`.

### Scena

- `RACUNALO` i `MOBITEL` na vrhu `scena.js` drže položaj, veličinu, sličicu i nagib za svaki dio: `l` i `d` su slušalice, `k` je kutijica. Mobitel se bira kad je ekran uspravan.
- `p/v*` su slike za računalo, `p/m*` za mobitel, `p/h*` oštre za mirovanje. Slušalica ima sličice 00 do 36, kutijica c00 (otvorena) do c15 (zatvorena).
- Svaka slika ima tri siva polja jedno do drugog: osnovu, prozirnost i rubno svjetlo koje shader boji temom. To nisu obične fotografije, pa ih ne zamjenjuj običnim slikama.
- Nove slike: Python 3.13 s paketima `bpy`, `scikit-image`, `scipy` i `pillow`. Iz `izvor/`, uz već napravljene mape `h3` i `f3`: `python slusalice.py out=h3 res=1300 spp=56 h=.085 kadrovi=kadrovi.py`, zatim `python slike.py ../p`. Traje oko 15 minuta na 4 jezgre.

### Zadržavanje na dijelu

- Svaki `.dio` je viši od svog sadržaja, a sadržaj je `position: sticky`, pa kratko stoji (`--stoj`: 42, na dodir 55, početak 26).
- `dovrsi()` polako dovrši put samo ako je prijeđeno barem 65 % i ako se 0,4 s ne skrola. Svaki dodir ili kotačić to prekida. Vlasniku je jače od toga bilo preagresivno.
- Ne koristi CSS `scroll-snap`: isproban je, kratak potez prstom vraća korisnika na početak.

### Brzina

Stranica je prije zapinjala, pa čuvaj ovo:
- u petlji koja se vrti svaki kadar ne čitaj raspored i ne mijenjaj CSS varijable na `:root`; mjere se čitaju samo u `mjeri()`
- animiraj samo `transform` i `opacity`
- slike idu na grafičku karticu najviše jedna po kadru

## Povratak na staru verziju

Stanje prije velikog redizajna od 29. 12. 2026. je na grani `stara-verzija-2026-12-29`. Ne briši je. Za povratak vrati njezine datoteke novim commitom na `main` (`git checkout origin/stara-verzija-2026-12-29 -- .`), bez force pusha.

## Dizajn

- Na početku je pravi izgled aplikacije: na mobitelu telefon (`.fon`), na računalu prozor (`.prozor`) i telefon, a slušalice lebde ispred njih.
- Ne ponavljaj gumbe: vlasniku je smetalo. „Open Nightwave“ je samo na početku i kao klizač u dijelu Start; zvuk i kontakt su na mobitelu samo pod plusom, na računalu samo u zaglavlju.
- Gumbi i izbornici (klizač, držanje, srce, plus, donja traka, prekidač, rast preko ekrana) su na kraju glavne skripte, a stilovi pod „gumbi i izbornici iz videa“.

- Tekst na stranici je na engleskom, u prvom licu jednine („I built“, nikad „we“), kratak i jednostavan.
- Naslovi: `"Palatino Linotype", Pagella`, isti izgled kao naslov pjesme u Nightwaveu, s dijelom u kurzivu. Ostalo: Inter.
- Boje su četiri po temi: main, accent, light, dark, uz bg, text, muted i panel. Šest tema je na vrhu CSS-a pod `data-t="0"` do `"5"`, uzete iz `PALS` u Nightwaveovu `app.js`. Izbor teme boji cijelu stranicu, pa u CSS-u uvijek koristi varijable, a ne stalne boje.
- Accent ide na glavni gumb i sitne oznake (brojevi, nadnaslov), ne na velike površine. Tekst na njemu je taman.
- Jedan glavni gumb po ekranu. Tekst 16 px, sitno 12 px, dodirne površine barem 44 px, kontrast teksta barem 4.5.
- Animacije su uvijek uključene, i kad sustav traži manje pokreta. To je izričita želja vlasnika. Ne dodaji gumb za gašenje animacija.
- Slušalice su crne, mat, kao prava fotografija proizvoda, bez znaka ili imena ijednog proizvođača.

Vlasnik je odbio, pa ne predlaži ponovno: planine u pozadini, veliki val ili logo kao glavnu sliku, svjetlosni val i munje, stupiće i logo od čestica, sjajne ili očito računalne slušalice, teške efekte pri skrolanju, običan i prazan izgled bez slike. Pozadina s prijelazom i prašinom mu odgovara.

## Provjera prije objave

Pokreni `python -m http.server 8000` i otvori `http://localhost:8000` (dvoklik na datoteku ne radi zbog modula). Provjeri:
- širine 320, 360, 390, 1280 i 1920 te položen mobitel 844x390, bez vodoravnog skrolanja i bez grešaka u konzoli
- barem dvije teme, i da izbor ostane nakon osvježavanja
- skrolanje gore i dolje, izbornik, otvaranje svih pitanja, gumbe Copy i Sound
