# F3-7B: Geheim briefje

Gebouwd op `codex/f3-verwijderen`. Niet gepusht.

## Wijzigingen en verificatie

- `index.html`: `noteKey` gebruikt HKDF-SHA-256 met 32 nulbytes salt en info `systemplot-note-v1`. De bestaande sleutelafleiding voor terugcodes is gedeeld via `purposeKey`; beide doelen behouden dezelfde PBKDF2-fallback. De nieuwe test doorloopt ook expliciet een browser zonder HKDF.
- `makeNote(gid)` maakt uitsluitend `{v,p,d,t,f}` van de bewaarde afspraak. Een big-endian lengteprefix en willekeurige padding maken de plaintext een veelvoud van 256 bytes. Versleuteling gebruikt Web Crypto AES-256-GCM met een nieuwe 12-byte IV. De uitvoer is één regel base64url zonder paddingtekens. Geen groepsnaam, sleutel, groepskenmerk of lidgegevens in de inhoud.
- De opdracht bevat een tegenstrijdige lengte-eis. De expliciete schrijfstappen en leesstappen zijn gevolgd: plaintext is een veelvoud van 256; de gedecodeerde uitvoer is 28 bytes langer (12 bytes IV en 16 bytes GCM-tag). De browsertest controleert `(pakketlengte - 28) % 256 === 0`.
- `readNote(text)` controleert alfabet, pakketlengte, lengteprefix en alle afspraakvelden en probeert de bestaande groepssleutels. Alleen bestaande groepen kunnen worden bijgewerkt; er wordt geen lidmaatschap aangemaakt. Getest na echte sleutelvernieuwing: A en B kunnen uitwisselen, C met oude sleutel niet. Beschadigde en ongeldige briefjes worden geweigerd.
- Groepsscherm: **Maak geheim briefje** opent een scherm met readonly tekstvak, selectie bij focus, kopieerknop, toast en uitleg over metadata bij de andere app. Tijdelijke briefjestekst wordt gewist bij achtergrond/pagehide. Thuis: **Plak geheim briefje** leest het klembord en navigeert na overname naar de juiste groep. Beide talen getest op 390×844 en 1280×900, inclusief tekstselectie, kopiëren en horizontale overflow.
- Overname behoudt de bestaande regels: oudere versie weigeren, gelijke afwijkende versie laten kiezen en bij overname verhogen, hogere versie opslaan. Opslag gebeurt vóór vervanging van de toestand in geheugen. Getest met weigeren en accepteren van een conflict, twee groepen bij B en heen/terug synchronisatie. Plek met HTML blijft veilig via `esc()` weergegeven.
- `sw.js`: cacheversie 15. `testen/f3-3-telefoon.cjs` toetst nu update 14 naar 15; `testen/f3-6-camera-only.cjs` staat uitsluitend de toegevoegde briefjesknop toe in de bestaande Thuis-templatevergelijking.
- `testen/TWEE-TELEFOONS.md`: stap voor kopiëren, via andere app versturen en plakken in beide richtingen. `testen/f3-7b-briefje.cjs`: drie geïsoleerde Chromium-profielen, echte QR-overdracht en bovengenoemde briefjescontroles; de eerdere verwijdertests blijven ook behouden. Geen appverzoeken tijdens de handelingen en geen consolefouten. Schermafbeeldingen: `/tmp/f37b-*-note.png`.

## Lokaal verifiëren

Start `python3 -m http.server 8000`. Gebruik een bestaande Puppeteer-installatie buiten de app:

```sh
export SYSTEMPLOT_URL=http://localhost:8000
export SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer
node testen/f3-7b-briefje.cjs
```

Voer voor regressie alle `testen/*.cjs` met dezelfde variabelen uit. De telefoontest start zijn eigen tijdelijke server. De nieuwe test neemt de bestaande migratiecontrole voor een payload zonder `seq` over; opslagformaat en opslagsleutel blijven behouden. Fysieke telefoons en Safari zijn niet getest; volg daarvoor `testen/TWEE-TELEFOONS.md`.

## Resultaat

Geslaagd: alle acht scripts onder `testen/*.cjs` (eenvoud, telefoon/update, afspraak, feest, compacte QR, camera-only, verwijderen en briefjes). Briefjes werken in NL/EN op 390×844 en 1280×900 zonder consolefouten of verzoeken tijdens de overdracht. Het mobiele briefjesscherm is ook visueel bekeken. De updatecontrole bevestigt wachten op toestemming, activeren via de knop, verwijderen van de oude cache en offline herladen. De afspraaktest gebruikt expliciet `SYSTEMPLOT_URL`, omdat zijn standaardpoort 8012 afwijkt van de lokale testserver.
