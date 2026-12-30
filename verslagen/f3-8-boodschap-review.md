# Review taak F3-8: Geheime boodschap

Beoordelaar: agy  
Branch: `codex/f3-boodschap`  
Commit: `b71f109` (ten opzichte van `main` `b6986ba`)

## Oordeel

**GOEDGEKEURD**

De diff van commit `b71f109` voldoet volledig aan `opdrachten/f3-8-boodschap.md` en aan alle zeven gevraagde controlepunten. Groepsleden kunnen korte, tijdelijke versleutelde boodschappen schrijven en delen zonder afzenderinformatie of opslag, met domeingescheiden HKDF-sleutelafleiding (`systemplot-message-v1`) en strikte weergave via `textContent`. Alle negen testscripts in `testen/*.cjs` en aanvullende onafhankelijke randgevalcontroles slagen zonder consolefouten of netwerkverzoeken.

---

## Controle op de zeven hoofdpunten

| # | Controlepunt | Resultaat | Toelichting |
|---|---|---|---|
| 1 | Voldoet de implementatie aan alle eisen | **Voldoet** | Alle onderdelen uit `opdrachten/f3-8-boodschap.md` (schrijfscherm, versleuteling, plakscherm, veiligheid, teksten, cacheversie, tests, verslag) zijn volledig en correct geïmplementeerd. |
| 2 | Geen afzenderinfo in payload | **Voldoet** | `makeMessage` vult `plain` uitsluitend met een 2-byte big-endian lengteprefix, de UTF-8-bytes van de boodschap en willekeurige opvulling tot een veelvoud van 256 bytes. Geen afzender, groepsnaam, JSON of voorvoegsel in de plaintext. |
| 3 | Geen opslag van boodschappen | **Voldoet** | Boodschappen worden niet opgeslagen in `st`, `kringGegevens`, `localStorage`, `sessionStorage`, `indexedDB`, reservekopieën of modulevariabelen; `localStorage` is ongewijzigd voor en na het volledige traject. |
| 4 | Geen `innerHTML` voor gebruikersinvoer | **Voldoet** | `S.message()` en `S.messageRead()` bevatten alleen vaste vertaalteksten uit `L` en lege velden (`#messageHeading`, `#messageBody`). Alle gebruikersinvoer en ontsleutelde inhoud wordt via `.value` of `.textContent` verwerkt. |
| 5 | Geen netwerkverzoeken | **Voldoet** | Statisch geverifieerd (geen `fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon` of externe bronnen) en dynamisch getest: 0 netwerkverzoeken tijdens schrijven, versleutelen, plakken en lezen. |
| 6 | HKDF info is `'systemplot-message-v1'` | **Voldoet** | `const messageKey = sleutel => purposeKey(sleutel, 'systemplot-message-v1');` leidt de sleutel af met `HKDF` (`SHA-256`, `info = UTF-8("systemplot-message-v1")`). Onafhankelijk geverifieerd met runtime-spy op `crypto.subtle.deriveKey`. |
| 7 | Tekst altijd via `textContent` | **Voldoet** | Zowel de groepskop (`$('messageHeading').textContent`), de ontsleutelde boodschap (`$('messageBody').textContent`) als de resterende-tekens-teller (`$('messageRemaining').textContent`) gebruiken uitsluitend `textContent`. |

---

## Punt-voor-punt beoordeling tegen `opdrachten/f3-8-boodschap.md`

### 1. Schrijfscherm (`S.group` en `S.message`)

**Voldoet.**

- Op `S.group` staat direct onder `"Maak geheim briefje"` (`makeNote`) de knop `${button('writeMessage','ga','message')}`:
  - NL: `"Schrijf geheime boodschap"`
  - EN: `"Write a secret message"`
- Het nieuwe scherm `S.message` bevat:
  - Terugknop naar de groep via `${top('group')}`.
  - Kop `<h1>${t('writeMessage')}</h1>` en label `<label for="messageBox">${t('messageHelp')}</label>` met de gevraagde NL/EN-uitleg.
  - Tekstvak `#messageBox` met `maxlength="500"` en extra afknotting op 500 tekens in de `input`-listener.
  - Teller `<output id="messageRemaining" for="messageBox" aria-live="polite">500</output>` die bij invoer het resterende aantal tekens bijwerkt.
  - Primaire knop `"Versleutel"` / `"Encrypt"` (`A.encryptMessage`). Bij lege of alleen-witruimte-invoer verschijnt `toast(t('messageEmpty'))` en blijft `#messageResult` verborgen.
  - Na versleutelen wordt `#messageResult` zichtbaar met het alleen-lezen tekstvak `#messageOutput` (automatisch geselecteerd bij focus, net als `#noteText`) en een `"Kopieer"` / `"Copy"`-knop (`A.copyMessage`). Bewerken van `#messageBox` wist eerdere uitvoer direct en verhoogt `messageEpoch`.

### 2. Versleuteling (`messageKey`, `makeMessage`, `readMessage`)

**Voldoet.**

- `messageKey` gebruikt `purposeKey(sleutel, 'systemplot-message-v1')` (HKDF-SHA-256 met `info` `"systemplot-message-v1"`, en behoud van de bestaande PBKDF2-fallback). Volledig gescheiden van briefjes (`systemplot-note-v1`) en retourcodes (`systemplot-return-v1`).
- `makeMessage`:
  - Controleert geldigheid (`typeof text === 'string'`, niet leeg na `.trim()`, `text.length <= 500`).
  - Bouwt `plain` op als veelvoud van 256 bytes gevuld met willekeurige bytes (`crypto.getRandomValues`), met big-endian uint16-lengteprefix op bytes `0..1` en UTF-8-boodschap vanaf byte `2`.
  - Versleutelt met AES-256-GCM en een verse willekeurige 12-byte IV.
  - Plakt `iv (12) || ciphertext+tag` aan elkaar en codeert als base64url zonder `=`.
  - Geen groepsnaam, afzender, JSON-object of voorvoegsel in de payload.
- `readMessage`:
  - Valideert formaat, lengte (`>= 284` bytes, `(packet.length - 28) % 256 === 0`, maximaal 2770 base64url-tekens — ruim genoeg voor het maximum van 500 3-byte UTF-8 tekens, i.e. 1536 bytes gepadded = 2086 tekens).
  - Probeert alle huidige groepssleutels in `st.kies`, decodeert met `TextDecoder('utf-8', {fatal: true})` en controleert `length <= plain.length - 2`, niet-lege tekst en `message.length <= 500`.

### 3. Lezen via plakscherm (`A.readNote` en `S.messageRead`)

**Voldoet.**

- `A.readNote` selecteert zoals voorheen het langste base64url-stuk van ten minste 379 tekens (exact de minimale lengte van een 284-byte pakket) uit de geplakte tekst.
- Probeert eerst `readNote(longest)` (afspraakbriefje) en pas bij falen `readMessage(longest)` (geheime boodschap). Als beide mislukken, toont de app de bestaande foutmelding `noteWrong`.
- Briefjes (afspraken) behouden hun volledige bestaande afhandeling (`noteAlready`, `noteConfirm`, `noteOlder`, versieconflict, opslag).
- Boodschappen openen `S.messageRead` en vullen:
  - `#messageHeading` via `.textContent = t('messageFrom').replace('{0}', () => name)` (met callbackfunctie zodat `$&`/`$1` in een groepsnaam letterlijk blijven).
  - `#messageBody` via `.textContent = result.message`, met `white-space:pre-wrap;overflow-wrap:anywhere` zodat regeleinden zichtbaar blijven zonder HTML-rendering of klikbare links.

### 4. Veiligheid en wissen

**Voldoet.**

- `clearMessage()` verhoogt `messageEpoch` en wist `.value` en `.textContent` van `#messageBox`, `#messageOutput`, `#messageBody` en `#messageHeading` (ook op eventueel vastgehouden DOM-referenties).
- `clearMessage()` wordt aangeroepen bij:
  - Navigatie (`ga()` en `draw()`).
  - Achtergrond (`visibilitychange` wanneer `document.hidden`, en `pagehide`) via `hideSensitive()`.
  - Vergrendeling (via `hideSensitive()` bij weggaan én opnieuw via `draw()` bij omschakelen naar `st.s = 'lock'`).
- Zowel `'message'` als `'messageRead'` staan in de gevoelige-schermenlijst van `hideSensitive()`, waardoor het scherm op de achtergrond ook wordt verlaten.
- Async-racebescherming: zowel `A.encryptMessage` als `A.readNote` controleren `opslagKey`, `opslagGeneratie`, `messageEpoch`, `document.hidden` en het huidige scherm na `await`, zodat vertraagde crypto nooit tekst terugzet na vertrek of achtergrond.
- Een verwijderd lid houdt de oude groepssleutel (lagere `seq`); na sleutelvernieuwing (`kringPak` met nieuwe 32-byte sleutel) faalt AES-GCM-decryptie en verschijnt `noteWrong`.

### 5. Teksten in `L` en cacheversie in `sw.js`

**Voldoet.**

- Alle vijf sleutels staan exact volgens de tabel uit de opdracht in zowel `L.nl` als `L.en`:
  - `writeMessage`: `"Schrijf geheime boodschap"` / `"Write a secret message"`
  - `messageHelp`: `"Iedereen in je groep kan dit lezen. Je ziet niet wie het schreef."` / `"Everyone in your group can read this. You can't see who wrote it."`
  - `encrypt`: `"Versleutel"` / `"Encrypt"`
  - `messageFrom`: `"Uit {0}"` / `"From {0}"`
  - `messageEmpty`: `"Schrijf eerst een boodschap."` / `"Write a message first."`
- `sw.js`: `VERSION` verhoogd van `'17'` naar `'18'`; `testen/f3-3-telefoon.cjs` bijgewerkt voor cache-update `17 -> 18`.
- Oplevering op branch `codex/f3-boodschap` met `verslagen/f3-8-boodschap.md`, `testen/f3-8-boodschap.cjs`, en bijgewerkte `HANDOFF.md` en `plan/fase-3.md`.

---

## Controle tegen "Klaar als" en "Wat niet mag"

| Criterium | Status |
|---|---|
| 1. Lid schrijft boodschap, kopieert, ander lid in dezelfde groep plakt en ziet tekst | Voldoet |
| 2. Verwijderd lid (andere seq / oude sleutel) ziet foutmelding | Voldoet |
| 3. Beschadigde tekst geeft foutmelding | Voldoet |
| 4. Emoji in de boodschap werkt correct | Voldoet |
| 5. HTML-tekens in de boodschap verschijnen als tekst, niet als HTML | Voldoet |
| 6. Een briefje (afspraak) blijft een briefje | Voldoet |
| 7. Geen netwerkverzoeken tijdens schrijven, versleutelen, plakken of lezen | Voldoet |
| 8. Alle bestaande tests in `testen/*.cjs` slagen | Voldoet |
| 9. Tekstvak en uitvoer zijn leeg na teruggaan, vergrendelen of achtergrond | Voldoet |
| Wat niet mag: afzenderinfo / opslag / `innerHTML` voor gebruikersinvoer / netwerkverzoeken | Geen overtredingen |

---

## Kleine opmerkingen (geen blokkade)

1. **Taalwissel (`NL / EN`) op `S.messageRead`:** Omdat boodschappen terecht nergens worden opgeslagen, wist klikken op `NL / EN` tijdens het lezen via `draw()` -> `clearMessage()` de getoonde tekst en laat het scherm leeg achter met alleen de bovenbalk (Terug naar Thuis werkt normaal). Dit is een direct gevolg van het niet-bewaren en geen veiligheidsprobleem; eventueel kan `taal` op `messageRead` in een latere verfijning worden weggelaten of terugleiden naar `home`.
2. **Inline stijl op `#messageBox` en `#messageOutput`:** De tekstvakken volgen het patroon van `#noteText` (`style="width:100%;min-height:10em;box-sizing:border-box"`), waardoor de CSS-baselinecheck in `testen/f3-6-camera-only.cjs` ongewijzigd groen blijft. Visueel zijn beide schermen op 390×844 en 1280×900 goed leesbaar en zonder overflow.

---

## Onafhankelijk uitgevoerde verificatie

- `git show b71f109` en `git diff --check b71f109^..b71f109` — volledige code-inspectie zonder witruimtefouten.
- Statische controle op `index.html` voor `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`, `localStorage`, `sessionStorage`, `indexedDB`, `textContent` en `systemplot-message-v1`.
- Alle negen testscripts in `testen/*.cjs` onafhankelijk gedraaid tegen een lokale HTTP-server (`http://127.0.0.1:8178`):
  - `testen/f3-1-eenvoud.cjs` — PASS
  - `testen/f3-3-telefoon.cjs` — PASS (incl. SW-update 17 → 18 en offline herladen)
  - `testen/f3-3b-afspraak.cjs` — PASS
  - `testen/f3-4-feest.cjs` — PASS
  - `testen/f3-5-qr-compact.cjs` — PASS
  - `testen/f3-6-camera-only.cjs` — PASS
  - `testen/f3-7a-verwijderen.cjs` — PASS
  - `testen/f3-7b-briefje.cjs` — PASS
  - `testen/f3-8-boodschap.cjs` — PASS (NL/EN, 390×844 en 1280×900)
- Aanvullende onafhankelijke Puppeteer-randgevalchecks (`http://127.0.0.1:8179`):
  - Runtime-spy op `crypto.subtle.deriveKey` bevestigde exact `HKDF` met `info = "systemplot-message-v1"`.
  - Maximale 3-byte UTF-8-invoer (`'€'.repeat(500)`, 1500 UTF-8-bytes) leverde exact 1536 bytes gepadded (6 × 256) op en werd foutloos ontsleuteld.
  - Groepsnaam met `$&` en `<b>X</b>` werd letterlijk via `textContent` weergegeven (`Uit Team $& <b>X</b>`) zonder `<b>`-element in de DOM.
  - Bewerken van `#messageBox` wiste `#messageOutput` en verborg `#messageResult`; alleen-witruimte-invoer werd geweigerd.
- Schermafbeeldingen (`/tmp/f38-nl-390-write.png`, `/tmp/f38-nl-390-read.png`, `/tmp/f38-en-1280-write.png`, `/tmp/f38-en-1280-read.png`) visueel gecontroleerd.

GOEDGEKEURD
