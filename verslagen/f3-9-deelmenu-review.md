# Beoordeling commit `632e502` (F3-9: Deelmenu en tekstwijzigingen)

**Oordeel: GOEDGEKEURD**

Beoordeelde commit: `632e5026f44f7ae067e8ff8282795a55675f3c53` (`codex/f3-deelmenu`) tegen `opdrachten/f3-9-deelmenu.md`.

---

## Controle per punt

### 1. Deelmenu verschijnt na versleutelen met uitleg — Voldoet
- `shareControls(action)` in `index.html` rendert bij beschikbare deel-API eerst de uitleg (`shareHelp`) en daaronder de primaire knop (`pri`) `Verstuur via…` / `Send via…`, direct boven de bestaande `Kopieer`-knop.
- In `S.message` staat `${shareControls('shareMessage')}${button('copyNote','copyMessage')}` binnen `<section id="messageResult" hidden>`. Uitleg, deelknop en kopieerknop worden pas zichtbaar nadat `A.encryptMessage` de versleutelde tekst heeft geplaatst (`$('messageResult').hidden = false`) en verdwijnen weer zodra de invoer wordt gewijzigd.
- In `S.note` staat `${shareControls('shareNote')}${button('copyNote','copyNote')}` onder `#noteText` en boven `noteExplain`, nadat `A.makeNote` het briefje heeft versleuteld en naar `note` is genavigeerd.
- Zonder `navigator.share` geeft `shareControls` een lege string terug, zodat alleen `Kopieer` verschijnt zonder uitleg en zonder `Verstuur via…`.
- De NL- en EN-teksten voor `sendVia` en `shareHelp` komen letterlijk overeen met `opdrachten/f3-9-deelmenu.md` (inclusief het beletselteken `…`).

### 2. `navigator.share` alleen bij beschikbaarheid en na klik — Voldoet
- Zowel bij het renderen (`shareControls`) als bij het uitvoeren (`shareText`) wordt gecontroleerd op `typeof navigator.share === 'function'`.
- `navigator.share({ text })` wordt uitsluitend aangeroepen vanuit de klik-acties `A.shareMessage` en `A.shareNote`, direct binnen de gedelegeerde `click`-listener (met behoud van gebruikersactivatie).
- Er wordt uitsluitend de versleutelde tekst doorgegeven (`$('messageOutput')?.value` bij boodschappen; `st.s === 'note' ? noteText : ''` bij briefjes).
- Annuleren (`AbortError`) blijft stil; overige fouten tonen `toast(t('error'))` terwijl `Kopieer` als terugval beschikbaar blijft.

### 3. Thuisknop hernoemd naar 'Lees iets geheims' — Voldoet
- In `L.nl` en `L.en` is `readSecret` toegevoegd (`Lees iets geheims` / `Read something secret`) en de oude tekstsleutel `pasteNote` verwijderd.
- `S.home` gebruikt `${button('readSecret','pasteNote')}` (de interne actienaam `pasteNote` blijft intact).
- De kop van `S.paste` is consequent aangepast naar `<h1>${t('readSecret')}</h1>`.

### 4. Oudere afspraak direct gemeld zonder overnameoptie — Voldoet
- In `A.readNote` staat `if (a.versie > b.versie) { toast(t('alreadyNewer')); return; }` nu direct na de controle op een identieke afspraak (`noteAlready`) en vóór `confirm(...)`.
- Een briefje met een lagere versie toont direct `Je hebt al een nieuwere afspraak.` / `You already have a newer appointment.` zonder bevestigingsdialoog en zonder wijziging aan geheugen of opslag.
- De oude tekstsleutel `noteOlder` is verwijderd; gelijke versie met afwijkende inhoud (conflict) en nieuwere versies behouden de bestaande bevestiging.

### 5. Geen netwerkverzoeken buiten share — Voldoet
- De diff in `index.html` en `sw.js` voegt geen `fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`, `EventSource` of externe verwijzingen toe.
- `sw.js` verhoogt uitsluitend `VERSION` van `'18'` naar `'19'`.
- De browsertests (`f3-9-deelmenu.cjs`, `f3-7b-briefje.cjs`, `f3-8-boodschap.cjs`) verifiëren dat er geen netwerkverzoeken worden gedaan.

### 6. Tests aangepast — Voldoet
- `testen/f3-9-deelmenu.cjs` (nieuw): test NL/EN × 390/1280 × `navigator.share` afwezig/aanwezig × `note`/`message`, inclusief thuisknoptekst, verborgen `#messageResult` vóór versleutelen, geen automatische share-aanroep, aan-/afwezigheid van uitleg en deelknop, `pri`-knop direct boven `Kopieer`, `userActivation.isActive`, exact `{ text }`, stille `AbortError`, foutmelding bij `NotAllowedError`, werkende `Kopieer`-terugval, geen horizontale overflow, geen page-errors en geen netwerkverzoeken.
- `testen/f3-3-telefoon.cjs`: cache-updatecontroles bijgewerkt van versie 17/18 naar 18/19.
- `testen/f3-6-camera-only.cjs`: `S.home`-vergelijking bijgewerkt naar `readSecret`.
- `testen/f3-7b-briefje.cjs`: controleert expliciet dat bij een oudere afspraak `0` bevestigingsdialogen verschijnen, dat toestand en opslag ongewijzigd blijven, en dat exact de `alreadyNewer`-melding verschijnt.
- **Zelfstandige testrun:** `testen/f3-9-deelmenu.cjs`, `testen/f3-7b-briefje.cjs`, `testen/f3-6-camera-only.cjs`, `testen/f3-3-telefoon.cjs` en `testen/f3-8-boodschap.cjs` zijn uitgevoerd tegen commit `632e502` en slaagden alle vijf (exitcode 0). `git diff --check 632e502~1 632e502` meldt geen witruimtefouten.

---

## Kleine, niet-blokkerende opmerkingen

1. In `shareText` (`index.html`) is `e?.name !== 'AbortError'` iets defensiever dan `e.name !== 'AbortError'` voor het theoretische geval van een niet-standaard foutwaarde; in browsers verwerpt `navigator.share` echter met een `DOMException`.
2. In `S.message` zijn na versleutelen met beschikbare `navigator.share` twee knoppen met klasse `pri` zichtbaar (`Versleutel` en `Verstuur via…`). Dit sluit direct aan bij de opdracht ("Hoofdknop Verstuur via…") en levert functioneel geen probleem op.

---

## Eindoordeel

**GOEDGEKEURD** — Commit `632e502` voldoet op alle zes controlepunten en aan de overige eisen uit `opdrachten/f3-9-deelmenu.md`.
