# Beoordeling fase 3, taak 2: Eén scan

- Branch: `codex/f3-scan`
- Commit: `48b74a9` ("Bouw Systemplot QR-uitnodiging en terugscan met auto-lock")
- Getoetst tegen: `opdrachten/f3-2-scan.md`, `plan/fase-3.md` en `BESLUITEN.md`
- Gewijzigde bestanden (7): `index.html`, `sw.js`, `README.md`, `HANDOFF.md`, `plan/fase-3.md`, `testen/f3-2-scan.cjs`, `verslagen/f3-2-scan.md`

## Eindoordeel

**Goedgekeurd.** Er zijn geen blokkerende bevindingen over beveiliging, metadata/privacy of gegevensverlies, en alle zes criteria onder *Klaar als* in `opdrachten/f3-2-scan.md` worden gehaald. Onderstaand staan de antwoorden op de zeven toetsvragen, gevolgd door de controle op de overige opdrachtpunten en een lijst niet-blokkerende verhardings- en aandachtspunten.

## Controle op de zeven kernvragen

### 1. Is er iets bewaard over wie wie uitnodigde, wie aanwezig was of wanneer?

**Nee** — met twee kleine verhardingsopmerkingen.

- **Versleutelde opslag (`st`):** Per groep wordt uitsluitend `{kring: {sleutel, iv, data}, leden: [{id, alias, sym}]}` bewaard (`index.html:214`, `246`, `319`, `327`), en op toplevel komt alleen `memberId` (willekeurige 8 bytes) erbij (`index.html:213`, `239`). Ontsleuteling van `tafel-opslag-2` na een volledige heen-en-terugscan op beide profielen bevestigt dat er geen tijdstempels, uitnodigingsrelaties (`invitedBy`), aanwezigheidsstatussen ("ontmoet"), openstaande uitnodigingen (`pending`), eenmalige nummers (`n`), verlooptijden (`exp`) of QR-URL's worden opgeslagen.
- **Tijdelijk geheugen:** `pending` (`{gid, n, exp}`), `qrURL` en `returnName` bestaan uitsluitend in RAM en worden gewist door `clearQR()` bij navigatie weg van de uitnodiging (`ga`), na een geslaagde terugscan, bij `visibilitychange` (naar achtergrond), bij `pagehide` en bij `erase` (`index.html:208`, `229`, `300`, `327`, `340-342`).
- **Geen ledenlijst in QR:** De uitnodiging `#i=...` bevat alleen `v`, `gid`, `exp`, `n`, `host` (de uitnodiger zelf, nodig voor *"Laat dit aan {naam} zien"* en elkaars codenaam) en `kring` (`index.html:336`). Er gaat geen ledenlijst mee.
- **Kleine aandachtspunten (niet blokkerend):**
  1. De array `leden` behoudt invoegvolgorde: bij een genodigde is index 0 altijd zichzelf en index 1 de eerste gescande uitnodiger (`index.html:314`). Dat is zonder tijdstempels of rollen inherent aan een lokaal opgebouwde ledenlijst.
  2. `processCode()` (`index.html:314`, `319`, `325`) en `leesToestand()` (`index.html:214`) controleren met `validMember()` wel de vereiste velden, maar strippen onbekende extra eigenschappen op `p.host`, `r.m` en (tot de volgende herlading) `p.kring` niet weg. In de test bleef een toegevoegd veld op `p.host` daardoor behouden in de versleutelde `localStorage`. Strip deze objecten bij voorkeur expliciet naar `{id, alias, sym}` en `{sleutel, iv, data}`.

### 2. Staat er iets van de gebruiker leesbaar buiten de versleutelde opslag?

**Nee.**

- In `localStorage` staat uitsluitend `tafel-opslag-2` met `{zout, iv, data}` (PBKDF2-SHA-256 met 600.000 rondes + AES-256-GCM). In de test kwamen codenamen, groepsnaam en emoji nergens leesbaar voor in `localStorage`.
- `sessionStorage` en `document.cookie` blijven volledig leeg; IndexedDB wordt niet gebruikt.
- `sw.js` (`VERSION = '7'`) cachet alleen de 13 statische appbestanden uit `ASSETS` en slaat nooit fragmenten of gebruikersgegevens op.
- De terugcode `#r=...` versleutelt lid-ID, codenaam, emoji en het 16-byte nummer met AES-256-GCM en een uit de kringsleutel afgeleide sleutel via HKDF-SHA-256 (met PBKDF2-SHA-256 als terugval, `index.html:294-298`, `316-320`). Buiten de ciphertext staan alleen `{v, gid, iv, data}`.
- Open QR-codes en terugcodes verdwijnen direct uit geheugen en DOM bij `visibilitychange` (achtergrond) en `pagehide` (`index.html:340-342`).

### 3. Doet de app zelf een verzoek, of komt de inhoud van een code in een verzoek terecht?

**Nee.**

- De app bevat geen `fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon` of externe URL-aanroepen; alleen de bestaande lokale service-workerregistratie (`./sw.js`) en lokale statische bronnen (`lib/qrcode.js`, `lib/jsQR.js`, lettertype, iconen, manifest).
- De volledige uitnodigings- en terugcoderoute werkt volledig offline zodra de service worker één keer is geladen (geverifieerd in `testen/f3-2-scan.cjs` op 4 combinaties en met eigen HTTP-servermonitoring: 0 netwerkverzoeken tijdens uitnodigen, scannen en terugscannen).
- Bij het direct openen van een URL met `#i=...` op de HTTP-server zijn alle 56 ontvangen serververzoeken én al hun headers (inclusief `Referer`) gecontroleerd: het fragment of de uitnodigingsinhoud kwam in **0** verzoeken voor.

### 4. Kan een naam uit een QR-code als HTML worden uitgevoerd?

**Nee.**

- Alle velden uit een QR-code die in `app.innerHTML` komen, gaan door `esc()` (`index.html:195`):
  - `g.sym` en `g.naam` op Thuis (`index.html:220`) en Groep (`index.html:222`);
  - `m.sym` en `m.alias` op Groep (`index.html:222`);
  - `returnName` (uit `p.host.alias`) op het terugcodescherm via `esc(t('showTo').replace('{naam}', returnName))` (`index.html:332`).
- `p.gid` wordt strikt gevalideerd op `/^g-[a-f0-9]{32}$/` (`index.html:309`, `214`).
- Foutmeldingen uit `processCode()` worden alleen uit `L[st.taal]` opgehaald en via `.textContent` gezet (`index.html:329`).
- `qrMarkup()` geeft `qrURL` uitsluitend door aan `qrcode(0, 'L')`; `createSvgTag()` in `lib/qrcode.js` schrijft geen QR-tekst in de SVG.
- **Live getest** met `<img src=x onerror="window.__xss=...">`, `<svg onload="...">` en `"><script>...</script>` in codenaam, emoji en groepsnaam over zowel `#i=...` als `#r=...`: 0 scriptuitvoeringen en 0 geïnjecteerde HTML-elementen op `return`, `group` en `home`.
- **Kleine tekstbug (geen XSS):** `.replace('{naam}', returnName)` (`index.html:332`) interpreteert JavaScript-vervangingspatronen zoals `$&` in `returnName`. Een alias `A$&B` wordt daardoor weergegeven als `Laat dit aan A{naam}B zien` (wel volledig veilig ge-escaped). Vervangen door `.replace('{naam}', () => returnName)` voorkomt dit.

### 5. Belooft een tekst meer dan de code doet?

**Nee voor de nieuwe teksten van taak 2**, met enkele nuances en pre-existing teksten uit taak 1:

- Alle 11 nieuwe teksten in `L.nl` en `L.en` (`index.html:15`, `72`) komen woordelijk overeen met de tabel in `opdrachten/f3-2-scan.md` (beide talen hebben exact 64 sleutels zonder ontbrekende paren).
- De waarschuwing *"Wie deze code ziet, kan erin. Deel er geen foto van."* is eerlijk in lijn met besluit 15: omdat er geen wachtwoord naast de QR staat, bevat `#i=...` de kringsleutel.
- **Nuance rondom *"Geldig tot {tijd}"*:** De verlooptijd `p.exp` in `#i=...` wordt op de ontvangende telefoon gecontroleerd tegen de lokale klok (`Date.now()`). Omdat de kringsleutel in `#i=...` meereist, zou iemand met een foto van de code `p.exp` handmatig kunnen aanpassen en lokaal de groep openen; de uitnodiger weigert de terugcode echter wél strikt na twee minuten op basis van de eigen `pending.exp` (`index.html:322`). De waarschuwing en `verslagen/f3-2-scan.md` zijn hier eerlijk over.
- **Nuance rondom *"Deze groep heeft al 12 leden."*:** De grens `MAX_MEMBERS = 12` geldt voor het aantal leden dat deze telefoon lokaal kent, niet voor het totaal aantal mensen elders met de kringsleutel — dat sluit aan bij *"Je telefoon weet alleen wat hij zelf heeft gescand."*
- **Ongewijzigd uit taak 1:** De tegenstrijdige minimumlengte op `Jij` (`passHelp` noemt 8 tekens, `minimum` en de code eisen 12) en *"Nieuws komt mee als jullie elkaar weer zien."* (afspraken zijn nog niet bewerkbaar in 0.1) waren al aanwezig vóór taak 2.

### 6. Werkt de auto-lock na vijf minuten?

**Ja.**

- `LOCK_AFTER = 300000` (5 minuten, `index.html:286`).
- Bij `visibilitychange` met `document.hidden === true` wordt `hiddenAt = Date.now()` vastgelegd en `hideSensitive()` uitgevoerd (stopt camera, wist open QR/terugcode en vervangt `invite`/`return`/`scan` door `group`/`home`, `index.html:340-341`).
- Bij terugkeer (`document.hidden === false`) wordt gecontroleerd of `hiddenAt !== null && Date.now() - hiddenAt >= LOCK_AFTER && opslagKey`. Zo ja, dan worden `opslagKey`, `zout`, `queuedHash`, `kringGegevens` en `st` gewist en wordt het slotscherm (`st.s = 'lock'`) getekend (`index.html:341`).
- **Live getest:** na 299 seconden op de achtergrond zijn camera en QR gewist maar blijft de app ontgrendeld; na exact 300 seconden (en 300,001 s) vergrendelt de app direct en bevat de DOM geen groeps- of ledengegevens meer.
- **Kleine kanttekening:** Op schermen zoals `group` of `home` wordt de DOM pas bij terugkeer na 5 minuten vervangen (exact volgens de opdracht: *"toon het slotscherm bij terugkeer"*). Op het `backup`-scherm wist `hideSensitive()` via `wisReserve()` wel de blob-URL zonder `draw()` aan te roepen, waardoor bij terugkeer binnen 5 minuten een onbruikbare downloadknop op het scherm blijft staan.

### 7. Wordt het URL-fragment direct gewist?

**Ja.**

- Direct bovenaan het hoofdscript (`index.html:129-130`) wordt `initialHash = location.hash` gelezen en onmiddellijk uit de adresbalk gewist met `history.replaceState(null, '', location.pathname + location.search)` — vóór `draw()`, vóór `serviceWorker.register('./sw.js')` en vóór verwerking.
- Ook `receiveHash()` (`index.html:338`), aangeroepen bij start en bij `hashchange`, wist het fragment direct via `history.replaceState` voordat enige vervolgstap plaatsvindt.
- **Live getest in drie scenario's:**
  1. Direct openen van `/#i=...` zonder identiteit: `location.hash` is direct `""`, en de installatieplaceholder (`S.install`) verschijnt.
  2. Direct openen van `/#i=...` met vergrendelde opslag: `location.hash` is direct `""`, `#unlock` verschijnt, en direct na ontgrendelen wordt de uitnodiging verwerkt en de terugcode getoond.
  3. `hashchange` met `#i=...` of `#r=...` bij ontgrendelde app: `location.hash` wordt direct `""` en de code wordt verwerkt (of afgewezen zonder opslagwijziging).

## Overige controle tegen `opdrachten/f3-2-scan.md`

- **Knoppen en schermen:** `Scan` (op Thuis, Groep en Nodig uit) en `Nodig uit` (op Groep) zijn zichtbaar en werkend. `Nodig uit` toont een grote zwart-op-wit QR met ruime stille rand (`margin: 24` bij `cellSize: 4`, witte container), waarschuwing, *"Geldig tot {tijd}"* en directe `Scan`-knop voor de terugcode. `Je bent binnen!` toont direct de terugcode met *"Laat dit aan {naam} zien"*. `Groep` toont leden als kaarten met emoji en codenaam, begrensd door `MAX_MEMBERS = 12`.
- **Camera en afbeelding:** Gebruikt uitsluitend de bestaande `lib/qrcode.js` en `lib/jsQR.js` (geen nieuwe bibliotheken). Camera stopt na een geldige scan, bij sluiten van het scanscherm, bij `visibilitychange` en bij `pagehide` (alle vier geverifieerd). Bij onbeschikbare camera verschijnt een nette fallbackmelding en werkt *"Of kies een afbeelding"*.
- **Validatie:** Verlopen (`expired`), beschadigde/ongeldige (`qrInvalid`), andere groep (`otherGroup`), onbekend of eerder nummer (`unrecognized`) en volle groep (`full`) wijzigen de opslag niet en tonen de juiste Nederlandse en Engelse meldingen.
- **Niet bouwen gerespecteerd:** Geen volledige iPhone-installatiewijzer (wel nette placeholder voor taak 3), geen confetti/feestvormgeving (taak 4) en geen link op afstand (besluit 14).

## Niet-blokkerende opmerkingen voor vervolgtaken

1. **Verharding — onbekende velden strippen (`index.html:214`, `314`, `319`, `325`):** Kopieer bij opslaan en lezen van leden en kringgegevens expliciet alleen `{id: m.id, alias: m.alias, sym: m.sym}` en `{sleutel: p.kring.sleutel, iv: p.kring.iv, data: p.kring.data}` in plaats van rauwe JSON-objecten uit een QR-code door te geven.
2. **Aandachtspunt voor de telefoontest (taak 3):** Op sommige mobiele browsers (vooral Android) kan het openen van de fotokiezer bij `<input id="image" type="file">` een `visibilitychange` (`document.hidden = true`) uitlokken, waardoor `hideSensitive()` het scanscherm sluit en `pending` wist voordat de gekozen afbeelding is verwerkt. Test dit expliciet op echte telefoons in `testen/TWEE-TELEFOONS.md`.
3. **QR-dichtheid op echte telefooncamera's:** Een normale uitnodiging is ~490 tekens (77 × 77 modules op foutcorrectie `L`), en bij maximale naamlengte (100 tekens) ~980 tekens (105 × 105 modules), mede doordat `encodeURIComponent(base64)` tekens als `+`, `/` en `=` opblaast. Controleer op echte camera's in taak 3/4 of deze dichtheid vlot scant (base64url zou de URL direct korter maken).
4. **Kleine UI-/randgevaldetails:**
   - `S.return` (`index.html:332`): gebruik `.replace('{naam}', () => returnName)` tegen `$&`-substitutie.
   - `<input id="image">` (`index.html:337`): reset `e.target.value = ''` na uitlezen zodat opnieuw kiezen van hetzelfde bestand ook `change` vuurt.
   - `A.erase` (`index.html:229`): zet ook `queuedHash = ''` voor volledige opschoning.
   - `hideSensitive` (`index.html:340`): roep ook `draw()` aan wanneer `st.s === 'backup'` en `bk` is ingetrokken, zodat geen dode downloadlink zichtbaar blijft.
   - `index.html:346`: `window.addEventListener('pagehide', wisReserve)` is dubbelop omdat `hideSensitive` op regel 342 al `wisReserve()` aanroept.
   - `L.nl`/`L.en`: vier sleutels (`busy`, `invalid`, `groupInvalid`, `members`) zijn nu ongebruikt als zichtbare tekst.
   - Op `S.scan` (`index.html:333`) gaat `Terug` naar `home` als je vanaf `group` op `Scan` klikte zonder open uitnodiging (`pending === null`), terwijl `hideSensitive()` bij `st.cur` terugkeert naar `group`.

## Uitgevoerde controles

- **Diff en statische controle:** `git show 48b74a9`, `git diff --check d053f0e..48b74a9`, JavaScript-syntaxiscontrole op `index.html` en `sw.js`, sleutelvergelijking `L.nl` vs. `L.en` (64/64 sleutels gelijk), controle van alle 13 `ASSETS` in `sw.js`, en QR-modulemeting met `lib/qrcode.js`.
- **Bestaande geautomatiseerde tests (headless Google Chrome):**
  - `testen/f3-2-scan.cjs` — geslaagd in alle 4 combinaties (`nl`/`en` × `390 × 844` / `1280 × 900`).
  - `testen/f3-1-eenvoud.cjs` — geslaagd in alle 4 combinaties (`nl`/`en` × `390 × 844` / `1280 × 900`).
- **Aanvullende beveiligings- en randgevaltests (headless Google Chrome + eigen HTTP-server):**
  - Direct openen van `/#i=...` zonder identiteit en bij vergrendelde opslag (onmiddellijke hash-wissing, 0 fragmentlekken in 56 HTTP-verzoeken en `Referer`-headers, verwerking direct na ontgrendelen).
  - XSS-payloads in `#i=...` (host/groep) en `#r=...` (lid): 0 uitvoeringen en 0 geïnjecteerde elementen.
  - Inspectie van `localStorage`, `sessionStorage`, cookies en de ontsleutelde `tafel-opslag-2`-toestand van profiel A en B.
  - Camerastop bij sluiten scanscherm en bij `visibilitychange`; terugcode gewist bij `visibilitychange`; auto-lock grenswaarde (geen vergrendeling bij 299 s, wel bij 300 s met schone DOM); `MAX_MEMBERS = 12` afgedwongen bij 13e lid.
