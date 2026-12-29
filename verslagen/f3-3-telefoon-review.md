# Beoordeling fase 3, taak 3: Op de telefoon

- Branch: `codex/f3-telefoon`
- Commit: `ce27dfc` ("Bouw iPhone-installatieroute en telefoontest voor Systemplot")
- Getoetst tegen: `opdrachten/f3-3-telefoon.md`, `plan/fase-3.md` en `BESLUITEN.md`
- Gewijzigde bestanden (7): `index.html`, `sw.js`, `testen/TWEE-TELEFOONS.md`, `testen/f3-3-telefoon.cjs`, `HANDOFF.md`, `plan/fase-3.md`, `verslagen/f3-3-telefoon.md`

## Eindoordeel

**Goedgekeurd.** Alle zes criteria onder *Klaar als* in `opdrachten/f3-3-telefoon.md` worden gehaald, er zijn geen bevindingen over beveiliging, privacy of gegevensverlies, en de bestaande tests uit taak 1 en taak 2 slagen zonder regressies. Hieronder staan de bevindingen op de zes kernpunten, gevolgd door de overige opdrachtcontroles en enkele kleine, niet-blokkerende opmerkingen.

## Controle op de zes kernpunten

### 1. Werkt de iPhone-installatieroute correct?

**Ja.**

- Wanneer iemand de app opent via een uitnodigingslink (`#i=...`) en nog geen identiteit heeft (`!st.key && !localStorage.getItem(KEY)`), stuurt `receiveHash()` (`index.html:339`) iOS-browsers (`needsInstall() === true`) direct naar `S.install` (`index.html:334`).
- `S.install` toont:
  - kop: *"Zet Systemplot op je beginscherm"* / *"Add Systemplot to your home screen"*;
  - inleiding: *"Zet Systemplot op je beginscherm en scan opnieuw vanuit de app."* / *"Add Systemplot to your home screen and scan again from the app."*;
  - drie genummerde stappen (`<ol>`) met het deelicoon, *'Zet op beginscherm'* en opnieuw scannen;
  - waarschuwing (`<small>`): *"In de browser kan je groep verdwijnen."* / *"In the browser your group may disappear."*;
  - kleine secundaire uitwijkknop *Toch hier proberen* / *Try here anyway* (`<button class="sec" data-a="ga" data-v="you"><small>...</small></button>`), die direct naar het identiteitsscherm (`Jij` / `You`) gaat en voldoende aanraakhoogte (`>= 44 px`) heeft.
- Live geverifieerd:
  - Op gesimuleerde iPhone- en iPad-browsers met een echte `#i=...`-uitnodiging verschijnt het installatiescherm; taal wisselen (`NL / EN`) en `Terug` (naar Welkom) werken zoals verwacht, en een `hashchange` met `#i=...` opent het installatiescherm eveneens.
  - Andere fragmenten zonder identiteit (zoals `#r=...`) openen op iPhone niet het installatiescherm maar `start`.
  - Een bestaande, vergrendelde identiteit op iPhone slaat het installatiescherm over, toont het slotscherm (`lock`) en verwerkt de uitnodiging na ontgrendelen.
  - Android en desktop slaan de installatieroute over en openen `start`.
- **Kleine praktijknuance (niet blokkerend):** `needsInstall()` controleert `/iPhone|iPad/.test(navigator.userAgent)`, exact volgens de opdracht. Moderne iPads met iPadOS 13+ in de standaard desktopmodus van Safari sturen `Macintosh` in de User-Agent in plaats van `iPad`; dat kan desgewenst later worden uitgebreid met `navigator.maxTouchPoints > 1`, maar is geen tekortkoming ten opzichte van deze opdracht.

### 2. Wordt het fragment niet bewaard als er geen identiteit is?

**Ja.**

- Direct bovenaan het hoofdscript (`index.html:129-130`) wordt `initialHash` uitgelezen en onmiddellijk met `history.replaceState(null, '', location.pathname + location.search)` uit de adresbalk gewist.
- Direct na `receiveHash(initialHash)` op regel 348 wordt `initialHash = ''` leeggemaakt (`index.html:349`).
- In `receiveHash()` (`index.html:339`) wordt bij ontbrekende identiteit (`!st.key && !localStorage.getItem(KEY)`) expliciet `queuedHash = ''` gezet. Het fragment komt nergens terecht in RAM, `localStorage`, `sessionStorage`, cookies of caches.
- **Live getest met een echte, geldige, niet-verlopen uitnodiging (`#i=...`, 467 tekens):** op alle zeven toestel-/standalone-profielen zonder identiteit is `location.hash` direct `""`, blijven `localStorage`, `sessionStorage` en cookies volledig leeg, en levert het voltooien van *Toch hier proberen* -> `Jij` het scherm `Thuis` met **0 groepen** op (geen terugcode, geen toast, geen opgeslagen groep). De gebruiker moet dus daadwerkelijk opnieuw scannen.

### 3. Is de standalone-detectie correct?

**Ja.**

- `needsInstall()` (`index.html:335`) gebruikt:
  ```js
  /iPhone|iPad/.test(navigator.userAgent) && !(window.matchMedia('(display-mode: standalone)').matches || navigator.standalone)
  ```
- Zowel `window.matchMedia('(display-mode: standalone)').matches` als `navigator.standalone` (iOS Safari) slaan de installatieroute over en leiden direct naar `start` (geverifieerd op iPhone en iPad in beide standen).
- Ook de PWA-voorwaarden (voor Android en iOS) zijn gecontroleerd: `manifest.json` bevat `id`, `name`, `short_name`, `start_url: "./"`, `scope: "./"`, `display: "standalone"`, `background_color`, `theme_color` en lokale PNG-iconen van exact `192 × 192` en `512 × 512` pixels (`any maskable`); `index.html` linkt naar `manifest.json`, `icons/tafel-192.png` (ook als `apple-touch-icon`) en `theme-color`; `sw.js` registreert correct. Voor echte installatie op Android en iOS blijft publicatie op HTTPS (`https://systemplot.com`, conform `CNAME`) vereist.

### 4. Klopt de service worker update flow?

**Ja.**

- `sw.js`: `VERSION` is verhoogd van `'7'` naar `'8'` (`tafel-offline-8`). Er staat geen onvoorwaardelijke `self.skipWaiting()` in de `install`-handler; `skipWaiting()` wordt uitsluitend aangeroepen na bericht `{type: 'ACTIVATE_UPDATE'}` (`sw.js:18-20`).
- `ASSETS` (`sw.js:5-13`) bevat alle 13 benodigde bestanden (`./`, `./index.html`, `./manifest.json`, beide lettertypen + OFL-licenties, `lib/jsQR.js` + licentie, `lib/qrcode.js` + licentie, en beide iconen). Alle 13 bestanden bestaan op schijf en worden met `{cache: 'reload'}` in `tafel-offline-8` geplaatst.
- **Live geverifieerd (enkel en dubbel tabblad):**
  - Eerste installatie toont geen updatebalk (`if (!navigator.serviceWorker.controller) return;`, `index.html:275`).
  - Na overschakelen van versie 7 naar versie 8 komt versie 8 in `waiting` (`installed`) terwijl versie 7 actief blijft; de pagina herlaadt niet uit zichzelf en `tafel-offline-7` blijft intact zolang er niet op de knop is geklikt.
  - De balk `#update` toont *"Een nieuwe versie staat klaar."* / *"Vernieuw"* en schakelt bij klikken op `NL / EN` direct mee naar *"A new version is ready."* / *"Reload"* (`index.html:228`).
  - Klikken op *Vernieuw* / *Reload* activeert versie 8, verwijdert `tafel-offline-7`, herlaadt het tabblad via `controllerchange` (`approved === true`) en laat de app daarna volledig offline herladen met alle 13 bestanden in `tafel-offline-8`.
  - Bij twee open tabbladen herlaadt het tweede tabblad niet ongevraagd wanneer in het eerste tabblad op *Vernieuw* wordt geklikt; wanneer de gebruiker later in het tweede tabblad op *Vernieuw* klikt, herlaadt dat tabblad alsnog netjes via `if (waiting.state === 'activated') location.reload()` (`index.html:271`).

### 5. Heeft `testen/TWEE-TELEFOONS.md` hooguit tien stappen?

**Ja — 9 genummerde stappen.**

- Alle zes vereiste onderdelen uit de opdracht zijn afgedekt:
  1. Installatie op het beginscherm (stap 1 voor telefoon A en stap 4 voor telefoon B, iPhone en Android).
  2. Groep maken (stap 2 identiteit, stap 3 eerste groep, stap 7 extra proefgroep offline).
  3. Uitnodigen via QR (stap 3 en stap 8).
  4. Scannen en terugcode (stap 4 gewone camera + iPhone-uitleg, stap 5 opnieuw scannen vanuit de app met melding van 2 minuten geldigheid, stap 6 terugcode en controle op beide telefoons, stap 8 offline).
  5. Offline werken (stap 7 vliegtuigstand + wifi uit + heropenen, stap 8 volledige uitwisseling zonder internet).
  6. Alles wissen (stap 9, inclusief herinnering om bij gebruik van *Toch hier proberen* ook in de browser afzonderlijk te wissen).
- De tekst vermijdt technisch jargon (gebruikt bijv. *"vierkante code"* en *"deelicoon"* in plaats van QR-code, PWA, cache of service worker) en is goed leesbaar voor niet-technische testers.
- **Kleine tekstafwijkingen (niet blokkerend):**
  1. Stap 9 noemt `**Alles wissen op deze telefoon**`, terwijl de knop in `index.html` (`L.nl.erase`) **Alles wissen van deze telefoon** heet (*"van"* in plaats van *"op"*).
  2. Stap 9 begint met *"Open op beide telefoons **Thuis**"*, terwijl beide telefoons na stap 8 nog op het groepsscherm staan; daar heet de knop naar Thuis **Terug**.

### 6. Zijn beide talen compleet?

**Ja.**

- `L.nl` en `L.en` bevatten elk exact **69 sleutels** met 0 ontbrekende paren. Alle 63 `t(...)`-aanroepen in `index.html` bestaan in beide talen.
- Alle 6 nieuwe teksten uit de tabel in `opdrachten/f3-3-telefoon.md` én de zin onder `installHelp` komen letterlijk overeen in Nederlands en Engels:
  - `installTitle`: *"Zet Systemplot op je beginscherm"* / *"Add Systemplot to your home screen"*
  - `installHelp`: *"Zet Systemplot op je beginscherm en scan opnieuw vanuit de app."* / *"Add Systemplot to your home screen and scan again from the app."*
  - `installStep1`: *"Tik op het deelicoon onderaan"* / *"Tap the share icon below"*
  - `installStep2`: *"Kies 'Zet op beginscherm'"* / *"Choose 'Add to Home Screen'"*
  - `installStep3`: *"Open Systemplot en scan de code opnieuw"* / *"Open Systemplot and scan the code again"*
  - `installWarning`: *"In de browser kan je groep verdwijnen."* / *"In the browser your group may disappear."*
  - `tryHere`: *"Toch hier proberen"* / *"Try here anyway"*

## Overige controle tegen opdracht en besluiten

- **Niet bouwen gerespecteerd:** geen vormgeving/mascotte uit taak 4 en geen wijzigingen aan de scan- of terugcodeverwerking uit taak 2.
- **Layout en console:** op `390 × 844` en `1280 × 900` in NL en EN treden geen consolefouten, geen JavaScript-fouten en geen horizontale overflow op.
- **Privacy en beveiliging:** geen nieuwe netwerkverzoeken, geen gelekte fragmenten en geen gebruikersgegevens buiten de versleutelde `localStorage` (`tafel-opslag-2`).
- **Eerlijkheid van het opleververslag:** `verslagen/f3-3-telefoon.md` en `HANDOFF.md` benoemen helder dat echte iOS Safari- en Android-installatieflows pas op echte telefoons via HTTPS zijn te bewijzen (het tweede rustpunt in `plan/fase-3.md`).

## Niet-blokkerende opmerkingen voor vervolgtaken

1. **`testen/TWEE-TELEFOONS.md` (stap 9):** pas `**Alles wissen op deze telefoon**` aan naar `**Alles wissen van deze telefoon**` zodat het exact overeenkomt met de Nederlandse knoptekst, en verduidelijk eventueel *"Ga via **Terug** naar **Thuis**"*.
2. **iPadOS 13+ desktop-UA (`index.html:335`):** mocht iPad in Safari-desktopmodus ook de installatieroute moeten krijgen, voeg dan naast `/iPhone|iPad/` een check op `Macintosh` + `navigator.maxTouchPoints > 1` toe.
3. **Verharding uit taak 2 (`index.html:229`):** zet in `A.erase` ook `queuedHash = ''` voor volledige opschoning (geen actueel risico in dezelfde sessie, maar netter).

## Uitgevoerde controles

- **Diff en statische controle:** `git show ce27dfc`, `git diff --check 29b236f..ce27dfc`, JavaScript-syntaxiscontrole op `index.html` en `sw.js`, sleutel- en tekstvergelijking van `L.nl` vs. `L.en` (69/69 sleutels gelijk, 63 `t()`-aanroepen gecontroleerd), verificatie van alle 13 `ASSETS` in `sw.js`, controle van `manifest.json` en `icons/tafel-192.png` / `icons/tafel-512.png` (`file`).
- **Bestaande geautomatiseerde testsuites (headless Google Chrome):**
  - `testen/f3-3-telefoon.cjs` — geslaagd in alle 20 routecombinaties (`nl`/`en` × `390 × 844`/`1280 × 900` × 5 toestel-/standalone-standen) én de service-worker-updatetest.
  - `testen/f3-2-scan.cjs` — geslaagd in alle 4 taal-/formaatcombinaties.
  - `testen/f3-1-eenvoud.cjs` — geslaagd in alle 4 taal-/formaatcombinaties.
- **Aanvullende beoordelingstests (headless Google Chrome + eigen lokale testserver):**
  - Echte, geldige `#i=...`-uitnodiging zonder identiteit op 7 profielen (iPhone Safari, iPad Safari, iPhone `matchMedia` standalone, iPhone `navigator.standalone`, iPad `matchMedia` standalone, Android Chrome, Desktop macOS): directe hash-wissing, lege opslag, juiste schermkeuze, aanraakhoogte `>= 44 px`, taalwissel en `Terug`/`hashchange` op `S.install`, en 0 groepen na onboarding.
  - Niet-`#i=`-fragment (`#r=...`) op iPhone zonder identiteit (-> `start`, hash weg) en echte `#i=...` op iPhone met vergrendelde identiteit (-> `lock`, uitnodiging verwerkt na ontgrendelen).
  - Service worker update flow met eerste installatie (geen onterechte updatebalk), taalwissel op zichtbare updatebalk, veilig gedrag bij twee open tabbladen en volledige controle van alle 13 gecachete bestanden in `tafel-offline-8`.
