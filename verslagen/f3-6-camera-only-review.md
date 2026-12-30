# Review taak F3-6: Camera-only en QR-vernieuwing

Beoordelaar: agy
Branch: `codex/f3-camera-only`
Commit: `a93c0a5` (ten opzichte van `main` / `1a3af40`)

## Oordeel

**GOEDGEKEURD**

De wijzigingen voldoen volledig aan `opdrachten/f3-6-camera-only.md`. Alle zes testscripts in `testen/*.cjs` zijn onafhankelijk uitgevoerd en geslaagd, zonder consolefouten op 390×844 en 1280×900. Opslagsleutel en -formaat zijn ongewijzigd en compatibiliteit met gegevens uit versie 12 is aangetoond.

## Beoordeling per onderdeel

### 1. Afbeeldingskiezer verwijderd en camera-uitleg bijgewerkt

**Voldoet.**

- In `index.html` (`S.scan`) zijn `<label for="image">` en `<input id="image" type="file" accept="image/*">` volledig verwijderd, samen met `chooseImage`, `photoPicker` en de bijbehorende `click`/`cancel`/`change`-handlers. Ook `visibilitychange` en `pagehide` bevatten geen `photoPicker`-uitzondering meer.
- `cameraHelp` in `L` is exact aangepast naar:
  - NL: `"Camera niet beschikbaar. Geef toestemming in je browserinstellingen."`
  - EN: `"Camera unavailable. Allow access in your browser settings."`
- Bij een ontbrekende of geweigerde camera toont `startCamera` deze tekst in `#scan-status`.

### 2. QR-code automatisch verversen en `pendingList`

**Voldoet.**

- `pending` is vervangen door `pendingList = []` met objecten `{gid, n, exp}`. `QR_TTL` blijft `120000` ms (2 minuten).
- `syncInviteRefresh()` (aangeroepen vanuit `draw()`) start precies één `setInterval(() => A.invite(), 90000)` zolang `st.s === 'invite' && !document.hidden` en stopt dit interval bij iedere schermwissel of zodra `document.hidden` waar is.
- `A.invite()` ruimt eerst verlopen items op (`pendingList.filter(pending => pending.exp > Date.now())`) en voegt de nieuwe `{gid, n, exp}` toe. `S.invite` toont de verlooptijd van de nieuwste code (`pendingList.at(-1)?.exp`).
- De terugcode-verificatie in `processCode` controleert eerst aanwezigheid van een `pending` met matchende `gid`, ontsleutelt de payload, zoekt daarna de exacte combinatie `pending.gid === p.gid && pending.n === r.n` en wijst de code af met `expired` zodra `pending.exp <= Date.now()`.
- `clearQR()` stopt `inviteTimer` en maakt `pendingList` leeg (ook na geslaagde terugscan, bij verlaten van de uitnodigingsflow via `ga()` en in `hideSensitive()` bij `visibilitychange`/`pagehide`).
- Onafhankelijk geverifieerd via `testen/f3-3b-afspraak.cjs` (acceptatie van oude terugcode na 90s-verversing én afwijzing op `120001` ms zonder opslagwijziging) en `testen/f3-6-camera-only.cjs` (één actief interval, stoppen bij wissel naar Scan en bij `visibilitychange`).

### 3. "Nodig uit" boven de afspraak

**Voldoet.**

- In `S.group` staat `${button('invite','invite','', 'pri')}` nu direct onder `<div class="members">...</div>` en boven `${photostrip()}<h2>${t('appointment')}</h2>`, en niet meer onderaan het scherm.
- Visueel gecontroleerd in de gegenereerde schermafbeeldingen (`/tmp/f36-v12-nl-390-group.png` tegenover `/tmp/f36-v13-nl-390-group.png`).

### 4. Vingerafdruk uit beeld

**Voldoet.**

- `<h2>${t('fingerprint')}</h2><code>${esc(st.vp)}</code>` is verwijderd uit `S.settings`.
- `st.vp` blijft intern ongewijzigd bestaan in `leeg()`, `maakKey()` en `leesToestand()`.

### 5. Twee codeschermen met eigen kleur en kop

**Voldoet.**

- **Invite-scherm (`S.invite`):** blijft blauw (`--blue`, `#3B4DFF`, `rgb(59, 77, 255)`) met witte tekst (`--paper`).
  - `step1`: `"Stap 1 van 2: laat de ander scannen"` (NL) / `"Step 1 of 2: let them scan you"` (EN).
  - Knop onderaan gebruikt `scanThem`: `"Scan nu de ander"` (NL) / `"Now scan them"` (EN).
- **Return-scherm (`S.return`):** verplaatst naar de druif-regel (`--grape`, `#7A2BFF`, `rgb(122, 43, 255)`) met witte tekst (`--paper`); ook `meta[name=theme-color]` in `draw()` volgt `#7A2BFF`.
  - `step2`: `"Stap 2 van 2: laat {naam} jou terugscannen"` (NL) / `"Step 2 of 2: let {naam} scan you back"` (EN), veilig ge-escaped met `esc(t('step2').replace('{naam}', () => returnName))`.
- Alle overige schermen, mascotteposes, confetti, fotostrip, lettertypen en CSS-regels zijn identiek aan versie 12 (`1a3af40`).

### 6. Nieuwe iconen: spin met feesthoed

**Voldoet.**

- `icons/icon-192.png` (192×192 px) en `icons/icon-512.png` (512×512 px) zijn toegevoegd; `icons/tafel-192.png` en `icons/tafel-512.png` zijn verwijderd.
- Visuele en binaire controle bevestigt de exacte roze achtergrond (`#FF4F9A`), de zwaaiende spin uit `mascot('wave')`, de donkere rand rond het roze hoedbolletje en ruime marge rondom.
- Referenties zijn bijgewerkt in `index.html`, `manifest.json` en `sw.js`. Geen oude `tafel-192`/`tafel-512`-verwijzingen meer aanwezig in app of tests.

### 7. Opslagnaam en -formaat ongewijzigd

**Voldoet.**

- `KEY = 'tafel-opslag-2'`, `leeg()`, `store`, `kringPak`, `kringLees`, `leesToestand`, `backup` en `restore` zijn volledig ongewijzigd.
- `testen/f3-6-camera-only.cjs` laadt de daadwerkelijke `index.html` uit versie 12 (`1a3af40`), maakt een groep aan, herlaadt de nieuwe `index.html`, controleert dat de opgeslagen waarde in `tafel-opslag-2` ongewijzigd blijft en opent de groep na ontgrendelen.

### 8. Tests, versie en documentatie

**Voldoet.**

- `VERSION` in `sw.js` is verhoogd naar `'13'`.
- `S.settings` toont `${t('version')} 0.1.1` in plaats van `0.1`.
- `testen/TWEE-TELEFOONS.md` is bijgewerkt: in stap 3 is het wachten op automatische verversing na anderhalve minuut toegevoegd, in stap 5 is de afbeeldingskiezer verwijderd, en stap 6 sluit aan op **Stap 2 van 2** en **Scan nu de ander**.
- `verslagen/f3-6-camera-only.md`, `HANDOFF.md`, `plan/fase-3.md` en `README.md` zijn bijgewerkt.

### Controle op "Wat niet mag"

- Geen wijziging aan opslagnaam of -formaat.
- Geen nieuwe externe afhankelijkheden.
- Geen netwerkverzoeken na installatie (`sw.js` behoudt cache-only strategie).
- Geen tijdslimieten van 10 minuten (`QR_TTL = 120000`, verversing `90000`, `LOCK_AFTER = 300000`).

## Kleine opmerkingen (geen blokkade)

1. **Terugkeren van `scan` naar `invite` bij bijna of al verlopen QR:** Wanneer iemand vanaf `invite` naar `scan` gaat en pas na ruim een minuut (of na meer dan 2 minuten) via **Terug** terugkeert naar `invite`, blijft de oude `qrURL` zichtbaar en start `syncInviteRefresh()` een nieuw 90-seconden-interval. De getoonde code kan dan tijdelijk al verlopen zijn tot de volgende verversing. Dit volgt de opdracht letterlijk, maar kan in een latere taak worden aangescherpt door bij terugkeer naar `invite` direct te verversen als de nieuwste `pending` binnen 30 seconden verloopt of al verlopen is.
2. **Kleine restjes in teksten:** In `L` staan de niet meer gebruikte sleutels `showTo` en `fingerprint` nog, en in `README.md` regel 3 staat nog `Systemplot 0.1` in plaats van `0.1.1`.

## Onafhankelijk uitgevoerde verificatie

- `git diff --check main..HEAD` — geen witruimtefouten.
- Binaire en visuele inspectie van `icons/icon-192.png` (192×192, `#FF4F9A`) en `icons/icon-512.png` (512×512, `#FF4F9A`).
- Visuele inspectie van de nieuw gegenereerde schermafbeeldingen voor Groep (v12 vs v13), Invite (blauw, stap 1), Return (druif, stap 2, 390×844 NL en 1280×900 EN) en Instellingen (geen vingerafdruk, versie 0.1.1).
- Alle zes testscripts uitgevoerd tegen een lokale server op poort 8137:
  - `node testen/f3-1-eenvoud.cjs` — PASS (NL/EN, 390 & 1280)
  - `node testen/f3-3-telefoon.cjs` — PASS (20 combinaties + SW-update 12 → 13 + offline)
  - `node testen/f3-3b-afspraak.cjs` — PASS (NL/EN, 390 & 1280; camerastream, 90s-verversing, vervaltijd, lock, geen consolefouten)
  - `node testen/f3-4-feest.cjs` — PASS (NL/EN, 390 & 360)
  - `node testen/f3-5-qr-compact.cjs` — PASS (`i`: 301 tekens, `r`: 170 tekens)
  - `node testen/f3-6-camera-only.cjs` — PASS (CSS/template-vergelijking met `1a3af40`, v12-opslag, camera-uitleg, knopvolgorde, stap 1/2, intervalbeheer, instellingen, PNG-afmetingen)

GOEDGEKEURD
