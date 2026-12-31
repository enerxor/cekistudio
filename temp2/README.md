Verzija iz `temp/` s animacijama iz Reneova videa ("10 high craft transitions"), za https://cekistudio.com/temp2/. Skripte za slike su u `temp/izvor/`. Animacije: na kraju `stil.css`, a u `app.js` funkcije `kotac`, `valjak`, `valovi` i `leti`. Sjaj uz rub ekrana Rene ne želi. Korijen repozitorija (živa stranica) ne ovisi o ovoj mapi.

- `index.html`, `stil.css`, `app.js`: stranica. `scena.js`: prašina, slušalice i globus (WebGL2). `pjesma.js`: pjesma "City Lights", isti sat vodi stihove i zvuk.
- `g/`: slike za globus i ekrani Mytripsa. Nastaju skriptama u `izvor/`.
- Slike slušalica, fontovi i ikona čitaju se iz korijena (`/p/`, `/pagella-*.woff2`, `/inter.woff2`, `/icon.png`).
- Prelazak na glavnu adresu, tek kad Rene potvrdi: datoteke premjesti u korijen, makni `noindex` iz `index.html` i u `AGENTS.md` upiši nove dijelove.
- Podaci za globus: Natural Earth (javno dobro).
- Dio 06, treći korak "Connect a trip" (g/m4, g/d4) pokazuje putovanja koja su zasad samo na mytrips.cekistudio.com/temp/. Ako ova stranica ide uživo prije njih, vrati korak "Read about it" ("A short description and links to reviews.") i slike g/m3 i g/d3.
- `g/globus.webp` je slika globusa za uređaje bez WebGL-a.
- Iz videa nisu preuzeti "genie effect" i "icon to search bar": stranica nema prozor koji se zatvara ni tražilicu.
