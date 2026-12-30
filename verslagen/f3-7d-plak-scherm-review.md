# Review taak F3-7D: Plak-scherm

Beoordelaar: agy  
Branch: `codex/f3-plak-scherm`  
Commit: `da542d0` (ten opzichte van `main` `5dd21bd`)

## Oordeel

**GOEDGEKEURD**

De diff (`5dd21bd..da542d0`) voldoet volledig aan `opdrachten/f3-7d-plak-scherm.md`. Het automatisch uitlezen van het klembord is volledig verwijderd en vervangen door een eigen plakscherm (`S.paste`) met een ruim tekstvak, duidelijke NL/EN-uitleg en de knop `"Lees briefje"` / `"Read note"`. Alle acht testscripts in `testen/*.cjs` en aanvullende onafhankelijke Puppeteer-randgevalchecks zijn geslaagd zonder consolefouten of netwerkverzoeken op 390×844 en 1280×900.

---

## Punt-voor-punt beoordeling tegen `opdrachten/f3-7d-plak-scherm.md`

### 1. Nieuw scherm `S.paste` en teksten in `L`

**Voldoet.**

- `S.paste` is toegevoegd in `index.html`:
  - Bevat `top()` (terugknop naar `'home'` via `ga('home')` en taalknop `NL / EN`).
  - Kop `<h1>${t('pasteNote')}</h1>`.
  - Gekoppelde uitleg direct boven het tekstvak: `<label for="pasteBox">${t('pasteHelp')}</label>`.
  - Groot tekstvak: `<textarea id="pasteBox" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>`.
  - Primaire knop: `${button('readNote','readNote','','pri')}`.
- Alle gevraagde sleutels zijn exact volgens opdracht toegevoegd aan zowel `L.nl` als `L.en`:
  - `pasteHelp`: `"Houd je vinger op het vak en kies Plak."` / `"Press and hold the box, then choose Paste."`
  - `readNote`: `"Lees briefje"` / `"Read note"`
  - `pasteEmpty`: `"Plak eerst een briefje."` / `"Paste a note first."`

### 2. Aanpassing `A.pasteNote`

**Voldoet.**

- `A.pasteNote` is teruggebracht tot `()=>ga('paste')`.
- De knop `"Plak geheim briefje"` / `"Paste a secret note"` op Thuis opent nu het plakscherm zonder klembordtoegang te vragen.

### 3. Nieuwe actie `A.readNote`

**Voldoet.**

- Leest `$('pasteBox').value.trim()`; bij lege of uitsluitend witruimte-invoer toont de app direct `toast(t('pasteEmpty'))` en stopt zonder schermwissel.
- Behoudt verder exact de bestaande briefjeslogica uit F3-7B en F3-7C:
  1. Zoekt alle aaneengesloten base64url-stukken van ≥ 379 tekens (`text.match(/[A-Za-z0-9_-]{379,}/g) || []`) en kiest het langste stuk.
  2. Ontsleutelt via `readNote(longest)` en toont `noteWrong` bij onbekende of beschadigde briefjes.
  3. Controleert exacte gelijkheid (`noteAlready`), vraagt bevestiging via `confirm(noteConfirm)`, weigert oudere versies (`noteOlder`) en verhoogt bij gelijke versie met afwijkende inhoud de versie naar `a.versie + 1`.
  4. Slaat versleuteld op via `kringPak` en `store.set`, navigeert bij succes met `ga('group')` naar de betreffende groep en toont de groepsnaam als toast.

### 4. Wissen van het tekstvak

**Voldoet.**

- In `ga()`: `if($('pasteBox'))$('pasteBox').value='';` wist het vak expliciet vóór schermwissel (zowel bij teruggaan naar Thuis als na succesvol lezen richting de groep).
- In `hideSensitive()` (aangeroepen bij `visibilitychange` wanneer `document.hidden` waar is én bij `pagehide`):
  - `if($('pasteBox'))$('pasteBox').value='';` staat direct naast `noteText=''`.
  - `'paste'` is toegevoegd aan de gevoelige schermen (`['invite','return','scan','note','paste']`), waardoor het plakscherm op de achtergrond ook wordt verlaten (terug naar `'group'` of `'home'`).

### 5. Verwijdering klembordtoegang

**Voldoet.**

- `navigator.clipboard.readText()` komt nergens meer voor in `index.html` of elders in de appcode (geverifieerd met `grep` én door de statische assert en afwijzende klembordmock in `testen/f3-7b-briefje.cjs`).
- `navigator.clipboard.writeText(noteText)` voor de kopieerknop op `S.note` is terecht behouden.
- Ook wanneer `navigator.clipboard` geheel ontbreekt (`undefined`), werkt het plakscherm zonder fouten (onafhankelijk geverifieerd).

### 6. CSS voor `#pasteBox`

**Voldoet.**

- Toegevoegd in `<style>`:
  `#pasteBox{font:inherit;width:100%;min-height:150px;border:2px solid var(--ink);border-radius:14px;padding:14px;background:var(--paper);color:var(--ink)}`
- Volledige breedte, minimaal 150px hoog en berekende stijl (border, border-radius, padding, achtergrond, tekstkleur, font) identiek aan `input`.
- Visuele controle van screenshots op 390×844 (NL) en 1280×900 (EN) toont een helder, ruim tekstvak zonder horizontale overflow en met goed contrast.

### 7. Tests, `sw.js` en oplevering

**Voldoet.**

- `testen/f3-7b-briefje.cjs` is uitgebreid met het openen van het plakscherm via de thuisknop, invullen en klikken op `"Lees briefje"`, lege/witruimte-invoer, controle op de uitlegtekst, wissen bij verlaten (`leave`), `visibilitychange` en `pagehide` (zowel op het losgekoppelde DOM-element als bij heropenen), en weigerende `clipboard.readText`-mock. Alle bestaande briefjes-, sleutelvernieuwings- en hersteltests zijn behouden.
- `sw.js`: `VERSION` verhoogd van `'16'` naar `'17'`.
- `testen/f3-3-telefoon.cjs`: SW-updatecheck bijgewerkt van versie 16 naar 17 (wachten tijdens gebruik, activeren via knop, oude cache verwijderd, offline herladen).
- `testen/f3-6-camera-only.cjs`: CSS-vergelijking met de baseline houdt specifiek rekening met de toegevoegde `#pasteBox`-regel.
- `verslagen/f3-7d-plak-scherm.md`, `HANDOFF.md`, `plan/fase-3.md` en `opdrachten/f3-7d-plak-scherm.md` zijn aanwezig en kloppend op branch `codex/f3-plak-scherm`.

---

## Controle tegen "Klaar als" en "Wat niet mag"

| Criterium | Status |
|---|---|
| 1. "Plak geheim briefje" opent een eigen scherm | Voldoet |
| 2. Uitleg over lang indrukken zichtbaar (NL & EN) | Voldoet |
| 3. Tekstvak aanwezig en bruikbaar | Voldoet |
| 4. "Lees briefje" knop werkt | Voldoet |
| 5. Leeg vak toont foutmelding | Voldoet |
| 6. Vak wordt gewist bij verlaten en achtergrond | Voldoet |
| 7. Geen `navigator.clipboard.readText()` meer in de code | Voldoet |
| 8. Alle tests slagen | Voldoet |
| 9. Geen consolefouten op 390×844 en 1280×900 | Voldoet |
| Niet toegestaan: automatisch klembord uitlezen / briefjeslogica breken / netwerkverzoeken | Geen overtredingen |

---

## Kleine opmerkingen (geen blokkade)

1. **`testen/TWEE-TELEFOONS.md` stap 7:** De handmatige testinstructie vermeldt nog *"Kies op B op Thuis **Plak geheim briefje** en sta klembordtoegang toe."* Nu het plakscherm geen klembordtoegang meer vraagt, kan die zin bij een volgende update worden aangepast naar plakken in het vak en tikken op **Lees briefje**. (Geen eis in `opdrachten/f3-7d-plak-scherm.md`.)
2. **Bestaande opmerking rond `busy`:** Net als in F3-7B/C wordt `busy = true` in `A.readNote()` pas na `readNote()` en `confirm()` gezet; geen regressie en geen blokkade.

---

## Onafhankelijk uitgevoerde verificatie

- `git diff --check main...HEAD` (`5dd21bd..da542d0`) — geen witruimtefouten.
- Volledige code-inspectie van alle gewijzigde bestanden en `grep` op `readText` in appbestanden (0 matches).
- Alle acht testscripts in `testen/*.cjs` onafhankelijk gedraaid tegen een lokale HTTP-server (`http://127.0.0.1:8177`):
  - `testen/f3-1-eenvoud.cjs` — PASS (NL/EN, 390 & 1280)
  - `testen/f3-3-telefoon.cjs` — PASS (20 combinaties + SW-update 16 → 17 + offline)
  - `testen/f3-3b-afspraak.cjs` — PASS (NL/EN, 390 & 1280)
  - `testen/f3-4-feest.cjs` — PASS (NL/EN, 390 & 360)
  - `testen/f3-5-qr-compact.cjs` — PASS
  - `testen/f3-6-camera-only.cjs` — PASS (templates, CSS incl. `#pasteBox`, v12-opslag, intervalbeheer, PNG-afmetingen)
  - `testen/f3-7a-verwijderen.cjs` — PASS (NL/EN, 390 & 1280)
  - `testen/f3-7b-briefje.cjs` — PASS (NL/EN, 390 & 1280; inclusief plakscherm, leeg vak, wissen bij verlaten/`visibilitychange`/`pagehide`, klembordmock, 0 netwerkverzoeken, 0 consolefouten)
- Aanvullende onafhankelijke Puppeteer-randgevalchecks (NL/EN op 390×844 en 1280×900 met `navigator.clipboard === undefined`):
  - Exacte berekende CSS-stijl van `#pasteBox` vergeleken met `#alias` (border, border-radius, padding, kleuren, font), volledige breedte van `#app`-inhoud, hoogte ≥ 150px, geen horizontale overflow.
  - Volledig leeg vak (`""`, 0 tekens) toont `pasteEmpty` en blijft op het plakscherm.
  - Taalwisseling op het plakscherm schakelt label/knop direct om en laat het nieuwe vak leeg.
  - `hideSensitive()` bij `st.cur === null` wist `#pasteBox` en keert terug naar `home`, met 0 netwerkverzoeken en 0 consolefouten.
- Screenshots van het plakscherm op 390×844 (NL) en 1280×900 (EN) visueel beoordeeld.

GOEDGEKEURD
