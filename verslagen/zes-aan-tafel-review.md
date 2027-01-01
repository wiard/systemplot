# Beoordeling branch `codex/zes-aan-tafel` tegen `main`

**Oordeel: AFGEKEURD (herstel nodig vóór samenvoegen)**

Beoordelaar: agy  
Branch: `codex/zes-aan-tafel` (`7e74cd9`, `Voeg zes stoelen en lokaal stickerboek toe`) ten opzichte van `main` (`600994e`, `Opdracht zes aan tafel`)  
Opdracht: `opdrachten/zes-aan-tafel.md`  
Bouwverslag: `verslagen/zes-aan-tafel.md`

De kernfunctionaliteit (limiet 6, zes vaste stoelposities met lege plaatsen, verdwijnen/terugkeren van `Nodig uit`, confetti bij vol, lokaal stickerboek en geen onversleutelde gebruikersdata buiten `tafel-opslag-2`) werkt schoon en slaagt in alle uitgevoerde tests. Vóór samenvoegen naar `main` zijn er echter **twee concrete blokkades** (ontbrekende `sw.js`-versieophoging en het per-groep opslaan van `fullCounted`) plus een **migratierisico** voor bestaande groepen met 7–12 leden.

---

## Controle op de 8 aandachtspunten

### 1. Is er iets bewaard over uit welke groep een zaadje of nieuwe groep kwam? — **Gedeeltelijk (aandachtspunt / blokkade op `fullCounted`)**

- **Nieuwe groep:** Nee. De knop `Begin een nieuwe tafel` (`index.html:333`) roept uitsluitend `ga('make')` aan zonder groeps-id mee te geven. Bij het aanmaken van een nieuwe groep (`#make`, `index.html:371`) krijgt `st.k[gid]` alleen `{kring, leden:[member()]}` — er wordt geen oudergroep, herkomstverwijzing, stamboom of tijdstip opgeslagen.
- **Zaadje / volle tafel (`fullCounted`):** `st.seed` zelf is slechts een losse boolean (`true`/`false`) zonder groeps-id, en er gaat niets over `seed`, `tablesStarted`, `tablesFull` of `fullCounted` mee in QR-pakketten (`encode` / `kringPak`, geverifieerd: `wireKeys: ['g','e','n','h','k']`, `groupKeys: ['naam','sym','seq','afspraak','boek','boekSleutels']`).  
  **Maar** `markFull` (`index.html:228`) zet wél een permanente vlag `fullCounted: true` op het specifieke groepsobject `st.k[gid]`. Die vlag wordt versleuteld opgeslagen in `tafel-opslag-2`, meegenomen in reservekopieën, genormaliseerd in `leesToestand` (`index.html:314`) en via `{...k, ...}` expliciet behouden na lid verwijderen (`A.removeMember`, `index.html:648`) en sleutelvernieuwing (`A.renewGroupKey`, `index.html:658`).
  - **Gevolg 1:** Wanneer `st.tablesFull === 1` en `st.seed === true`, wijst `st.k[gid].fullCounted === true` in de lokale opslag (en in reservekopieën) direct aan **uit welke groep** het zaadje / de volle tafel kwam.
  - **Gevolg 2:** Als daarna een lid wordt verwijderd of de sleutel wordt vernieuwd, heeft die groep minder dan 6 leden maar nog steeds `fullCounted: true`. Daarmee staat lokaal een historisch spoor vast dat deze groep eerder vol was en dat er een verwijdering of sleutelvernieuwing plaatsvond (spanning met besluit 9 en besluit 18).
  - **Overweging:** `fullCounted` voorkomt dat één groep na verwijderen + opnieuw aanvullen twee keer telt in `tablesFull`. Als de eigenaar dat belangrijker vindt dan strikte onherleidbaarheid van welke tafel ooit vol was, is een expliciet akkoord nodig; anders moet `fullCounted` niet per groep worden bewaard (of bij verwijderen/sleutelvernieuwing worden gewist, al telt opnieuw vollopen dan opnieuw mee).

### 2. Staat er iets van de gebruiker leesbaar buiten de versleutelde opslag? — **Nee (in orde)**

- `localStorage` bevat na aanmaken, vullen tot 6, verwijderen en openen van Instellingen nog altijd uitsluitend één sleutel: `tafel-opslag-2`, met enkel `{zout, iv, data}` (PBKDF2 600.000 iteraties + AES-GCM-256).
- Live geverifieerd in Chromium: geen enkele nieuwe waarde of gebruikersgegeven (`alias`, groepsnaam, `tablesStarted`, `tablesFull`, `seed`, `fullCounted`, `Zaadje`) komt leesbaar voor in `localStorage`.
- `sessionStorage` en cookies blijven leeg; geen netwerkverzoeken; geen fragment- of URL-lekkage; geen extra velden in uitnodigings- of retour-QR's.
- Reservekopieën versleutelen `JSON.stringify(st)` volledig mee.
- Bij vergrendelen (`st = leeg()`, `s: 'lock'`) worden de tellers en sticker niet getoond; ze staan uitsluitend in de DOM van `Instellingen` zolang de app ontgrendeld is.

### 3. Is `MAX_MEMBERS` nu 6? — **Ja, met migratierisico in `leesToestand`**

- `index.html:415`: `const MAX_MEMBERS = 6, QR_TTL=300000, LOCK_AFTER=300000;`
- `L.nl.full` (`index.html:101`): `"Deze groep heeft al 6 leden."` (was 12).
- `L.en.full` (`index.html:162`): `"This group already has 6 members."` (was 12).
- Alle nieuwe en bestaande controles gebruiken `MAX_MEMBERS` (`markFull`, `leesToestand`, `S.group`, `processCode` voor `i` en `r`, `A.invite`).
- **Migratierisico:** In `leesToestand` (`index.html:314`) staat `if(!Array.isArray(leden)||leden.length>MAX_MEMBERS||...)throw Error('members')`. Een bestaande gebruiker of reservekopie uit versie 27 met een groep van 7–12 leden krijgt bij ontgrendelen `ERR:members` (live bevestigd) en ziet de algemene foutmelding `"Dit is niet gelukt. Controleer je code en probeer opnieuw."`, waardoor de opslag volledig ontoegankelijk wordt. Opvallend: `S.group` (`leden.slice(0, MAX_MEMBERS)`) en `checkBook` (`r.parts.length > 12`, `Object.keys(r.names).length > 14`, `index.html:691`) laten oude grotere groepen/boekregels nog wel toe, maar `leesToestand` blokkeert ze al bij het ontgrendelen.

### 4. Zijn de zes stoelen zichtbaar met lege plaatsen? — **Ja (in orde)**

- `S.group` (`index.html:333`) rendert binnen `.members` (2-koloms grid rond de gestippelde tafelcirkel) altijd precies 6 kaarten: `leden.slice(0, MAX_MEMBERS)` als `.card.sticker` met emoji en codenaam, aangevuld met `Math.max(0, MAX_MEMBERS - leden.length)` lege stoelen `<div class="card empty-seat" aria-hidden="true"></div>`.
- CSS (`index.html:50-51`): `.members .card` heeft `min-height: 110px; min-width: 0; overflow-wrap: anywhere`; `.members .empty-seat` heeft `border: 3px dashed var(--ink); background: transparent; box-shadow: none` en geen tekst.
- Visueel gecontroleerd op screenshots (390 px, 1 gevuld + 5 leeg en 6 gevuld + 0 leeg): duidelijk herkenbare zes plaatsen, geen horizontaal scrollen.

### 5. Verdwijnt uitnodigen bij 6 leden? — **Ja (in orde)**

- In `S.group` (`index.html:333`):
  ```js
  ${leden.length>=MAX_MEMBERS?`<p>${t('tableFull')}</p>${button('newTable','ga','make','pri')}`:button('invite','invite','', 'pri')}
  ```
- Bij 6 leden verdwijnt `[data-a="invite"]` (`Nodig uit` / `Invite`) en verschijnen `Deze tafel is vol. Begin een nieuwe.` / `This table is full. Start a new one.` en de primaire knop `Begin een nieuwe tafel` / `Start a new table` (`data-a="ga" data-v="make"`).
- `A.invite` (`index.html:628`) controleert daarnaast zelf ook op `>= MAX_MEMBERS` en toont `t('full')`.
- Na het verwijderen van een lid (`A.removeMember`) daalt `leden.length` naar 5, verschijnt 1 lege stoel en keert de knop `Nodig uit` terug (geverifieerd door `testen/zes-aan-tafel.cjs`).

### 6. Toont confetti bij vol? — **Ja (in orde, met kleine UI-kanttekening)**

- Zowel bij het ontvangen van het 6e lid via een uitnodigingsscan (`i`, `index.html:602,607`) als via een terug-QR (`r`, `index.html:614`) roept de code `const tableFilled = markFull(next)` aan en daarna `celebrate(tableFilled ? 'seed' : ...)`.
- `celebrate('seed')` (`index.html:324`) opent de `.party`-overlay met juichende spin, 28 `.confetti`-elementen en de kop `Zaadje` / `Seed`.
- Kleine kanttekening: in de `r`-route (`index.html:614`) volgt direct na `celebrate(...)` nog `toast(t('connected'))`, waardoor de toast `"De draad zit vast!"` (z-index 20) over de overlay/knop heen blijft liggen (ook zichtbaar in `/tmp/zes-nl-390-vol.png`). Dit was al bestaand gedrag in de `r`-route, maar valt nu extra op boven de `seed`-viering en de volle-tafelknop.
- Als een tafel na verwijderen opnieuw naar 6 groeit, blijft `fullCounted` `true`; `celebrate` draait nog steeds confetti (met `connected`/`joined`), zonder opnieuw `seed` te tonen of `tablesFull` op te hogen.

### 7. Is er een stickerboek dat alleen lokale tellers bijhoudt? — **Ja (in orde, zie punt 1 voor `fullCounted`)**

- In `S.settings` (`index.html:337`) staat bovenaan `<h2>Stickers</h2>` met:
  - `Tafels begonnen` / `Tables started` (`st.tablesStarted || 0`, verhoogd bij `#make`)
  - `Tafels vol` / `Tables full` (`st.tablesFull || 0`, verhoogd bij eerste keer vol raken in `markFull`)
  - `<div class="card seed-badge">🌱 Zaadje</div>` / `🌱 Seed` zodra `st.seed === true`.
- Alle tellers en de sticker zijn strikt lokaal (geen netwerk, geen QR-uitwisseling, geen teller over andere telefoons heen), overleven herladen en reservekopieën, en worden gereset bij `Alles wissen`.
- Het zaadje geeft geen rechten en blokkeert niets: elke gebruiker kan altijd een nieuwe groep beginnen.

### 8. Belooft een tekst meer dan de code doet? — **Aandachtspunten op `tableLimit`, `tableFull` en ontbrekende `sw.js`-update**

- **`tableLimit`: `"Zes is genoeg. Iedereen heeft iedereen gezien."` / `"Six is enough. Everyone has seen everyone."`** (`index.html:225`)  
  Deze tekst wordt letterlijk voorgeschreven door `opdrachten/zes-aan-tafel.md`, maar **als letterlijke uitspraak belooft hij meer dan de code controleert**:
  1. De zin staat altijd onder de tafel, ook wanneer er nog maar 1 lid is en 5 stoelen leeg zijn.
  2. De code controleert niet of alle zes leden elkaar onderling hebben gescand. Als één host vijf anderen uitnodigt (sterstructuur), is de tafel bij de host vol zonder dat die vijf elkaar ooit hebben gescand of gezien.  
  Als ontwerp-motto voor de limiet van 6 is het verdedigbaar, maar het is geen technisch afgedwongen garantie.
- **`tableFull`: `"Deze tafel is vol. Begin een nieuwe."` / `"This table is full. Start a new one."`** (`index.html:225`)  
  De app weet alleen hoeveel leden **deze telefoon** kent (`st.k[st.cur].leden.length`). Een groepslid dat pas 2 mensen heeft gescand, ziet dezelfde groep nog als niet-vol en kan nog steeds uitnodigen. Dit is inherent aan het offline ontwerp zonder server (en in lijn met `points[2]`: `"Je telefoon weet alleen wat hij zelf heeft gescand."`).
- **Gebruik van het woord `"tafel"` / `"table"` vs. besluit 13:** Besluit 13 stelt dat `"Tafel"` verdwijnt uit alles wat de gebruiker ziet, maar `opdrachten/zes-aan-tafel.md` herintroduceert bewust de tafel-metafoor (`Deze tafel is vol`, `Begin een nieuwe tafel`, `Tafels begonnen`, `Tafels vol`). Codex volgt daarin de opdracht.
- **Overige nieuwe teksten (`newTable`, `seed`, `stickers`, `tablesStarted`, `tablesFull`, `full`):** Kloppen met wat de code doet. (Kleine nuance: `Tafels begonnen` en `Tafels vol` tellen pas vanaf deze versie, niet met terugwerkende kracht voor bestaande groepen.)
- **Updatebelofte buiten UI-teksten (`sw.js`):** `sw.js` is in de diff **niet** gewijzigd (`VERSION` staat nog op `'27'`). Omdat `sw.js` strikt cache-first werkt zonder netwerkfallback, krijgen bestaande offline PWA-gebruikers deze nieuwe `index.html` zonder ophoging naar `'28'` **niet** via de updatebalk aangeboden. (Op het moment van vertakken vanaf `600994e` stond `VERSION naar 28` nog niet in `opdrachten/zes-aan-tafel.md`, maar in de actuele lokale opdracht én in `sw.js:1` staat wel dat `VERSION` bij elke release omhoog moet.)

---

## Overige bevindingen

1. **`sw.js` niet opgehoogd naar `VERSION = '28'` (blokkerend voor release):** Zie punt 8. Ook staat in `index.html:337` de appversie nog op `0.1.4` (ongewijzigd sinds eerdere taken; controleer of die gelijk mee moet).
2. **`Object.keys(st.k[gid])` verandert na herladen:** Bij aanmaak heeft een groep `['kring', 'leden']`; na `leesToestand` krijgt elke groep een extra sleutel `fullCounted: false` of `true`. Bestaande tests (`f3-7a-verwijderen.cjs`, `f3-7b-briefje.cjs`) controleren `Object.keys(st.k[st.cur]).sort()` alleen vóór herladen en slagen daarom nu wel, maar de vorm is niet consistent vóór en na opslaan/herladen.
3. **Kleine CSS-detail `.seed-badge`:** `index.html:52` zet `.seed-badge{display:inline-block}`, maar `.card` (`index.html:29`) zet `width:100%`, waardoor `inline-block` de badge niet smaller maakt. Visueel ziet de volle breedte er op 390 px overigens prima uit.
4. **Geen ongevraagde wijzigingen of netwerkverkeer:** De diff (`10 files changed, 127 insertions(+), 33 deletions(-)`) is klein, schoon (`git diff --check` zonder fouten) en voegt geen externe afhankelijkheden toe.

---

## Uitgevoerde verificatie

- `git diff main...codex/zes-aan-tafel` volledig nagelopen; `git diff --check main..codex/zes-aan-tafel`: schoon.
- Syntaxis- en sleutelpariteitscontrole op `index.html` (`codex/zes-aan-tafel`): `Syntax OK`, `NL/EN parity OK: 124 keys`.
- Geautomatiseerde tests uitgevoerd tegen `/Users/wiardvasen/tafel-codex`:
  - `testen/f3-5b-herstel.cjs`: **PASS**
  - `testen/zes-aan-tafel.cjs` (NL/EN, 390/1280 px): **PASS**
  - `testen/f3-6-camera-only.cjs` (NL/EN, 390/1280 px): **PASS**
  - `testen/f3-7a-verwijderen.cjs` (NL/EN, 390/1280 px): **PASS**
  - `testen/f3-7b-briefje.cjs` (NL/EN, 390/1280 px): **PASS**
  - `testen/kerfstok.cjs` (NL/EN, 390/1280 px): **PASS**
- Extra gerichte Chromium-controle:
  - `localStorage` bevat alleen `tafel-opslag-2` (`{zout, iv, data}`), geen leesbare gebruikers- of stickerdata; `sessionStorage` en cookies leeg.
  - Uitnodigings-QR (`decode` + `kringLees`) bevat geen `fullCounted`, `seed`, `tablesStarted` of `tablesFull`.
  - Bestaande opslag met 7 leden in `leesToestand`: faalt met `ERR:members`.
- Visuele inspectie van gegenereerde screenshots: `/tmp/f36-v13-nl-390-group.png` (1 gevuld + 5 lege stoelen), `/tmp/zes-nl-390-vol.png` (6 gevulde stoelen + volle-tafelknop) en `/tmp/zes-nl-390-stickers.png` (Instellingen → Stickers).

---

## Aanbevolen herstel vóór samenvoegen

1. **Verhoog `VERSION` in `sw.js` van `'27'` naar `'28'`** zodat bestaande offline installaties de update daadwerkelijk ontvangen (en draai `testen/f3-3-telefoon.cjs` opnieuw).
2. **Beslis expliciet over `st.k[gid].fullCounted`:** Verwijder `fullCounted` van per-groep opslag als strikte onherleidbaarheid van herkomst van het zaadje en verwijderingshistorie (besluit 9 & 18) voorrang krijgt boven het voorkomen van dubbel tellen na verwijderen — of leg expliciet vast dat deze lokale vlag aanvaard is.
3. **Bepaal migratiebeleid voor bestaande groepen met 7–12 leden:** Als er al gebruikers/reservekopieën met >6 leden bestaan, laat `leesToestand` bestaande groepen tot 12 leden lezen (zonder nieuwe uitnodigingen toe te staan zolang `leden.length >= MAX_MEMBERS`), zodat niemand wordt buitengesloten na de update.
