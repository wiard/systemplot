# Review taak F3-7C: Briefje herstel

Beoordelaar: agy  
Branch: `codex/f3-verwijderen`  
Commit: `f6d5538` (ten opzichte van `1c3b036`, agy-beoordeling F3-7B)

## Oordeel

**GOEDGEKEURD**

De diff (`1c3b036..f6d5538`) voldoet aan `opdrachten/f3-7c-briefje-herstel.md` en de volledige briefjesfunctionaliteit werkt correct tegenover zowel `opdrachten/f3-7c-briefje-herstel.md` als de oorspronkelijke opdracht `opdrachten/f3-7b-briefje.md`. Alle acht testscripts in `testen/*.cjs` zijn onafhankelijk gedraaid en geslaagd, zonder consolefouten of netwerkverzoeken op 390×844 en 1280×900. Aanvullende randgevalchecks in Puppeteer (exacte bevestigingstekst in NL/EN met en zonder terugvalzin, placeholder-achtige tekens in groeps- en pleknaam, extractie uit omringende tekst bij grenslengtes en 512-byte-briefjes, en alle sleutelovernameroutes) zijn eveneens geslaagd.

---

## Deel 1: Beoordeling diff `1c3b036..f6d5538` tegen `opdrachten/f3-7c-briefje-herstel.md`

### 1. Bevestiging bij plakken (`A.pasteNote`, `L`)

**Voldoet.**

- `noteConfirm` en `noteAlready` zijn exact volgens opdracht toegevoegd aan `L.nl` en `L.en`:
  - `noteAlready`: `"Deze afspraak heb je al."` / `"You already have this plan."`
  - `noteConfirm`: `"{groep}\n\nPlek: {plek}\nDatum: {datum}\nTijd: {tijd}\n{terugval}\n\nOvernemen?"` en `"{groep}\n\nPlace: {plek}\nDate: {datum}\nTime: {tijd}\n{terugval}\n\nAccept?"` (met consistente Nederlandse plaatsaanduidingen zoals in de rest van `L.en`).
- **Exacte gelijkheid:** Direct na ontsleutelen controleert `A.pasteNote()` alle vijf velden inclusief versie (`a.versie===b.versie && a.plek===b.plek && a.datum===b.datum && a.tijd===b.tijd && a.terugval===b.terugval`). Bij gelijkheid verschijnt uitsluitend de toast `noteAlready` en geen `confirm()`.
- **Bevestiging:** In alle andere gevallen wordt direct `confirm()` getoond met groepsnaam, plek, datum, tijd en de terugvalzin (`b.terugval ? t('fallback') : ''`). De vervanging gebeurt in één regex-slag met callback (`replace(/\{(groep|plek|datum|tijd|terugval)\}/g, (_, key) => fields[key])`), waardoor tekens zoals `{plek}`, `$&` of `$$` in groepsnaam of plek niet geïnterpreteerd worden (onafhankelijk geverifieerd).
- **Annuleren:** Bij `false` keert `A.pasteNote()` direct terug zonder geheugen of opslag aan te passen en zonder foutmelding of toast.
- **Oude conflictlogica verwijderd:** De afzonderlijke `confirm(t('conflict')...)` in `A.pasteNote()` is verwijderd. Bij gelijke versie met afwijkende inhoud wordt na akkoord op `noteConfirm` alsnog `b.versie = a.versie + 1` gezet zodat de gekozen afspraak de hogere versie krijgt.

### 2. Versieregels bij sleutelovername (`processCode`)

**Voldoet.**

- In `processCode` (`match[1]==='i'`) is `if(local&&!changed)` gewijzigd naar `if(local)`.
- Hierdoor doorloopt sleutelovername (`changed === true`, zowel bij `g.seq > local.seq` als bij `g.seq === local.seq`) na het bevestigen van de sleutelovername en `chooseMembers()` exact dezelfde afspraakvergelijking als gewoon scannen:
  1. `a.versie > b.versie`: behoudt lokale afspraak (`g.afspraak = a`).
  2. `a.versie === b.versie` met verschillende inhoud (`JSON.stringify(a) !== JSON.stringify(b)`): vraagt met `confirm(t('conflict')...)` om te kiezen en verhoogt `versie` naar `a.versie + 1`.
  3. `a.versie === b.versie` met gelijke inhoud: geen onnodige conflictmelding; versie blijft gelijk (onafhankelijk geverifieerd).
  4. `a.versie < b.versie`: neemt de binnenkomende afspraak over.
- Daarna verpakt `kringPak(g, p.kring.sleutel)` de resulterende kring met de nieuwe sleutel en `g.seq`, zodat ook een behouden nieuwere lokale afspraak direct onder de nieuwe kringsleutel wordt opgeslagen en later weer per briefje met de groep gedeeld kan worden (onafhankelijk geverifieerd).
- Bij een verouderde sleutel (`g.seq < local.seq`) wordt nog steeds vóór `if(local)` geweigerd met `oldKey`.

### 3. Briefje uit omringende tekst halen (`A.pasteNote`)

**Voldoet.**

- `A.pasteNote()` zoekt alle aaneengesloten reeksen van minstens 379 base64url-tekens (`text.match(/[A-Za-z0-9_-]{379,}/g) || []`) en kiest strikt het langste stuk (`if(piece.length > longest.length) longest = piece`).
- De ondergrens van 379 tekens klopt exact met het kleinste geldige pakket: 256 bytes plaintext + 12 bytes IV + 16 bytes AES-GCM-tag = 284 bytes = `ceil(284 * 4 / 3) = 379` base64url-tekens zonder padding.
- Alleen dit langste stuk wordt doorgegeven aan `readNote(longest)`. Er is geen terugval naar kortere of tweede gelijke stukken: als het langste stuk ongeldig is, of als er geen stuk ≥ 379 tekens aanwezig is (`longest === ''`), gooit `readNote` `Error('noteWrong')` en toont de app `noteWrong`.
- Zowel minimale briefjes (379 tekens) als grotere 512-byte-briefjes (720 tekens) worden betrouwbaar uit begeleidende berichten met tekst, regeleinden, leestekens en emoji gehaald.

### 4. Tests, cacheversie en documentatie

**Voldoet.**

- Alle zeven gevraagde testgevallen uit de tabel van F3-7C zijn opgenomen in `testen/f3-7b-briefje.cjs` en draaien voor NL en EN op zowel 390×844 als 1280×900:
  - Bevestiging met groepsnaam en alle ingevulde afspraakvelden (plek, datum, tijd, terugvalzin).
  - Exacte gelijkheid zonder `confirm()` met toast `"Deze afspraak heb je al."` / `"You already have this plan."`.
  - Annuleren (`false`) zonder wijzigingen aan geheugen en `localStorage`.
  - Briefje tussen begeleidende tekst, plus controle dat een langer ongeldig stuk niet terugvalt op een korter geldig briefje.
  - Sleutelovername met nieuwere lokale afspraak, oudere lokale afspraak en gelijke versie met afwijkende inhoud (beide conflictkeuzes), voor zowel hogere als gelijke `seq`.
- `VERSION` in `sw.js` is verhoogd van `'15'` naar `'16'`, en `testen/f3-3-telefoon.cjs` controleert de update van versie 15 naar 16 inclusief wachten op de knop, verwijderen van de oude cache en offline herladen.
- `verslagen/f3-7c-briefje-herstel.md`, `HANDOFF.md` en `plan/fase-3.md` zijn bijgewerkt; geen codewijzigingen buiten taakscope en geen netwerkverzoeken.

---

## Deel 2: Punt-voor-punt controle tegen de oorspronkelijke opdracht `opdrachten/f3-7b-briefje.md`

| Onderdeel F3-7B | Status | Controle na F3-7C |
|---|---|---|
| **1. Sleutel voor briefjes (`noteKey`)** | Voldoet | `purposeKey(sleutel, 'systemplot-note-v1')` gebruikt HKDF (SHA-256, 32 nulbytes salt, UTF-8 info `"systemplot-note-v1"`) naar AES-256-GCM en deelt de PBKDF2-fallback met `returnKey`. Ongewijzigd en getest. |
| **2. `makeNote(gid)` inhoud & opmaak** | Voldoet | Bevat uitsluitend `{ v, p, d, t, f }` met 2-byte big-endian lengteprefix, willekeurige padding tot veelvoud van 256 bytes, 12-byte IV en AES-256-GCM in één regel base64url. Geen groepsnaam, codenaam, kenmerk, link of voorvoegsel. |
| **2. Knop in `S.group` & scherm `S.note`** | Voldoet | Knop `"Maak geheim briefje"` / `"Make a secret note"` bij de afspraak; scherm `S.note` toont `<textarea id="noteText" readonly>` (geselecteerd bij focus), knop `"Kopieer"` / `"Copy"` met toast `"Gekopieerd"` / `"Copied"`, metadata-uitleg (`noteExplain`) en terugknop naar groep. `hideSensitive()` wist `noteText` bij achtergrond/`pagehide`. |
| **3. `readNote(text)` validatie & ontsleuteling** | Voldoet | Valideert base64url-alfabet en lengte (`>= 284`, `(len - 28) % 256 === 0`, `<= 88000`), probeert alle groepen in `st.kies` met `noteKey`, valideert lengteprefix, UTF-8, JSON en alle vijf velden (`v, p, d, t, f`), en gooit anders `Error('noteWrong')`. |
| **3. Knop in `S.home` & `A.pasteNote()`** | Voldoet | Knop `"Plak geheim briefje"` / `"Paste a secret note"` op Thuis. Plakken leest het klembord, haalt het langste base64url-stuk ≥ 379 tekens op, toont `noteWrong` bij onbekend/beschadigd briefje, `noteAlready` bij exacte gelijkheid, `confirm()` met groepsnaam en afspraakgegevens, `noteOlder` bij nieuwere lokale versie, verhoogt versie bij conflict na bevestiging, slaat versleuteld op, navigeert naar de juiste groep en toont een toast met de groepsnaam. |
| **4. Geen groepstoegang** | Voldoet | Briefje bevat geen kringsleutel, groepskenmerk of leden. Verwijderd lid C (oude sleutel) krijgt `noteWrong` en houdt ongewijzigde staat. |
| **5. Geen eigen cryptografie** | Voldoet | Uitsluitend Web Crypto API (AES-256-GCM, HKDF / PBKDF2-fallback, `getRandomValues`). Geen handtekening, geen externe afhankelijkheden. |
| **Tests, XSS, v13-migratie, geen netwerk, `TWEE-TELEFOONS.md`** | Voldoet | Alle scenario's uit de F3-7B-testtabel blijven slagen: 3 profielen, sleutelvernieuwing, C geweigerd, beschadiging, oudere versie, tweede groep, XSS veilig ge-escaped, heen-en-terug, HKDF-fallback, v13-payload zonder `seq`, 0 netwerkverzoeken, 0 consolefouten op 390×844 en 1280×900. `testen/TWEE-TELEFOONS.md` (stap 7) blijft kloppend bij het huidige gedrag. |

---

## Kleine opmerkingen (geen blokkade)

1. **Volgorde van `confirm()` en `noteOlder` bij een ouder briefje (`a.versie > b.versie`):** `A.pasteNote()` toont eerst `confirm(noteConfirm)` ("Overnemen?" / "Accept?") en controleert pas ná akkoord of `a.versie > b.versie` is, waarna `toast(t('noteOlder'))` verschijnt en de afspraak niet wordt overgenomen. Dit volgt de letterlijke tekst van F3-7C (*"Na succesvol ontsleutelen: toon altijd eerst … Vraag nu altijd bevestiging (behalve bij exacte gelijkheid)"*) én bewaakt de F3-7B-regel dat een nieuwere lokale afspraak nooit wordt overschreven. Gebruikstechnisch is vragen om *"Overnemen?"* wanneer OK toch geweigerd wordt wat onverwacht; in een latere verfijning kan `if (a.versie > b.versie)` vóór `confirm()` worden gezet (of de dialoogtekst worden aangepast) als de eigenaar dat duidelijker vindt.
2. **Extra lege regel bij uitgeschakelde terugvalzin:** Wanneer `b.terugval === false`, wordt `{terugval}` vervangen door `''`, wat tussen `Tijd: ...` en `Overnemen?` drie regeleinden (`\n\n\n`) oplevert. Dit volgt direct uit het vaste sjabloon in de opdracht en blijft goed leesbaar.
3. **Bestaande kleine punten uit F3-7B:** `busy` wordt in `A.pasteNote()` pas na `readNote()` gezet en `noteText` wordt pas bij `hideSensitive()` (en niet bij `ga('group')` of `A.erase()`) leeggemaakt; geen functionele blokkade.

---

## Onafhankelijk uitgevoerde verificatie

- `git diff --check 1c3b036..f6d5538` — geen witruimtefouten.
- Volledige code-inspectie van `git diff 1c3b036..f6d5538` en van de betrokken functies in `index.html`, `sw.js`, `testen/f3-7b-briefje.cjs` en `testen/f3-3-telefoon.cjs`.
- Alle acht testscripts in `testen/*.cjs` onafhankelijk gedraaid tegen lokale HTTP-server (`http://127.0.0.1:8158`):
  - `testen/f3-1-eenvoud.cjs` — PASS (NL/EN, 390 & 1280)
  - `testen/f3-3-telefoon.cjs` — PASS (20 combinaties + SW-update 15 → 16 + offline)
  - `testen/f3-3b-afspraak.cjs` — PASS (NL/EN, 390 & 1280)
  - `testen/f3-4-feest.cjs` — PASS (NL/EN, 390 & 360)
  - `testen/f3-5-qr-compact.cjs` — PASS
  - `testen/f3-6-camera-only.cjs` — PASS (templates, CSS, v12-opslag, intervalbeheer, PNG-afmetingen)
  - `testen/f3-7a-verwijderen.cjs` — PASS (NL/EN, 390 & 1280)
  - `testen/f3-7b-briefje.cjs` — PASS (NL/EN, 390 & 1280; inclusief alle nieuwe F3-7C-tests, 0 netwerkverzoeken, 0 consolefouten)
- Aanvullende onafhankelijke Puppeteer-randgevalchecks (NL en EN):
  - Exacte tekstvergelijking van `noteConfirm` met `terugval: true`, `terugval: false` en met speciale tekens `{plek}`, `{datum}`, `$&`, `$$`, `$1` in groepsnaam en pleknaam.
  - Hogere versie met identieke inhoud toont wél `confirm()` en werkt versie bij; gelijke versie met alleen afwijkende `terugval` toont `confirm()` en verhoogt versie.
  - Leeg klembord, witruimte, 378 tekens, 381 tekens (`% 4 === 1`), > 88.000 tekens en twee gelijke 379-tekens-stukken (ongeldig eerst, geldig daarna) geven alle `noteWrong` zonder terugval.
  - 512-byte-briefje (720 base64url-tekens, lange UTF-8-pleknaam) tussen omringende tekst én een 400-tekens-ruisstuk wordt correct gevonden en ontsleuteld.
  - Sleutelovername met gelijke afspraakversie en identieke inhoud toont géén onnodige conflictmelding; een na sleutelovername behouden nieuwere lokale afspraak kan daarna met de nieuwe sleutel als briefje worden gedeeld en door het andere lid worden geplakt.

GOEDGEKEURD
