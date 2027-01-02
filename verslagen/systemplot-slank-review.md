# Beoordeling branch `codex/systemplot-slank` tegen `main`

**Oordeel: AFGEKEURD (herstel nodig vóór samenvoegen)**

Beoordelaar: agy  
Branch: `codex/systemplot-slank` (`0d8a579`, op appcommit `30671ac` + testcommit `b21abf8`) ten opzichte van `main` (`f29a505`, `Borg in de kerfstok (besluit 26)`)  
Opdracht: `opdrachten/systemplot-slank.md`  
Bouwverslag: `verslagen/systemplot-slank.md`

De grote architectuurstap uit besluiten 27 en 28 is netjes neergezet: de app opent direct in de scanner met `Laat zien`, `Open bericht` en `Mijn tafels`, toetreden werkt zonder terugcode, boekingen worden ondertekend met ECDSA en versleuteld met AES-GCM in een compact `#b=`-pakket, het geheime bericht ondersteunt bericht/afspraak/code rood in een onopvallende vaste envelop zonder link, XSS-escaping is doorlopend op orde en er gaat geen netwerkverkeer naar buiten.

Vóór samenvoegen naar `main` zijn er echter **drie concrete blokkades** (plus een belangrijk privacy-aandachtspunt in de boeking-QR-header en gaten in de herschreven testsuite):

1. **QR-capaciteit en scanbaarheid bij realistisch gebruik (punt 7):** Bij een volle tafel van 6 leden met gewone codenamen raakt een boeking-QR al vol bij ~50 tekens notitie (en een tegenboeking al bij ~10 tekens notitie), en een uitnodigings-QR met een `codeRedText` van 300–500 tekens wordt Versie 18–22 (705–972 tekens) en faalt zelfs in `jsQR` op een verliesloze schermafbeelding.
2. **Verwijderde leden keren terug bij `Bijwerken` en blokkeren volle tafels (`importBook`):** Na het verwijderen van een lid (`removeMember`) voegt `Bijwerken` (`syncQRs`) verwijderde leden uit historische `r.names` opnieuw toe aan `leden`; zodra de tafel weer 6 actieve leden heeft, faalt `Bijwerken` met `Deze groep heeft al 6 leden.`.
3. **`Verrekend` waarschuwt de verkeerde persoon boven borg (`bookSubmit`):** `checkOverDeposit` draait vóór de richtingswissel van `settled`, waardoor de schuldenaar die juist afbetaalt ten onrechte een borgwaarschuwing krijgt.

---

## Controle op de 8 aandachtspunten

### 1. Voldoet de code aan besluit 27 (scanner eerst) en besluit 28 (geheim bericht)? — **Grotendeels ja, met concrete gebreken in randgevallen**

- **Besluit 27 (scanner eerst & tonen/scannen aan tafel):**
  - `leeg()` (`index.html:226`), `leesToestand()` (`index.html:316`), eerste instellen (`id==='you'`, `index.html:368`) en ontgrendelen (`id==='unlock'`, `index.html:371`) openen allemaal direct in `st.s = 'scan'` met `startCamera()`.
  - `S.scan` (`index.html:594`) toont `<video id="camera">`, daaronder primair `Laat zien` (`showWhat`), secundair `Open bericht` (`openMessage`), en de kleine knop `Mijn tafels` (`ga('home')`).
  - De scanner herkent zelfstandig `#b=` (boeking / bijwerkreeks) en `#i=` (uitnodiging) zonder menu (`processCode`, `index.html:547-550`).
  - Meedoen gaat in één scan zonder terugcode: `S.return`, `returnKey`, `showName` en de terug-QR zijn verwijderd; `S.joined` toont alleen `Klaar` (`index.html:592`).
  - Tabblad `Huishoudboekje`, de losse bevestigingsknop (`confirmBook`), plakken van boekingen, de 2048-byte-envelop voor boekingen, de losse sleutelscan (`keysNeeded`), het aparte afspraakbriefje (`makeNote`/`S.note`) en `Lees iets geheims` zijn verwijderd.
  - **Knelpunten binnen besluit 27:**
    - `startCamera` (`index.html:537`) blijft na een boekingsscan op `st.s === 'scan'` en verwerkt zonder debounce/dedupe elk volgend videoframe dezelfde zichtbare QR opnieuw (decryptie + ECDSA-verificatie + toast opnieuw starten tot 60×/s).
    - `showBookURLs` (`index.html:737`) start ook bij één enkele boeking-QR (`urls.length === 1`) een `setInterval(..., 3500)` dat elke 3,5 s `draw()` aanroept en `1 / 1` toont.
    - `S.showWhat` (`index.html:754`) toont voor een ingelogde gebruiker zonder groepen alleen de kop `Welke tafel?` zonder lege-statusmelding of knop.
    - Zoals in het bouwverslag al benoemd, toont `Bijwerken` alle boekingen omdat een ontvangstinventaris offline ontbreekt; bovendien breekt één te grote v30-regel via `Promise.all` in `syncQRs` (`index.html:732`) de hele bijwerkreeks voor die groep.
- **Besluit 28 (geheim bericht):**
  - `S.message` (`index.html:339`) biedt in een groep `Geheim bericht` met drie soorten (`Bericht` max 500 tekens, `Afspraak` met plek/datum/tijd, `Code rood`). Bij keuze voor `Code rood` versleutelt de app direct (`change`-listener, `index.html:509`; op mobiel kost de `<select>` wel twee tikken i.p.v. een aparte één-tikknop).
  - `codeRedText` wordt per groep versleuteld opgeslagen (`kringPak`/`kringLees`, `index.html:268-283`) en bij ontvangst van `kind === 'red'` lokaal getoond (`readNote`, `index.html:479`). De betekenis van code rood reist dus niet mee in het geheime bericht zelf (`text: 'red'`).
  - Afzender-codenaam zit in de versleutelde payload (`sender: st.alias`) en wordt getoond als `<groep> · Van <naam>` (`A.readNote`, `index.html:516`).
  - Export via `Verstuur via…` (`navigator.share({text})`) en `Kopieer` bevat uitsluitend de vaste 2048-byte-envelop (2076 bytes / 2768 base64url-tekens), zonder URL, zonder `systemplot` en zonder zichtbare kop.
  - `Open bericht` (`A.openMessage`, `index.html:756`) leest bij de tik het klembord en valt terug op `#pasteBox`; onbekende berichten geven `Dit bericht is niet voor jouw tafels.`. Berichten worden nergens opgeslagen en bij navigatie/`visibilitychange` gewist (`clearMessage`).
  - **Kleine aandachtspunten binnen besluit 28:**
    - Als het klembord willekeurige andere tekst bevat (bijv. een link), plakt `A.openMessage` die direct in `#pasteBox` en toont meteen de fouttoast `Dit bericht is niet voor jouw tafels.`, waarna de gebruiker het tekstvak eerst moet leegmaken.
    - De oude token-extractor uit versie 30 (`text.match(/[A-Za-z0-9_-]{379,}/g)`) is weggevallen; een bericht dat met voorlooptekst of extra regeleindes wordt geplakt, wordt nu afgewezen.

### 2. Is er iets bewaard over wie wie uitnodigde, wie aanwezig was of wanneer? — **Nee (geen nieuwe sporen; bestaande kerfstokvelden ongewijzigd)**

- **Uitnodigen / meedoen:** `processCode` (`index.html:551-589`) slaat geen `invitedBy`, geen uitnodigingsrelatie en geen toetredingstijdstip op. `pendingList` (met `exp`) en `moment` (voor de photostrip) leven uitsluitend vluchtig in RAM en worden gewist bij `clearQR()` / `hideSensitive()` / herladen.
- **Bijwerken (`syncQRs` / `decodeBookQR`):** De reeksinformatie `r.sync` (`[seriesId, index, count]`) wordt door `checkBook`/`bookBody` (`index.html:653, 671`) gestript vóór opslag en wordt dus nooit bewaard. `scanSeries` leeft alleen in vluchtig RAM en wordt gewist door `clearQR()`.
- **Geheim bericht:** Geschreven en ontvangen berichten worden niet opgeslagen (`localStorage` blijft byte-voor-byte identiek, live geverifieerd) en bevatten geen tijdstip in de payload (alleen bij `Afspraak` de door de gebruiker ingevoerde datum/tijd in de tekst).
- **Bestaande kerfstokvelden (ongewijzigd uit versie 30):** Boekingen in `g.boek` bevatten nog steeds `date` (door gebruiker instelbare datum, standaard vandaag; bij tegenboeking de datum van vandaag), `maker` + `pub`/`sig` en `names` (een snapshot van alle bekende ledennamen bij de maker). Nieuw is dat `importBook` (`index.html:683`) `r.names` gebruikt om onbekende leden toe te voegen aan `leden`. Dat vormt geen aanwezigheids- of uitnodigingslog, maar veroorzaakt wel het hieronder beschreven probleem na lidverwijdering.
- **`codeRedText` en `fullCounted`:** `codeRedText` is alleen een tekst zonder auteur of tijdstip; `fullCounted` is ongewijzigd en eerder aanvaard (besluit 23).

### 3. Staat er iets van de gebruiker leesbaar buiten de versleutelde opslag? — **Lokaal nee; wél publieke sleutel en aantallen onversleuteld in de boeking-QR-header**

- **Lokale browseropslag (in orde):** Live geverifieerd in Chromium na aanmaken, meedoen, boeken, bijwerken, berichten en lid verwijderen:
  - `localStorage` bevat uitsluitend één sleutel: `tafel-opslag-2` met `{zout, iv, data}` (PBKDF2 600.000 iteraties + AES-GCM-256). Geen enkele alias, groepsnaam, `codeRedText`, boeking of bericht komt leesbaar voor.
  - `sessionStorage` en `document.cookie` zijn leeg.
  - Bij vergrendelen na 5 minuten op de achtergrond (`visibilitychange`, `index.html:744`) worden `opslagKey`, `zout`, `kringGegevens`, `queuedHash` en `st` uit het geheugen gewist.
  - De URL-fragmenten `#i=` en `#b=` worden direct bij laden en in `receiveHash` gewist via `history.replaceState` (`index.html:223, 741`).
- **Buiten de lokale opslag — in de nieuwe boeking-QR (`#b=...`, aandachtspunt):**
  - `encodeBookQR` (`index.html:715`) plaatst een **onversleutelde 168-byte header** direct in base64url achter `#b=`:
    - 1 byte versie (`1`)
    - 16 bytes `gid` (groeps-id — expliciet gevraagd door de opdracht)
    - 12 bytes `iv`
    - **65 bytes `pub`: de rauwe ongecomprimeerde P-256 publieke sleutel van de maker** (live bevestigd: `pubMatchesPlaintext: true`)
    - **64 bytes `sig`: de ECDSA-handtekening**
    - **10 bytes reeksinfo**: 6-byte serie-id + 2-byte `index` + **2-byte `count` (totaalaantal boekingen in de groep bij `Bijwerken`)**
  - Omdat een gebruiker **één ECDSA-sleutelpaar voor alle groepen** gebruikt (`st.key`), lekt `pub` in platte tekst een groep-overstijgende vaste identificatie. Een buitenstaander zonder groepssleutel die boeking-QR's ziet of fotografeert kan zien welke groeps-id's (`gid`) bij dezelfde persoon (`pub`) horen en hoeveel boekingen een groep heeft (`count`). Als `pub`, `sig` en reeksinfo binnen de AES-GCM-ciphertext zouden staan (met alleen versie + `gid` + `iv` in de header), is dit lek volledig weg.
- **Uitnodigings-QR (`#i=...`) en geheim bericht:** De uitnodigings-QR bevat net als in versie 30 bewust de hostnaam en groepssleutel voor direct toetreden. Het geheime bericht bevat **niets leesbaars** buiten de AES-GCM-envelop.

### 4. Doet de app zelf een verzoek, of komt de inhoud van een code in een verzoek terecht? — **Nee (in orde)**

- **Eigen verzoeken van de app:** Geen enkele `fetch()`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon`, externe font/script of betaallink in `index.html` of `sw.js`. De enige lokale bronnen zijn `manifest.json`, `icons/icon-192.png`, `fonts/*.woff2`, `lib/qrcode.js`, `lib/jsQR.js` en `sw.js`.
  - `transformBytes` (`index.html:712`) gebruikt `new Response(new Blob([bytes]).stream().pipeThrough(...))` puur lokaal in het geheugen voor `CompressionStream`/`DecompressionStream`, zonder netwerkverkeer.
  - `sw.js` (`sw.js:30-43`) bedient `fetch`-events uitsluitend uit de lokale cache zonder netwerkfallback.
  - Live bevestigd in Chromium: `networkRequests: []` tijdens de hele workflow.
- **Inhoud van codes in verzoeken:**
  - In-app scannen verwerkt QR-inhoud volledig lokaal met `jsQR`.
  - Bij scannen van `#i=...` of `#b=...` met de telefooncamera staat de hele lading achter `#` (URL-fragment). Browsers sturen URL-fragmenten nooit mee in HTTP-verzoeken naar een server; bovendien verwijdert `history.replaceState` de hash direct na inlezen.
  - Geheime berichten bevatten geen URL en worden uitsluitend als platte tekst via klembord of `navigator.share({text})` doorgegeven.

### 5. Kan een naam uit een QR-code als HTML worden uitgevoerd? — **Nee (in orde)**

- Alle HTML-interpolaties van onvertrouwde gegevens uit uitnodigings-QR's (`host.alias`, `host.sym`, `g.naam`, `g.sym`, `g.codeRedText`, `g.afspraak.*`), boeking-QR's (`r.names`, `r.unit`, `r.memo`, `r.date`) en geheime berichten (`sender`, `message`) zijn gecontroleerd:
  - Elke template-interpolatie gebruikt `esc(...)` (`&`, `<`, `>`, `"`, `'` → numerieke HTML-entiteiten) in `S.home`, `S.group`, `S.invited`, `S.showWhat`, `S.ledger`, `S.book`, `photostrip`, `memberSelect`, `memberStatusHtml`, `settlementHtml`, `askConfirm`, `chooseAppointment` en `chooseMembers`.
  - `A.readNote` (`index.html:516`), `toast` (`index.html:301`) en `#scan-status` voor fout-/voortgangsteksten gebruiken `.textContent`.
  - `r.category` en `r.type` worden tegen vaste lijsten gevalideerd in `checkBook`; `gid` wordt gevalideerd met `/^g-[a-f0-9]{32}$/`.
- **Live geverifieerd in Chromium** met XSS-payloads (`<img src=x onerror="window.__xss=1">`, `"><svg onload="window.__xss=2">`, `</textarea><img src=x onerror="window.__xss=3">`, `<script>window.__xss=4</script>Bob`) via zowel een uitnodigings-QR als een boeking-QR en een geheim bericht, langs `invited`, `group`, `home`, `showWhat`, `ledger`, `book`, `message`, `messageRead` en de verwijderdialoog: `window.__xss === null` en `0` geïnjecteerde elementen overal.
- Klein detail (geen XSS): in `bookSubmit` (`index.html:705`) gebruikt `.replace('{naam}', memberName(memberId))` een string i.p.v. `() => ...`, waardoor `$`-patronen in een naam (zoals `$&`) worden geïnterpreteerd voordat `esc()` in `askConfirm` draait.

### 6. Belooft een tekst meer dan de code doet? — **Ja, enkele aandachtspunten**

1. **`removeQuestion` (`index.html:100` / `161`) — `"{naam} houdt wat al op zijn telefoon staat, maar krijgt niets nieuws meer."`:** Door de fout in `importBook` (`index.html:683`) krijgt `{naam}` inderdaad geen nieuwe berichten/boekingen meer (de sleutel roteert), maar bij een latere `Bijwerken`-scan verschijnt `{naam}` wel opnieuw in de ledenlijst van de overgebleven leden.
2. **`overDeposit` (`index.html:644`) — `"{naam} staat dan {bedrag} boven zijn borg."`:** Bij `Verrekend` (`settled`) verschijnt deze melding voor de **verkeerde persoon** — juist degene die schuld aflost (`from`) krijgt te horen dat hij boven zijn borg uitkomt (`index.html:705-706`).
3. **`onlyTable` (`index.html:752`) — `"Alleen jullie tafel kan dit lezen."`:** Deze zin staat letterlijk in de opdracht en klopt voor de *inhoud*, maar vervangt de eerdere waarschuwingen uit versie 30 (`exportNotice` uit besluit 20 en `noteExplain`: *"De app waarmee je het stuurt, ziet wel naar wie."*). Op apparaten zonder `navigator.share` wordt zelfs `shareHelp` niet getoond; een gebruiker ziet dan geen enkele herinnering meer dat de verstuur-app de ontvanger/metadata ziet.
4. **`points[2]` (`index.html:757`) — `"Nieuws reist mee met de boeking-QR’s die je scant."`:** Boekingen en nieuwe lidnamen reizen mee, maar `codeRedText`, sleutelvernieuwingen/verwijderingen en lid-emoji's reizen **niet** mee met boeking-QR's.
5. **`depositNotice` (besluit 26) verdwenen uit de UI:** `"Systemplot bewaart geen geld. Spreek samen af waar de borg ligt."` staat nog in `bookText`, maar wordt nergens meer getoond op `S.book` of `S.ledger` (op `S.book` staat ook `moneyNotice` niet).
6. **`tableLimit` (`index.html:227`) — `"Zes is genoeg. Iedereen heeft iedereen gezien."`:** Ongewijzigd uit versie 28; blijft een motto dat niet technisch wordt afgedwongen (en met het vervallen van de terugcode en het overnemen van namen uit `r.names` nog minder direct gekoppeld is aan wederzijds scannen).
7. **Kleine tekstfout bij `Afspraak`:** Lege `Plek` in `Geheim bericht → Afspraak` toont `t('messageEmpty')` = `"Schrijf eerst een boodschap."` (`index.html:506`).

### 7. Is de QR-code nog goed te scannen? — **Nee, blokkerende problemen bij 6 leden en bij lange `codeRedText`**

Live gemeten op een viewport van **390×844** (`.qr svg` is 326 CSS-px breed, `createSvgTag({cellSize:4, margin:24})` geeft 6 modules stille zone per zijde, foutcorrectie `'L'`):

| QR-scenario | URL-lengte | QR-versie | Modules | px / module (390 px) | `jsQR` op schermafbeelding |
|---|---:|---:|---:|---:|---|
| Boeking-QR (2 leden, lege notitie) | 453 | 14 | 73×73 | 3,84 px | **Geslaagd** |
| Boeking-QR (2 leden, 12-tekennotitie) | 464 | 15 | 77×77 | 3,66 px | **Geslaagd** |
| Boeking-QR (6 leden, lege notitie) | 566 | 16 | 81×81 | 3,51 px | Geslaagd (krap) |
| Boeking-QR (6 leden, 25-tekennotitie) | 590 | 17 | 85×85 | 3,36 px | Geslaagd (krap) |
| **Boeking-QR (6 leden, 54-tekennotitie)** | **617** | — | — | — | **GEWEIGERD (`qrTooLarge`)** |
| **Tegenboeking (6 leden, 5-tekennotitie `"Brood"`)** | **592** | 17 | 85×85 | 3,36 px | Op 7 tekens van afwijzing |
| Uitnodiging-QR (`codeRedText` = 0 tekens) | 305 | 11 | 61×61 | 4,47 px | **Geslaagd** |
| Uitnodiging-QR (`codeRedText` = 200 tekens) | 572 | 16 | 81×81 | 3,51 px | **Geslaagd** |
| **Uitnodiging-QR (`codeRedText` = 300 tekens)** | **705** | **18** | **89×89** | **3,23 px** | **GEFAALD (`false`)** |
| **Uitnodiging-QR (`codeRedText` = 500 tekens)** | **972** | **22** | **105×105** | **2,79 px** | **GEFAALD (`false`)** |

**Bevindingen:**
- **Boeking-QR zit bij 6 leden direct tegen het plafond aan:** Het bouwverslag beschrijft de 600-tekengrens als een "uiterste geval" van maximale veldlengtes, maar in een **normale volle groep van 6 leden** (`Zeewind`, `Maanlicht`, `Bosuil`, `Klaproos`, `Steenbok`, `Zonnewende`) past een gewone notitie van 54 tekens (terwijl `#memo` 200 tekens toestaat) al niet meer, en kan een bestaande boeking met een notitie van ~15 tekens al niet meer worden tegengeboekt (`reverse` voegt 22 tekens toe).
- **Onnodige ballast in `encodeBookQR` (`index.html:714-722`):**
  1. De publieke P-256-sleutel wordt als **65 bytes ongecomprimeerd** opgeslagen i.p.v. **33 bytes gecomprimeerd** (+43 base64url-tekens verloren, terwijl de opdracht expliciet compressed noemt).
  2. `bookSubmit` stopt altijd **alle 6 groepsleden** in `r.names` (ook voor een borg van 1 lid of schuld tussen 2 leden), en `compactBook` serialiseert alle base64-id's als JSON-strings.
  3. Zelfs met `url < 600` komt een 6-leden-QR op **Versie 16–17 (81×81 tot 85×85 modules, 3,36–3,51 px/module)** bij foutcorrectie `'L'` (7% herstel). Op een fysieke telefooncamera met schittering of lichte beweging is Versie 17 met EC `'L'` kwetsbaar; ook gebruikt `createSvgTag` `margin: 24` (6 modules rondom i.p.v. de standaard 4 modules), wat onnodig ruimte kost.
- **Uitnodigings-QR breekt bij lange `codeRedText`:** `#codeRedText` staat `maxlength="500"` toe en gaat ongecomprimeerd in `kringPak` mee in de uitnodigings-QR (`A.invite`, `index.html:600`). Vanaf 300 tekens wordt de QR onscanbaar voor `jsQR` zelf.

### 8. Zijn de tests compleet voor de 12 scenario's uit de opdracht? — **Grotendeels voor de 12 kernscenario's, maar met duidelijke hiaten en weggevallen regressiedekking**

`testen/systemplot-slank.cjs` slaagt op NL/EN en 390×844 / 1280×900 (inclusief echte service-worker- en offlinecontrole), maar controle op de 12 punten toont gaten:

| # | Scenario uit opdracht | Dekking in `testen/systemplot-slank.cjs` | Hiaat |
|---|---|---|---|
| 1 | App opent in scanner met twee knoppen | Gedekt (`:20`, `:117`) | Klikpad `Laat zien` → `Welke tafel?` → reeks vanaf startscherm niet getest (alleen `A.showCurrent()`). |
| 2 | Meedoen met één scan, zonder terugcode | Gedekt voor bestaande gebruikers (`:26-34`) | **Niet getest:** gloednieuwe gebruiker zonder account die rechtstreeks vanaf de scanner een uitnodiging scant (`S.invited`). |
| 3 | Boeking-QR < 600 tekens en gescand | Gedekt voor 2–3 leden met lege/korte notitie (`:40`) | **Niet getest** met een volle tafel van 6 leden en realistische notitie of tegenboeking (had blokkade 1 direct gevonden). |
| 4 | Boeking bij beide, saldi kloppen | Gedekt (`:41-46`) | Controleert alleen `bookBalances(...)` in JS, niet de gerenderde saldi/geschiedenis in `S.ledger`. |
| 5 | Ongeldige handtekening geweigerd | Goed gedekt (`:41`, `:49-51`: ciphertext, ECDSA-bitflip, eigen-id-spoofing) | — |
| 6 | Bijwerken met 7 boekingen | Gedekt (`:53-59`, inclusief husselen, dubbele scan, 3,5 s wissel) | Tussenstand (`3 / 7`) niet geassert; **niet getest na lidverwijdering** (had de terugkeerbug gevonden). |
| 7 | Borg, verrekend en eenheden zoals v30 | Gedeeltelijk gedekt (`:60-66`) | **`overDeposit`-waarschuwing** (had de `settled`-bug gevonden), **`finalSettlement` (`Eindafrekening`)** en **categorie-keuze** worden niet getest. |
| 8 | Bericht, afspraak, code rood, juiste groep, codenaam | Grotendeels gedekt (`:74-90`) | Controleert niet of de **groepsnaam** in `#messageHeading` staat en test niet met **meerdere groepen** bij ontvanger `b` of de juiste groep wordt gekozen. |
| 9 | Geen link, geen `systemplot`, vaste lengte | Goed gedekt (`:85, :89`) | — |
| 10 | Vreemde groep: nette melding | Goed gedekt (`:90`) | — |
| 11 | Bestaande v30-groepen en kerfstokregels blijven | Grotendeels gedekt (`:95-100`) | **Niet getest:** migratie van 7–12 leden uit v27/v30, lezen van een v30-geheim bericht, en UI-herstel via `#restore`-formulier. |
| 12 | Overige tests bijgewerkt en groen; NL/EN, 390/1280 | **Zwak punt:** alle 14 bestaande `testen/*.cjs` zijn gestript tot 3-regelige wrappers rond 5 subsets van `systemplot-slank.cjs` (-1.045 regels). | Daardoor zijn waardevolle, nog steeds geldige regressietests vervallen: XSS op QR-namen, `localStorage`-lekkagecontrole, lege stoelen (`.empty-seat`) & `Zaadje`-sticker, confetti/photostrip, `renewGroupKey`/`oldKey`/`twoKeys`/`chooseMembers`, `erase`, en tweerichtings-NL/EN-pariteit (`en -> nl`). |

---

## Overige bevindingen

1. **Blokkade — `importBook` zet verwijderde leden terug en blokkeert `Bijwerken` bij 6 leden (`index.html:682-683`):**
   - Na `A.removeMember(C)` stijgt `g.seq` naar `1` met een nieuwe groepssleutel, terwijl `g.boek` de historische `seq = 0`-regels met C in `r.names` behoudt.
   - Wanneer A daarna `Bijwerken` toont (`syncQRs`), scant B de historische `seq = 0`-regel en voegt `importBook` C onvoorwaardelijk weer toe aan `st.k[gid].leden` (live bevestigd: `['Bob', 'Alice']` → `['Bob', 'Alice', 'Charlie']`).
   - Zodra B een volle tafel van 6 actieve leden heeft (`[Bob, Alice, D, E, F, G]`), werpt `importBook` `Error('full')` (`Deze groep heeft al 6 leden.`) en wordt de historische regel geweigerd (`fullSyncBookLen: 0`).
   - Oplossing: voeg alleen leden toe uit `r.names` voor regels van de huidige sleutelgeneratie (`r.seq === g.seq`) — en idealiter alleen `r.maker` (met `r.pub`) of leden van huidige regels, niet verwijderde leden uit oudere `r.seq < g.seq`.
2. **Blokkade — `bookSubmit` controleert borg vóór de richtingswissel van `settled` (`index.html:704-706`):**
   - Bij `id === 'settled'` kiest de gebruiker `Van = schuldenaar`, `Aan = schuldeiser`. Omdat `checkOverDeposit` vóór `if(id==='settled')` loopt, krijgt de schuldenaar die zijn schuld aflost een foutieve waarschuwing `"Debtor staat dan € 10,00 boven zijn borg."` (live bevestigd).
   - Oplossing: voer de swap van `settled` eerst uit (of sla `checkOverDeposit` over/pas op de juiste nieuwe schuldenaar toe nadat de richting vaststaat).
3. **Regressie in `S.ledger`-geschiedenis (`index.html:698`):**
   - Boekingskaarten tonen niet langer wie betaalde, wie borg inlegde of wie aan wie schuldig is; `verrekend` wordt getoond als `Schuld` zonder richting; `borg`, `schuld` en `verrekend` tonen altijd `· geld`.
4. **Verlies van emoji bij nieuwkomers via boeking-QR (`index.html:683`):**
   - Nieuwkomers die via `importBook` worden toegevoegd krijgen altijd `sym: '🌱'` in plaats van hun eigen gekozen emoji (live bevestigd: `bobEmojiAtAlice: '🌱'` i.p.v. `'🐻'`).
5. **Geen synchronisatie van `codeRedText` na toetreden:**
   - Wijzigen van `codeRedText` op de groepspagina bereikt bestaande leden nooit via boeking-QR's; bovendien overschrijft een uitnodigings-QR met lege `codeRedText` bij opnieuw scannen de lokale waarde.
6. **Dode code / ongebruikte teksten:**
   - `else if(id==='appointment')` (`index.html:378`) is dode code (het formulier bestaat niet meer); in `L.nl`/`L.en` staan tientallen ongebruikte sleutels uit versie 30; `S.showQRs` mist een `wakeLock` voor lange bijwerkreeksen.
7. **Versie- en releasehygiëne (in orde):**
   - `VERSION=31` in `index.html:97`, `VERSION = '31'` in `sw.js:2`, alle 16 `ASSETS` bestaan, `git diff --check f29a505..codex/systemplot-slank` is schoon, geen sleutels of testgegevens gecommit.

---

## Uitgevoerde verificatie

- Volledige diff-inspectie van `f29a505..codex/systemplot-slank` (alle 21 gewijzigde bestanden, `git diff --check` schoon).
- `SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer node testen/systemplot-slank.cjs`: **PASS** (`nl`/`en`, `390×844`/`1280×900`, en offline/update-controle).
- Aanvullende gerichte verificaties in Chromium (390×844):
  - NL/EN-sleutelpariteit in beide richtingen: 189/189 sleutels gelijk, 0 ontbrekend.
  - Opslag- en netwerkcontrole: alleen `tafel-opslag-2` (`{zout, iv, data}`), geen leesbare gebruikersdata, `sessionStorage`/cookies leeg, `networkRequests: []`.
  - Ruwe inspectie van `#b=`-header: bevestigt 168-byte onversleutelde header met `gid`, 65-byte `pub`, 64-byte `sig` en 10-byte reeksinfo.
  - QR-metingen en `jsQR`-scantests op echte `.qr`-screenshots: 6-leden-boeking met 54-tekennotitie faalt met `qrTooLarge` (617 tekens); uitnodigings-QR met 300/500 tekens `codeRedText` (705/972 tekens) faalt in `jsQR`.
  - XSS-test via uitnodigings-QR, boeking-QR en geheim bericht over alle schermen en dialogen: `0` uitvoeringen / geïnjecteerde tags.
  - Reproductie van `removeMember` + `syncQRs` (Charlie keert terug in `leden`; bij 6 actieve leden faalt sync met `Deze groep heeft al 6 leden.`) en van `settled` + `overDeposit` (foutieve waarschuwing op betalende schuldenaar).

---

## Aanbevolen herstel vóór samenvoegen

1. **Maak de boeking-QR echt compact én sluit het publieke-sleutellek in de header:**
   - Versleutel `pub` (liefst **33 bytes compressed** i.p.v. 65 bytes), `sig` en reeksinfo *binnen* AES-GCM zodat alleen versie + `gid` (16 bytes) + `iv` (12 bytes) onversleuteld in `#b=` staan.
   - Verklein de payload voor een volle tafel van 6 leden (bijv. binaire velden of alleen betrokken leden in `r.names`, en `margin: 16` i.p.v. `24` in `createSvgTag`), zodat een 6-leden-boeking met realistische notitie (en een tegenboeking daarvan) ruim onder 600 tekens en op een lager QR-versienummer blijft.
   - Laat `syncQRs` een eventueel te grote oude v30-regel netjes overslaan met melding i.p.v. de hele reeks met `Promise.all` te laten falen.
2. **Begrens of comprimeer `codeRedText` in de uitnodigings-QR:**
   - Zorg dat een uitnodigings-QR met maximale `codeRedText` scanbaar blijft voor `jsQR` op 390 px (bijv. kortere limiet op `codeRedText`, compressie van `kringPak`, of een duidelijke lengtegrens die scanbaarheid garandeert).
3. **Los de `removeMember` + `syncQRs`-bug in `importBook` op:**
   - Voeg via `importBook` geen verwijderde leden uit oudere sleutelgeneraties (`r.seq < g.seq`) opnieuw toe aan `st.k[gid].leden` en laat historische regels in een volle tafel (6 leden) niet stuklopen op `MAX_MEMBERS`.
4. **Fix `checkOverDeposit` bij `settled` (`bookSubmit`):**
   - Voer de swap voor `settled` uit vóór de borgcontrole (of controleer alleen wanneer iemands schuld daadwerkelijk toeneemt).
5. **Werk de scanner- en QR-UX bij:**
   - Dedupliceer herhaalde identieke QR-scans in `startCamera` (voorkom 60×/s herverwerken en toast-spam).
   - Start geen 3,5-seconden-`setInterval` en toon geen `1 / 1` wanneer `showBookURLs` maar één QR toont; voeg optioneel `wakeLock` toe voor `showQRs`.
   - Herstel leesbare partijen/richting in `S.ledger`-geschiedenis en de `depositNotice` uit besluit 26.
6. **Herstel de ontbrekende regressietests in `testen/systemplot-slank.cjs`:**
   - Voeg assertions toe voor: 6-leden-boeking + tegenboeking < 600 tekens, uitnodigings-QR met maximale `codeRedText`, `removeMember` gevolgd door `Bijwerken` (ook bij 6 actieve leden), `overDeposit` bij zowel `debt` als `settled`, `finalSettlement`, eerste toetreding via `S.invited`, XSS via QR-namen, `localStorage`-lekkagecontrole, v27-migratie met 7–12 leden en tweerichtings-NL/EN-pariteit.
