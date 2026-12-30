# Review taak F3-7B: Geheim briefje

Beoordelaar: agy
Branch: `codex/f3-verwijderen`
Commit: `f47b83a` (ten opzichte van `09f8391`, taak F3-7A klaar)

## Oordeel

**GOEDGEKEURD**

De diff voldoet aan `opdrachten/f3-7b-briefje.md`. Alle acht testscripts in `testen/*.cjs` zijn onafhankelijk uitgevoerd en geslaagd, zonder consolefouten of netwerkverzoeken op 390×844 en 1280×900. Aanvullende randgevalchecks op versleuteling, domeinscheiding, invoervalidatie, klembordfouten, opslagfouten en achtergrondwissen zijn eveneens geslaagd. Een briefje bevat uitsluitend de afspraak en geeft nooit groepstoegang.

## Beoordeling per onderdeel

### 1. Sleutel voor briefjes (`noteKey` / HKDF)

**Voldoet.**

- `purposeKey(sleutel, purpose)` in `index.html` deelt de sleutelafleiding tussen `returnKey` (`"systemplot-return-v1"`) en `noteKey` (`"systemplot-note-v1"`), met behoud van exact dezelfde HKDF-parameters: SHA-256, 32 nulbytes salt, UTF-8 info en een niet-exporteerbare AES-256-GCM-sleutel.
- De PBKDF2-fallback (SHA-256, 600.000 iteraties, `purpose` als salt) is identiek aan `returnKey` en werkt voor browsers zonder HKDF (zowel in `testen/f3-7b-briefje.cjs` als onafhankelijk geverifieerd).
- Domeinscheiding tussen `returnKey` en `noteKey` is onafhankelijk getoetst: een pakket versleuteld met `returnKey` wordt door `readNote()` geweigerd met `noteWrong`.

### 2. Briefje maken (`makeNote`, `S.group`, `S.note`)

**Voldoet.**

- `makeNote(gid)` leest uitsluitend `kringGegevens.get(gid).afspraak` en serialiseert alleen `{ v: a.versie, p: a.plek, d: a.datum, t: a.tijd, f: a.terugval }` naar UTF-8 JSON. Er staan geen groepsnaam, codenaam, groepskenmerk, link of herkenbaar voorvoegsel in het briefje.
- De lengteprefix (2 bytes, big-endian via `DataView.setUint16(0, json.length)`) en willekeurige opvulling via `crypto.getRandomValues()` vullen de plaintext aan tot een veelvoud van 256 bytes (`Math.ceil((json.length + 2) / 256) * 256`). Bij een lange UTF-8-plek (>256 bytes JSON) schaalt dit correct door naar 512 bytes, en twee aanroepen voor dezelfde afspraak leveren verschillende IV's en verschillende willekeurige padding op.
- Versleuteling gebruikt Web Crypto AES-256-GCM met een nieuwe 12-byte IV en `noteKey`. De uitvoer is één regel base64url zonder `+`, `/` of `=`.
- **Opmerking over lengte-eis:** Sectie 2 en sectie 3 van de opdracht schrijven expliciet voor dat de plaintext wordt aangevuld tot een veelvoud van 256 bytes en daarna met AES-256-GCM (12 bytes IV + 16 bytes tag) wordt versleuteld tot `iv + ciphertext`, terwijl "Klaar als" punt 3 spreekt over een veelvoud van 256 bytes *na* versleuteling. Beide kunnen wiskundig niet tegelijk waar zijn (`28 mod 256 ≠ 0`). De implementatie volgt terecht de expliciete schrijfstappen en leesstappen (`(pakket.length - 28) % 256 === 0`), bereikt daarmee het doel van lengteverberging in 256-byte-blokken en legt deze afweging helder uit in `verslagen/f3-7b-briefje.md`.
- In `S.group` staat direct onder het afspraakformulier de knop **Maak geheim briefje** / **Make a secret note** (`data-a="makeNote"`).
- `S.note` toont de terugknop naar `group`, het `<textarea id="noteText" readonly>` (dat via de `focusin`-listener bij focus volledig wordt geselecteerd), de knop **Kopieer** / **Copy** (kopieert naar klembord en toont toast `Gekopieerd` / `Copied`) en daaronder de exacte NL/EN-uitleg over metadata (`noteExplain`).
- `hideSensitive()` wist `noteText` en verlaat `S.note` naar `group` bij achtergrond/`pagehide`.
- Alle gevraagde vertalingen (`makeNote`, `copyNote`, `noteExplain`, `copied`) staan exact volgens opdracht in `L.nl` en `L.en`.

### 3. Briefje plakken (`readNote`, `S.home`, `A.pasteNote`)

**Voldoet.**

- `readNote(text)` valideert strikt het base64url-alfabet (`/^[A-Za-z0-9_-]+$/`), begrenst de invoerlengte (`<= 88000`), decodeert veilig naar bytes en controleert de pakketlengte (`>= 284` en `(length - 28) % 256 === 0`).
- Voor elke groep in `st.kies` wordt `noteKey` afgeleid en AES-256-GCM-ontsleuteling geprobeerd met de eerste 12 bytes als IV. Na ontsleuteling worden de big-endian lengteprefix (`<= plain.length - 2`), UTF-8 (`fatal: true`), JSON en alle vijf velden strikt gevalideerd (`v` niet-negatief veilig geheel getal, `p` string ≤200, `d` volgens `/^(|\d{4}-\d{2}-\d{2})$/`, `t` volgens `/^(|([01]\d|2[0-3]):[0-5]\d)$/`, `f` boolean). Als geen enkele groep past of validatie faalt, gooit `readNote` `Error('noteWrong')`.
- In `S.home` is de knop **Plak geheim briefje** / **Paste a secret note** (`data-a="pasteNote"`) toegevoegd.
- `A.pasteNote()` leest het klembord met `navigator.clipboard.readText()`, trimt witruimte en roept `readNote()` aan:
  - Bij `noteWrong`: toont exacte NL/EN-toast (`"Dit briefje is niet voor jouw groepen."` / `"This note is not for your groups."`). Bij andere klembordfouten (zoals geweigerde toestemming) toont de app netjes `t('error')` zonder crash.
  - Bij hogere lokale versie (`a.versie > b.versie`): toont exacte NL/EN-toast (`"Je hebt al een nieuwere afspraak."` / `"You already have a newer plan."`) zonder gegevens te wijzigen.
  - Bij gelijke versie en afwijkende inhoud: toont `confirm()` met eigen en binnenkomende afspraak; bij annuleren blijft de eigen afspraak ongewijzigd, bij akkoord wordt de binnenkomende afspraak met `versie = a.versie + 1` overgenomen.
  - Bij hogere binnenkomende versie (of geaccepteerd conflict): herversleutelt de kring met behoud van `naam`, `sym` en `seq`, slaat eerst op met `await store.set(next)` voordat `st` en `kringGegevens` worden bijgewerkt, navigeert naar de juiste groep en toont een toast met de groepsnaam. Bij een opslagfout blijven geheugen en opslag ongewijzigd en wordt `busy` in `finally` teruggezet.
- Alle gevraagde vertalingen (`pasteNote`, `noteWrong`, `noteOlder`) staan exact volgens opdracht in `L.nl` en `L.en`.

### 4. Geen groepstoegang, geen eigen cryptografie en "Wat niet mag"

**Voldoet.**

- Een briefje bevat geen kringsleutel, groepskenmerk of lidgegevens. `readNote()` en `A.pasteNote()` werken uitsluitend een al bestaande groep in `st.kies` bij; na een sleutelvernieuwing kan verwijderd lid C het briefje van A niet lezen en blijft zijn staat volledig ongemoeid.
- Alleen Web Crypto API (`HKDF` / `PBKDF2`-fallback en `AES-GCM` 256-bit) en `crypto.getRandomValues` worden gebruikt; geen handtekening en geen eigen cryptografie.
- Geen netwerkverzoeken, geen nieuwe externe afhankelijkheden, geen wijziging aan opslagnaam (`tafel-opslag-2`) of opslagformaat (`versie: 5`).

### 5. Versie, tests en documentatie

**Voldoet.**

- `VERSION` in `sw.js` is verhoogd naar `'15'`. `testen/f3-3-telefoon.cjs` verifieert de service-worker-update van versie 14 naar 15 inclusief wachten op de updateknop, verwijderen van de oude cache en offline herladen.
- `testen/f3-6-camera-only.cjs` laat voor `S.home` uitsluitend de toegevoegde `pasteNote`-knop toe ten opzichte van de v12-baseline en houdt CSS en overige templates streng gelijk.
- `testen/f3-7b-briefje.cjs` test met drie geïsoleerde profielen (A, B, C) alle scenario's uit de opdrachttabel: sleutelvernieuwing + briefje A→B, weigering bij C (oude sleutel), beschadigde briefjes, oudere versie, gelijke versie met conflict (weigeren en accepteren), tweede groep bij B, XSS in pleknaam, heen-en-terug synchronisatie, HKDF-fallback, versie-13-migratie (payload zonder `seq`), 0 netwerkverzoeken en 0 consolefouten op 390×844 en 1280×900 in NL en EN.
- `testen/TWEE-TELEFOONS.md` bevat in stap 7 de volledige proef met briefjes in beide richtingen (inclusief metadata-opmerking) en blijft binnen tien stappen.
- `verslagen/f3-7b-briefje.md`, `HANDOFF.md` en `plan/fase-3.md` zijn bijgewerkt en geven een eerlijk beeld van wijzigingen en verificatie.

## Kleine opmerkingen (geen blokkade)

1. **`busy`-vergrendeling tijdens sleutelafleiding:** `A.pasteNote()` zet `busy = true` pas ná `readNote()` en `A.makeNote()` zet `busy` niet. Op browsers die terugvallen op PBKDF2 (600.000 iteraties per groep) kan snel dubbel tikken twee parallelle afleidingen starten. Opslag blijft wel veilig geserialiseerd via `opslagRij`.
2. **Wissen van `noteText` bij navigatie en `A.erase()`:** `hideSensitive()` wist `noteText` bij achtergrond/`pagehide`, maar terugnavigeren via `ga('group')` en `A.erase()` laten `noteText` nog in de closure staan tot een volgende `makeNote()` of `hideSensitive()`. Het scherm `S.note` is zonder nieuwe `makeNote()` niet bereikbaar, dus er is geen UI-lek, maar `noteText = ''` in `A.erase()` en bij verlaten van `S.note` is schoner.
3. **Conflictmelding noemt "gescande afspraak":** `A.pasteNote()` hergebruikt `t('conflict')` en `t('incoming')`, waarin nog "gescande afspraak" / "Scanned appointment" staat. Dit sluit aan bij de opdracht (die alleen `pasteNote`, `noteWrong` en `noteOlder` laat toevoegen en expliciet "(zoals bij QR-conflicten)" noemt), maar is in een volgende ronde eenvoudig neutraler te formuleren.
4. **Kleine cosmetische details:** Het `<textarea id="noteText">` gebruikt standaard browserranden en een resize-greep (doordat `<style>` ongewijzigd bleef voor de CSS-controle in `testen/f3-6-camera-only.cjs`). De commentaarregel op regel 1 van `testen/f3-7b-briefje.cjs` noemt nog `testen/f3-7a-verwijderen.cjs`.

## Onafhankelijk uitgevoerde verificatie

- `git diff --check 09f8391..HEAD` — geen witruimtefouten.
- Volledige code-inspectie van de diff tussen `09f8391` en `f47b83a`.
- Visuele inspectie van de schermopnames van `S.note` op mobiel en desktop (`/tmp/f37b-nl-390-note.png` en `/tmp/f37b-en-1280-note.png`): goed contrast, leesbaar tekstvak, duidelijke knop en zichtbare metadata-uitleg zonder horizontale overflow.
- Aanvullende randgevalchecks uitgevoerd via Puppeteer tegen `index.html`:
  - Gedecodeerde plaintext gecontroleerd op exacte velden (`v, p, d, t, f`), afwezigheid van groepsnaam/codenaam, big-endian lengteprefix, variërende willekeurige padding en schaling naar 512 bytes bij lange UTF-8-invoer.
  - Domeinscheiding gecontroleerd: een met `returnKey` versleuteld briefje wordt geweigerd met `noteWrong`.
  - Ongeldige velden binnen geldig AES-GCM-briefje (negatieve/komma `v`, `p` >200 tekens, ongeldige `d`/`t`, niet-boolean `f`, te grote lengteprefix, ongeldige JSON) worden alle geweigerd met `noteWrong`.
  - Witruimte rond geplakte tekst wordt getrimd; geweigerde klembordtoegang en opslagfout (`quota`) laten geheugen en `busy` intact; `hideSensitive()` wist `noteText` en verlaat `S.note`.
- Alle acht testscripts onafhankelijk uitgevoerd tegen een lokale server (`http://localhost:8157`):
  - `node testen/f3-1-eenvoud.cjs` — PASS (NL/EN, 390 & 1280)
  - `node testen/f3-3-telefoon.cjs` — PASS (20 combinaties + SW-update 14 → 15 + offline)
  - `node testen/f3-3b-afspraak.cjs` — PASS (NL/EN, 390 & 1280; QR-lengte 370, camerastream, verversing, offline)
  - `node testen/f3-4-feest.cjs` — PASS (NL/EN, 390 & 360)
  - `node testen/f3-5-qr-compact.cjs` — PASS (`i`: 301 tekens, `r`: 170 tekens)
  - `node testen/f3-6-camera-only.cjs` — PASS (CSS/templates met `pasteNote`-uitzondering op `home`, v12-opslag, `restoreWarning`, intervalbeheer, PNG-afmetingen)
  - `node testen/f3-7a-verwijderen.cjs` — PASS (NL/EN, 390 & 1280)
  - `node testen/f3-7b-briefje.cjs` — PASS (NL/EN, 390 & 1280; 3 profielen, QR, sleutelvernieuwing, briefjes, kopiëren, selectie, XSS, beschadiging, oudere versie, conflict, meerdere groepen, retour, HKDF-fallback, v13-migratie, 0 verzoeken, 0 consolefouten)

GOEDGEKEURD
