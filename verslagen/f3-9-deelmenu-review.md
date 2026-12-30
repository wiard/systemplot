# Onafhankelijke beoordeling F3-9: Deelmenu en tekstwijzigingen

**Oordeel: GOEDGEKEURD**

Scope van deze beoordeling: uitsluitend `opdrachten/f3-9-deelmenu.md`, de huidige `git diff` en `testen/f3-9-deelmenu.cjs`, beperkt tot UX en functionele correctheid (geen cryptanalyse; volledige testreeks wordt door de bouwer uitgevoerd).

---

## Toetsing aan de opdracht

### 1. Deelmenu na versleutelen (`S.message` en `S.note`)
- **Volgorde en opmaak:** `shareControls(action)` plaatst bij beschikbare `navigator.share` eerst de uitleg (`shareHelp`), daaronder de hoofdknop (`pri`) `Verstuur via…` / `Send via…`, en direct daaronder de bestaande `Kopieer`-knop.
  - Bij `S.message` staan deze knoppen binnen `<section id="messageResult" hidden>`, zodat uitleg, deelknop en kopieerknop pas na het versleutelen zichtbaar worden.
  - Bij `S.note` staan ze onder het alleen-lezen tekstveld `#noteText`, boven de bestaande privacy-uitleg (`noteExplain`).
- **Feature-detectie en terugval:** `typeof navigator.share === 'function'` voorkomt fouten in browsers zonder Web Share API. Zonder ondersteuning geeft `shareControls` een lege string terug, waardoor alleen `Kopieer` verschijnt zonder `shareHelp` en zonder `Verstuur via…`.
- **Aanroep en foutafhandeling:** `shareText` roept `navigator.share({ text })` uitsluitend aan vanuit de klik-acties `A.shareMessage` en `A.shareNote` (met gebruikersactivatie en zonder extra netwerkverzoeken).
  - `A.shareNote` bewaakt bovendien dat alleen gedeeld wordt op scherm `note` (`st.s === 'note' ? noteText : ''`).
  - Annuleren door de gebruiker (`AbortError`) blijft stil zonder foutmelding; andere fouten tonen `toast(t('error'))`, waarbij `Kopieer` als directe terugval beschikbaar blijft.

### 2. Thuisknop hernoemen (`S.home` en `S.paste`)
- Op `S.home` gebruikt de knop nu tekstsleutel `readSecret` (`Lees iets geheims` / `Read something secret`) met behoud van actie `data-a="pasteNote"`.
- De kop van `S.paste` is consequent meegewijzigd naar `t('readSecret')`, zodat het vervolgscherm aansluit bij de knoptekst en zowel briefjes als boodschappen dekt.
- De oude tekstsleutel `pasteNote` is netjes uit zowel `L.nl` als `L.en` verwijderd.

### 3. Oudere afspraak direct melden (`A.readNote`)
- De versiecontrole `if (a.versie > b.versie) { toast(t('alreadyNewer')); return; }` is naar voren verplaatst, direct na de exacte-duplicaatcontrole (`noteAlready`) en vóór `confirm(...)`.
- Een briefje met een lagere versie toont nu direct `Je hebt al een nieuwere afspraak.` / `You already have a newer appointment.` zonder eerst "Overnemen?" te vragen en zonder wijziging van status of opslag.
- De oude tekstsleutel `noteOlder` is opgeruimd; gelijke versie met afwijkende inhoud (conflict) en nieuwere versies behouden hun bestaande verloop.

### 4. Teksten en cacheversie
- Alle vier tekstsleutels (`sendVia`, `shareHelp`, `readSecret`, `alreadyNewer`) komen letterlijk overeen met de tabel in `opdrachten/f3-9-deelmenu.md` voor zowel NL als EN (inclusief het beletselteken `…` in `Verstuur via…` / `Send via…`).
- `VERSION` in `sw.js` is verhoogd van `'18'` naar `'19'`.

### 5. Tests (`testen/f3-9-deelmenu.cjs` en aangepaste tests)
- `testen/f3-9-deelmenu.cjs` dekt een sterke matrix: `nl`/`en`, mobiel (`390px`) en desktop (`1280px`), `navigator.share` afwezig vs. aanwezig, en zowel `note` als `message`.
- De test controleert o.a. knoptekst op Thuis, afwezigheid van automatische `share`-aanroep, zichtbaarheid van `#messageResult`, aanwezigheid/afwezigheid van `shareHelp` en `Verstuur via…`, knopklasse `pri` direct boven `Kopieer`, `navigator.userActivation.isActive === true`, stille `AbortError`, fouttoast bij `NotAllowedError`, werkende `Kopieer`-terugval, geen horizontale overflow, geen page-errors en geen netwerkverzoeken.
- De bestaande tests zijn passend bijgewerkt:
  - `testen/f3-3-telefoon.cjs`: cache-updatepad aangepast naar versie 18 → 19.
  - `testen/f3-6-camera-only.cjs`: `S.home`-vergelijking bijgewerkt naar `readSecret`.
  - `testen/f3-7b-briefje.cjs`: controleert nu expliciet dat er bij een oudere afspraak `0` bevestigingsdialogen verschijnen, dat geheugen en opslag ongewijzigd blijven, en dat de exacte `alreadyNewer`-toast verschijnt.

---

## Kleine, niet-blokkerende opmerkingen

1. **Verwoording in `HANDOFF.md`:** Daar staat *"Thuis heet nu Lees iets geheims."* Bedoeld is dat de *knop op Thuis* nu "Lees iets geheims" heet (de schermtitel van Thuis is ongewijzigd).
2. **Defensieve foutcheck in `shareText`:** `e?.name !== 'AbortError'` is marginaal robuuster dan `e.name !== 'AbortError'` voor niet-standaard foutobjecten, al verwerpt `navigator.share` in browsers altijd met een `DOMException`.
3. **Visuele hiërarchie op `S.message`:** Zodra `#messageResult` zichtbaar wordt bij beschikbare `navigator.share`, staan er twee knoppen met klasse `pri` op het scherm (`Versleutel` erboven en `Verstuur via…` eronder). Dit volgt de opdracht ("Hoofdknop Verstuur via…") en is functioneel helder.
4. **Dekking `S.paste`-kop:** `testen/f3-9-deelmenu.cjs` controleert de thuisknop `[data-a=pasteNote]`, niet apart de `<h1>` op het plakscherm; het risico is verwaarloosbaar omdat beide dezelfde sleutel `t('readSecret')` gebruiken.

---

## Conclusie

De wijzigingen zijn minimaal, consistent en voldoen volledig aan de functionele en UX-eisen in `opdrachten/f3-9-deelmenu.md`. **GOEDGEKEURD**.
