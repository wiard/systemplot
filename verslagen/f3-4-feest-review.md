# Beoordeling fase 3, taak 4: Feest

- Branch: `codex/f3-feest`
- Commits: `616f66f` ("Geef Systemplot een feestelijk stickerboek met spin en fotostrip") en `cf89e3a` ("Controleer feestvormgeving en documenteer mobiele regressies")
- Diff tegen: `main` (`57795f6`)
- Getoetst tegen: de tien aandachtspunten uit de beoordelingsopdracht, `CODEX-PROMPT.md` (hoofdstuk 6), `plan/fase-3.md` en `BESLUITEN.md` *(opmerking: `opdrachten/f3-4-feest.md` ontbreekt in de repository, zoals ook eerlijk vermeld in `verslagen/f3-4-feest.md`)*
- Gewijzigde bestanden (12): `index.html`, `sw.js`, `fonts/BagelFatOne-Regular.ttf`, `fonts/Pretendard-Regular.woff2`, `fonts/OFL-BagelFatOne.txt`, `fonts/OFL-Pretendard.txt`, `testen/f3-1-eenvoud.cjs`, `testen/f3-3b-afspraak.cjs`, `testen/f3-4-feest.cjs`, `HANDOFF.md`, `plan/fase-3.md`, `verslagen/f3-4-feest.md`

## Eindoordeel

**Goedgekeurd, met twee kleine verbeterpunten aanbevolen vóór samenvoegen.** Er zijn **geen bevindingen over beveiliging, privacy/metadata of gegevensverlies**, alle bestaande kernflows (onboarding, versleutelde opslag, offline QR-overdracht heen/terug, afspraaksynchronisatie, reservekopie/herstel en auto-lock) werken zonder regressies, en het feestelijke stickerboek met eigen spin, lokale OFL-lettertypen, schermkleuren en tijdelijke fotostrip is overtuigend uitgevoerd.

Wel zijn er twee concrete niet-beveiligingsbevindingen die eenvoudig (in enkele regels) op te lossen zijn:

1. **Focusring op hoofdknoppen (`.pri`) is op limoen en roze slecht zichtbaar:** `:focus-visible` gebruikt `currentColor` (`#FFFBF2`) met `5px` offset buiten de donkere knop, wat slechts `1,13:1` contrast geeft op limoen (`home`, `make`, `group`) en `2,97:1` op roze (`start`, `you`, `lock`) — onder WCAG 2.1 SC 1.4.11 (`3:1`).
2. **Fotostrip verdwijnt bij kort achtergrondgebruik niet direct uit de DOM op het groepsscherm:** `hideSensitive()` wist wel `moment = null`, maar laat de reeds gerenderde `<section class="photostrip">` in de DOM staan zolang `st.s === 'group'`, totdat opnieuw getekend wordt (afwijking van wat `verslagen/f3-4-feest.md` beschrijft).

---

## Controle op de tien aandachtspunten

### 1. Mascotte: eigen SVG-spin met vier standen (zwaait, zoekt, juicht, slaapt), schattig niet eng

**Ja.**

- Zelfgetekende inline SVG (`mascot(pose)`, `index.html:296-299`) van `100 × 100` CSS-pixels met `aria-hidden="true"`.
- Rond druifpaars lijf (`#7A2BFF`), acht afgeronde pootjes (`stroke="#17112B"`), limoengroen feesthoedje met roze band en pompon, grote vriendelijke ogen (of slapende boogjes), glimlach en roze wangen. Visueel gecontroleerd op alle schermafbeeldingen (`start`, `scan`, `return`, `party`, `lock`): schattig, vrolijk en niet eng.
- Alle vier standen zijn aanwezig én in gebruik:
  - `wave` (zwaait): linkerpoot omhoog op `start` (Welkom).
  - `search` (zoekt): roterende animatie `.searching svg` op `scan` (Scan).
  - `cheer` (juicht): beide voorpootjes omhoog op `return` en tijdens het feest `.party` (met stuiteranimatie `jump`).
  - `sleep` (slaapt): gesloten oogjes op `lock` (Open Systemplot).

### 2. Kleuren: roze, limoen, blauw, druif, wit, inkt — correct toegepast per scherm

**Ja.**

- Exact gedefinieerd als CSS-variabelen (`index.html:14`): `--pink: #FF4F9A`, `--lime: #CCFF33`, `--blue: #3B4DFF`, `--grape: #7A2BFF`, `--paper: #FFFBF2`, `--ink: #17112B`.
- Per scherm en via dynamische `<meta name="theme-color">` (`index.html:19-21`, `315`):
  - **Roze + inkt:** `start`, `you`, `lock`, `install`.
  - **Limoen + inkt:** `home`, `make`, `group` (en `.party`).
  - **Blauw + warm wit:** `scan`, `invite`, `return`.
  - **Druif + warm wit:** `settings`, `backup`, `restore`.
- De regel uit `CODEX-PROMPT.md` hoofdstuk 6 (*tekst op roze en limoen is altijd inkt, tekst op blauw en druif altijd wit*) geldt op alle twaalf schermen én in alle vier vakjes van de fotostrip.
- **Kleine opmerking (niet blokkerend):** `manifest.json` gebruikt nog de oude kleuren (`background_color: "#f3f2ec"`, `theme_color: "#0f5c4d"`). Bij het opstarten vanaf het beginscherm kan het opstartscherm daardoor kort de oude kleuren tonen.

### 3. Letters: Bagel Fat One en Pretendard lokaal geladen, OFL-licenties aanwezig

**Ja.**

- Lokaal aanwezig in `fonts/` en via `@font-face` geladen (`index.html:10-12`):
  - `fonts/BagelFatOne-Regular.ttf` (1,59 MB, geldig TrueType; `cmap`-controle bevestigt 2.783 Hangul-syllaben en live canvas-rendering bevestigt Hangul-weergave).
  - `fonts/Pretendard-Regular.woff2` (766 KB, geldig WOFF2; live canvas-rendering bevestigt Hangul-weergave).
- Beide lettertypen laden aantoonbaar in Chromium (`document.fonts.check`) zowel online als na offline herladen via de service worker (`sw.js`, `VERSION = '10'`).
- Volledige SIL Open Font License 1.1-teksten zijn aanwezig en meegecached in `sw.js`: `fonts/OFL-BagelFatOne.txt` en `fonts/OFL-Pretendard.txt`.
- **Kleine opmerkingen (niet blokkerend):**
  - `sw.js` cachet en `fonts/` bevat nog steeds de oude, ongebruikte lettertypen `Inter-latin.woff2` en `SpaceGrotesk-latin.woff2` (+ licenties).
  - `BagelFatOne-Regular.ttf` is ongecomprimeerd TTF (1,59 MB); omzetten naar WOFF2 zou de eerste installatie merkbaar verkleinen.

### 4. Stickers: dikke witte rand, licht gedraaid

**Grotendeels ja.**

- `.sticker` (`index.html:44-45`) heeft `border: 5px solid white`, warm witte vulling (`var(--paper)`), zachte schaduw en lichte afwisselende draaiing (`-1.5deg` en `+1.5deg` op `:nth-child(even)`).
- Toegepast op groepen (`home`, `index.html:307`) en leden (`group`, `index.html:309`), waarbij `.members:before` (`index.html:47`) een gestippelde draad tussen de leden tekent.
- **Kleine visuele opmerkingen (niet blokkerend):**
  - `CODEX-PROMPT.md` hoofdstuk 6 noemt naast groepen en leden ook *afspraken* als stickers; het afspraakformulier op `group` staat nu zonder stickerkaart direct op het limoengroen.
  - Bij één enkel lid op `group` steekt de gestippelde draad-ovaal aan de rechterkant in lege ruimte uit (zichtbaar op `feest-nl-390-group.png`).

### 5. Knoppen: groot, dik, 56px, zakken in bij drukken

**Ja.**

- Alle zichtbare knoppen (`.pri`, `.sec`, `.card`, `.top button`, `button[data-a=taal]`, `#update-button`, downloadlink `a.sec`) hebben op alle gecontroleerde schermen een gemeten hoogte van minstens `56 px` (`min-height: 56px`, `index.html:27, 29`).
- Grote afgeronde vorm (`border-radius: 22px`), dikke inktrand (`3px solid var(--ink)`) en harde schaduw (`box-shadow: 0 5px 0 ...`).
- Bij indrukken (`:active`, `index.html:32`) zakken ze zichtbaar in (`transform: translateY(2px); box-shadow: 0 2px 0 var(--ink)`).
- **Kleine visuele nuances (niet blokkerend):**
  - `.pri` heeft in rust een warm witte schaduw (`box-shadow: 0 5px 0 var(--paper)`), maar bij `.pri:active` springt de schaduwkleur naar `var(--ink)`.
  - De taalknop `NL / EN` heeft in rust geen `box-shadow`, terwijl de `Terug`-knop ernaast die wel heeft; bij `:active` verschijnt de schaduw plotseling wel.

### 6. QR-code: zwart op wit, ruime witte rand

**Ja.**

- `qrMarkup()` (`index.html:398`) tekent zwart op puur wit met `cellSize: 4, margin: 24` (6 modules stille zone rondom) in `.qr{background:white;padding:8px;margin:20px 0;border-radius:12px}` (`index.html:59`). Geen versiering in de code zelf.
- Offline scannen heen en terug via `jsQR` slaagt volledig in `testen/f3-3b-afspraak.cjs` op 360, 390 en 1280 breed.
- **Praktijkobservatie (geen regressie van taak 4):** bij aanvullende tests op dichte uitnodigings-QR's (met afspraakveld uit taak 3b) bleken schermafbeeldingen op `390@2x` en `1280@1x` zowel op het oude beige als het nieuwe blauwe scherm met `padding: 8px` niet door `jsQR` te worden gelezen, terwijl `padding: 16px` op `.qr` ze direct betrouwbaar scanbaar maakte. De kleur- en randwijzigingen van taak 4 veroorzaakten hier geen verslechtering, maar een ruimere witte padding van `16px` is een zinvolle verbetering. Echte telefooncamera's blijven handmatig te testen.

### 7. Feest: max 2 sec, overslaan met tik, `prefers-reduced-motion`

**Ja.**

- `celebrate()` (`index.html:302`) toont bij *"Je bent binnen!"* (`index.html:428`) en *"De draad zit vast!"* (`index.html:435`) de juichende spin, geanimeerde draad (`.party-thread`) en 28 stukjes confetti (`fall`, `1.8s`).
- Sluit automatisch na `1800 ms` (<= 2 seconden; live gemeten: `1810 ms`) en direct bij één tik/klik of toetsenbordactivatie op de schermvullende `<button class="party" type="button">`.
- `@media(prefers-reduced-motion:reduce)` (`index.html:88`) zet alle animaties en transities uit (`animation: none !important; transition: none !important`), live geverifieerd.
- **Kleine opmerkingen (niet blokkerend):**
  - Op `index.html:435` wordt direct na `celebrate('connected')` ook `toast(t('connected'))` aangeroepen. Omdat `#toast` `z-index: 20` heeft en `.party` `z-index: 10`, verschijnt de toast bovenop het feestscherm en blijft hij daarna over de fotostrip/het formulier hangen (zichtbaar op `feest-nl-360-strip.png` en `feest-nl-390-strip.png`).
  - `celebrate()` verplaatst de toetsenbordfocus niet automatisch naar `.party` (wel sluit het feest vanzelf binnen 1,8 s).
  - De nieuwe `aria-label`-teksten in `celebrate()` (*"Tik om verder te gaan"* / *"Tap to continue"*) en `photostrip()` (*"Onze draad, getekend"* / *"Our connection, illustrated"*) staan los in JS in plaats van in het taalobject `L` (waar `CODEX-PROMPT.md` hoofdstuk 4 alle teksten in één taalbestand vraagt).

### 8. Fotostrip: vier vakjes, emoji, codenamen, datum

**Ja — met één kleine afwijking bij achtergrondgebruik.**

- `photostrip()` (`index.html:303`) toont een witte polaroidstrook met 4 vakjes (2×2 in roze, limoen, blauw, druif): vakje 1 en 2 bevatten emoji en codenaam van beide deelnemers, vakje 3 en 4 tonen `🎉` met beide codenamen, en eronder staat de datum (`<time datetime="...">`) in het gekozen taalformaat.
- Volledig getekend in HTML/CSS; geen camera-opname, geen deelknop, geen nieuw opslagveld.
- **Aanbevolen fix (consistentie met verslag):** `hideSensitive()` (`index.html:452`) zet `moment = null`, maar roept `draw()` alleen aan wanneer `st.s` gelijk is aan `'invite'`, `'return'` of `'scan'`. Wanneer de gebruiker op `group` staat en de app kort op de achtergrond zet, blijft het gerenderde `<section class="photostrip">` in de DOM staan tot een volgende navigatie (live geverifieerd: `stripStillInDom: true`). Een `document.querySelector('.photostrip')?.remove()` in `hideSensitive()` verhelpt dit zonder ingevulde formuliervelden te wissen. Voeg voor de volledigheid ook `moment = null` toe aan de 5-minuten-lock-tak in `visibilitychange` (`index.html:453`) voor het randgeval waarin `photoPicker` actief was.

### 9. Toegankelijkheid: zichtbare focus, labels, contrast

**Tekstcontrast en labels: goed. Focusring: gedeeltelijk (één verbeterpunt).**

- **Tekstcontrast (WCAG AA >= 4,5:1):** alle tekst/achtergrond-combinaties berekend en ruim voldoende:
  - Inkt op roze: `5,94:1`
  - Inkt op limoen: `15,56:1`
  - Warm wit op blauw: `5,51:1` (wit op blauw: `5,69:1`)
  - Warm wit op druif: `5,62:1` (wit op druif: `5,81:1`)
  - Warm wit op inkt (`.pri`): `17,66:1`
  - Inkt op warm wit (`.sec`/invoer): `17,66:1`
- **Labels en semantiek:** elk invoerveld op alle schermen heeft een gekoppeld `<label for="...">` of omsluitend `<label>` (0 ongelabelde velden), `document.documentElement.lang` schakelt mee met de taal, decoratieve elementen dragen `aria-hidden="true"`, en `L.nl` en `L.en` bevatten beide exact 78 gelijke sleutels.
- **Aanbevolen fix — focusring op `.pri` (`index.html:52`):** `:focus-visible{outline:3px solid currentColor;outline-offset:5px}` tekent op `.pri` een warm witte (`#FFFBF2`) rand `5px` buiten de donkere knop, direct op de achtergrond van het scherm:
  - Op **limoen** (`home`, `make`, `group`): **`1,13:1`** (vrijwel onzichtbaar).
  - Op **roze** (`start`, `you`, `lock`): **`2,97:1`** (onder WCAG 2.1 SC 1.4.11 `3:1`).
  - Oplossing: gebruik een schermvariabele voor de focuskleur (bijv. `--fg: var(--ink)` op roze/limoen en `--fg: var(--paper)` op blauw/druif) en zet `:focus-visible{outline:3px solid var(--fg);outline-offset:5px}` (en laat `input:focus-visible` dezelfde `--fg` gebruiken). Dan haalt elke focusring minstens `5,51:1` contrast.

### 10. Geen externe CDN, geen consolefouten

**Ja.**

- Statische analyse en live netwerkmonitoring in Chromium bevestigen **0 externe verzoeken** (enige URL's in `index.html` zijn de SVG-namespace `http://www.w3.org/2000/svg` en de eigen QR-domeinprefix `https://systemplot.com/`).
- **0 consolefouten en 0 JavaScript-fouten** tijdens alle doorlopen schermen en geautomatiseerde tests.
- **Opmerking over oudere testscripts:** `testen/f3-3-telefoon.cjs` slaagt op alle 20 route-/installatie-/offlinetests, maar faalt op de updatecheck omdat het script nog hardgecodeerd `VERSION = '8'` / `tafel-offline-7` verwacht (in plaats van versie 10). Een losse updatetest van versie `9` naar `10` slaagt volledig met alle 17 gecachete bestanden en offline fontlading. `testen/f3-2-scan.cjs` is sinds taak 3b vervangen door `testen/f3-3b-afspraak.cjs` (base64url + hogere DPR) en faalt daarom buiten taak 4 om.

---

## Beveiliging en privacy

### 1. Wordt er niets opgeslagen over wie wie uitnodigde of wie aanwezig was?

**Ja — er wordt niets extra opgeslagen.**

- De opgeslagen structuur `st` is in taak 4 niet uitgebreid. Leden bevatten uitsluitend `{id, alias, sym}` (gefilterd via `cleanMember`), zonder uitnodigingsrelatie, rol, aanwezigheidsstatus ("ontmoet") of tijdstempel.
- `moment` (`{gid, people, date}`) bestaat uitsluitend in werkgeheugen (`let moment = null`, `index.html:300`), wordt nooit in `st`, `localStorage`, `sessionStorage`, IndexedDB of een reservekopie geschreven, en biedt geen bewaar- of deelknop.

### 2. Is er niets leesbaar buiten de versleutelde opslag?

**Ja — niets leesbaar buiten de versleutelde opslag.**

- `localStorage` bevat uitsluitend `tafel-opslag-2` met `{zout, iv, data}` (PBKDF2-SHA-256 / 600.000 rondes + AES-256-GCM). Geverifieerd na volledige twee-telefoonflow: geen codenamen, groepsnamen of fotostripgegevens leesbaar in `localStorage`.
- `sessionStorage` en cookies blijven leeg; `document.title` blijft altijd `"Systemplot"`; `location.hash` wordt direct gewist via `history.replaceState`.

### 3. Kan HTML-injectie via namen?

**Nee.**

- Alle `${...}`-interpolaties met gebruikers- of QR-gegevens in `index.html` zijn statisch gecontroleerd én live getest met payloads als `<img src=x onerror="window.__xss=1">` en `"><svg onload="window.__xss=2">` in codenaam, eigen emoji, groepsnaam, groepsemoji, afspraakplek, gastheer-gegevens uit uitnodigings-QR én gast-gegevens uit terug-QR.
- Zowel op `home`, `group`, `return` (`esc(t('showTo').replace('{naam}',()=>returnName))`) als in alle vier vakjes van `.photostrip` (`esc(m.sym)`, `esc(m.alias)`) en op de feestoverlay (`esc(t(key))`) wordt alles als gewone tekst weergegeven (`window.__xss === 0`, 0 geïnjecteerde `<img>`- of `<svg>`-elementen).

---

## Aanbevolen korte verbeterpunten

**Aanbevolen vóór samenvoegen (kleine fixes, ~10 regels):**
1. **Focusring-contrast (`index.html:52-53`):** gebruik per-scherm `--fg` (`var(--ink)` op roze/limoen, `var(--paper)` op blauw/druif) voor `:focus-visible`, zodat ook `.pri` op limoen (`1,13:1` -> `15,56:1`) en roze (`2,97:1` -> `5,94:1`) ruim boven `3:1` zit.
2. **Fotostrip direct uit DOM bij achtergrond (`index.html:452-453`):** voeg `document.querySelector('.photostrip')?.remove()` toe aan `hideSensitive()` en `moment = null` aan de 5-minuten-lock-tak.

**Niet-blokkerende opmerkingen voor vervolg:**
3. Laat `toast(t('connected'))` achterwege of toon hem pas na het feest (`index.html:435`), zodat hij het feestscherm en de fotostrip niet overlapt.
4. Verplaats de twee hardcoded NL/EN `aria-label`-teksten in `celebrate()` en `photostrip()` naar `L.nl` / `L.en`.
5. Werk `background_color` en `theme_color` in `manifest.json` bij naar de nieuwe kleuren (bijv. `#FF4F9A`).
6. Overweeg `.qr{padding:16px}` voor nog betere QR-scanbaarheid op dichte codes, en ruim desgewenst de oude ongebruikte lettertypen (`Inter`, `SpaceGrotesk`) uit `sw.js` en `fonts/` op.
7. Maak de cacheversie in `testen/f3-3-telefoon.cjs` dynamisch zodat die testsuite bij versieophogingen groen blijft.

---

## Uitgevoerde controles

- **Diff en statische controle:** `git diff main...HEAD`, controle van alle 12 gewijzigde bestanden, controle op externe URL's, volledige controle van `L.nl` vs. `L.en` (78/78 sleutels gelijk, 55 unieke `t()`-aanroepen), verificatie van beide SIL OFL 1.1-licenties, `cmap`-inspectie van `BagelFatOne-Regular.ttf` (2.783 Hangul-syllaben), WCAG-contrastberekeningen voor alle tekst- en focuscombinaties.
- **Visuele inspectie:** alle schermafbeeldingen op `390 × 844`, `360 × 640` en `1280 × 900` bekeken (`start`, `you`, `home`, `make`, `group`, `invite`, `scan`, `party`, `return`, `strip`, `settings`, `backup`, `restore`, `lock`, `install`).
- **Bestaande geautomatiseerde testsuites (headless Chromium via lokale HTTP-server):**
  - `testen/f3-1-eenvoud.cjs` — geslaagd (`nl`/`en` × `390`/`1280`).
  - `testen/f3-3b-afspraak.cjs` — geslaagd (`nl`/`en` × `360`/`390`/`1280`, inclusief offline QR heen/terug, feest overslaan, automatische sluiting <= 2,2 s, `prefers-reduced-motion`, 4 fotostripvakjes).
  - `testen/f3-4-feest.cjs` — geslaagd (`nl`/`en` × `390`/`360`, lokale fonts, geen overflow, geen JS-fouten).
  - `testen/f3-3-telefoon.cjs` — 20/20 route-/offlinetests geslaagd; updatecheck faalde alleen op hardgecodeerde cacheversie `'8'`/`'7'`.
  - `testen/f3-2-scan.cjs` — verouderd sinds taak 3b (base64url / DPR=1).
- **Aanvullende beoordelingstests (eigen Puppeteer-auditscript):**
  - Hangul-rendering voor `Bagel` en `Pretendard`, knophoogtes (`>= 56 px`), labels (`0` ontbrekend), schermkleuren en `theme-color` op alle schermen, 0 externe verzoeken, 0 console-/paginafouten.
  - Live XSS-test via codenaam, emoji, groepsnaam, afspraakplek en QR heen/terug op `home`, `group`, `return` en `.photostrip` (`window.__xss === 0`).
  - Opslag- en privacycontrole (`tafel-opslag-2`, `sessionStorage`, cookies, `document.title`) en achtergrondgedrag van `.photostrip` bij `visibilitychange`.
  - QR-scanbaarheidstest over meerdere DPR's (`1x`/`2x`/`3x`) en CSS-varianten (`padding: 8px` vs. `16px`, met/zonder `border-radius`, oud vs. nieuw scherm).
  - Service-worker-updatetest van versie `9` naar `10` inclusief controle van alle 17 gecachete bestanden en offline fontlading.
