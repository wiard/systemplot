# Beoordeling commit `d5b83ec` (F3-11b: Herstel op versie 21)

**Oordeel: GOEDGEKEURD**

Beoordelaar: agy  
Branch: `codex/f3-herstel`  
Beoordeelde commit ten opzichte van `main` (`70fb522`): `d5b83ec` (`Herstel bevestiging groepssleutel en iPhone-camera-uitleg`)  
Opdracht: `opdrachten/f3-11b-herstel.md`

Alle gevraagde verbeteringen zijn exact, minimaal en schoon uitgevoerd zonder nevenwijzigingen in andere functionaliteit. De volledige testsuite (`testen/*.cjs`, 11 scripts) is onafhankelijk gedraaid en slaagt volledig.

---

## Punt-voor-punt controle tegen `opdrachten/f3-11b-herstel.md`

### Wat te bouwen

#### 1. Nieuwe sleutel onderaan met bevestiging — Voldoet
- **Positie en visuele afzondering (`index.html:33`, `index.html:320`):**
  - In `S.group` is `${button('renewGroupKey','renewGroupKey')}` verplaatst van direct onder `Nodig uit` naar het allerlaatste element van het groepsscherm, na de veiligheidstip (`<p>${t('safety')}</p>`) en de scanknop (`${button('scan','scan')}`), binnen `<div class="group-key">…</div>`.
  - De CSS-regel `.group-key{margin-top:40px;padding-top:16px;border-top:1px solid var(--ink)}` zorgt voor ruime witruimte en een duidelijke scheidingslijn met hoog contrast op de limoengroene achtergrond (`#CCFF33` / `#17112B`), visueel geverifieerd via de schermopname van het groepsscherm op 390 px.
- **Exacte bevestigingsvraag (`index.html:98`, `index.html:157`):**
  - `L.nl.renewConfirm`: `"Iedereen ligt eruit en moet jouw code opnieuw scannen. Doorgaan?"` — letterlijk gelijk aan de opdracht.
  - `L.en.renewConfirm`: `"Everyone is locked out and must scan your code again. Continue?"` — letterlijk gelijk aan de opdracht.
- **Gedrag bij annuleren en bevestigen (`index.html:615-624`):**
  - `A.renewGroupKey` controleert direct op de eerste regel `if(!k||!confirm(t('renewConfirm')))return;`, consistent met `A.erase` en `A.removeMember`.
  - **Bij "Nee" / annuleren:** directe terugkeer vóór `busy = true`, `kringPak`, `store.set`, `moment = null`, `clearQR()`, `showRescan = true` en `A.invite()`. Er verandert niets aan toestand, opslag of scherm.
  - **Bij "Ja" / bevestigen:** voert de bestaande vernieuwingsroute ongewijzigd uit (`seq + 1`, nieuwe kringsleutel, ledenlijst teruggebracht tot `[member()]`, opslaan via `store.set`, `moment = null`, `clearQR()`, `showRescan = true` en openen van het uitnodigscherm via `A.invite()`).

#### 2. Camera-uitleg iPhone — Voldoet
- **`L.nl.cameraSteps` (`index.html:98`):**
  1. `Open Instellingen`
  2. `Tik op Apps en dan op Safari (oudere iPhone: direct op Safari)`
  3. `Tik op Camera en kies Vraag of Sta toe`
  4. `Kom terug en tik op Probeer opnieuw`
- **`L.en.cameraSteps` (`index.html:157`):**
  1. `Open Settings`
  2. `Tap Apps, then Safari (older iPhone: Safari directly)`
  3. `Tap Camera and choose Ask or Allow`
  4. `Come back and tap Try again`
- Alle vier de stappen in zowel Nederlands als Engels komen teken voor teken overeen met de opdracht.
- `cameraInstructions()` (`index.html:593`) gebruikt `t('cameraSteps')` voor `/iPhone|iPad/` en laat de Android-stappen ongemoeid.

#### 3. Cache — Voldoet
- `sw.js:2`: `const VERSION = '22';` (verhoogd van `'21'` naar `'22'`, overige regels ongewijzigd).
- Het updatepad van cache 20 naar cache 22 met behoud van groepsopslag en offline herladen wordt getest en slaagt in `testen/f3-3-telefoon.cjs`.

---

### Wat niet mag

- **Geen andere functionaliteit wijzigen — Voldoet:** De diff in `index.html` beperkt zich uitsluitend tot de vijf gevraagde plekken (`.group-key`, `L.nl`, `L.en`, `S.group`, `A.renewGroupKey`); in `sw.js` wijzigt alleen `VERSION`.
- **Geen netwerkverzoeken — Voldoet:** Geen netwerkverzoeken toegevoegd; `testen/f3-11-compact.cjs` bevestigt `requests === []` gedurende de volledige groepsflow.

---

### Oplevering en criteria ("Klaar als")

| # | Criterium | Status |
|---|---|---|
| 1 | "Nieuwe sleutel voor de groep" staat onderaan het groepsscherm | Voldoet (`index.html:33,320`, visueel gecontroleerd) |
| 2 | Klikken op de knop toont een bevestigingsvraag | Voldoet (`index.html:98,157,615`) |
| 3 | Bij "Nee" verandert er niets | Voldoet (`index.html:615`, getest in `f3-11-compact.cjs`) |
| 4 | Bij "Ja" wordt de sleutel vernieuwd en het uitnodigscherm geopend | Voldoet (`index.html:616-623`, getest in `f3-11-compact.cjs`) |
| 5 | Camera-uitleg iPhone toont de vier nieuwe stappen in NL en EN | Voldoet (`index.html:98,157,593`, getest in `f3-11-compact.cjs`) |
| 6 | VERSION is 22 | Voldoet (`sw.js:2`, getest in `f3-3-telefoon.cjs`) |
| 7 | Alle bestaande tests in `testen/*.cjs` slagen (na aanpassing) | Voldoet (11/11 geslaagd) |
| 8 | agy goedgekeurd | **Voldoet** |
| — | Commits op branch `codex/f3-herstel` | Voldoet (`d5b83ec` op `codex/f3-herstel`) |
| — | Verslag in `verslagen/f3-11b-herstel.md` | Voldoet (volledig, feitelijk en transparant) |

---

## Beoordeling testaanpassingen

- `testen/f3-11-compact.cjs`: controleert nu de positie onderaan (laatste kind van `#app`, na `[data-a=scan]`), echte `confirm`-dialogen voor zowel annuleren als accepteren in NL/EN op 390 en 1280 px, exacte vraagteksten, ongewijzigde toestand en opslag bij annuleren, nieuwe sleutel/`seq`/ledenlijst/uitnodiging bij accepteren, en de exacte vier iPhone/iPad-camerastappen.
- `testen/f3-3-telefoon.cjs`: werkt het cache-updatepad bij van `20 → 21` naar `20 → 22`.
- `testen/f3-6-camera-only.cjs`: zondert uitsluitend de nieuwe `.group-key`-CSS-regel uit van de historische baseline-vergelijking; alle overige CSS en schermtemplates blijven onverkort getoetst.

---

## Niet-blokkerende observaties

1. **Ongebruikte sleutel `cameraIphone` in `L.nl` en `L.en` (`index.html:98`, `157`):** Bevat nog de oudere eendelige string uit F3-11 (`Open Instellingen → Safari → Camera → Sta toe`), maar wordt nergens in de code gebruikt omdat `cameraInstructions()` uitsluitend `t('cameraSteps')` leest. Niet blokkerend.
2. **Knoplabels van `confirm()`:** Net als bij `A.erase` en `A.removeMember` gebruikt `A.renewGroupKey` de browserbevestiging waarvan de knoplabels door het besturingssysteem worden bepaald (bijv. *Annuleer / OK* in plaats van letterlijk *Nee / Ja*), terwijl de vraag de app-taal volgt. Consistent met de rest van de app en netjes gedocumenteerd in `verslagen/f3-11b-herstel.md`.
3. **Statusadministratie in `plan/fase-3.md`:** Kan bij het samenvoegen op `main` worden bijgewerkt voor taak 11b (en taak 11, die al op `main` staat). Niet blokkerend.

---

## Onafhankelijk uitgevoerde verificatie op `d5b83ec`

- `git diff --stat main..HEAD` en `git diff --check main..HEAD`: schoon (exitcode 0), exact 9 bestanden geraakt.
- Volledige testsuite (alle 11 scripts in `testen/*.cjs`) zelfstandig uitgevoerd tegen lokale HTTP-server (`http://127.0.0.1:8018`) in headless Chromium:
  - `testen/f3-1-eenvoud.cjs`: geslaagd (`nl`/`en`, 390/1280)
  - `testen/f3-11-compact.cjs`: geslaagd (`nl`/`en`, 390/1280)
  - `testen/f3-3-telefoon.cjs`: geslaagd (`nl`/`en`, 390/1280, alle 5 modi + cache-update 20 → 22 en offline herladen)
  - `testen/f3-3b-afspraak.cjs`: geslaagd (`nl`/`en`, 390/1280)
  - `testen/f3-4-feest.cjs`: geslaagd (`nl`/`en`, 390/360)
  - `testen/f3-5-qr-compact.cjs`: geslaagd
  - `testen/f3-6-camera-only.cjs`: geslaagd (`nl`/`en`, 390/1280 + PNG-afmetingen)
  - `testen/f3-7a-verwijderen.cjs`: geslaagd (`nl`/`en`, 390/1280)
  - `testen/f3-7b-briefje.cjs`: geslaagd (`nl`/`en`, 390/1280)
  - `testen/f3-8-boodschap.cjs`: geslaagd (`nl`/`en`, 390/1280)
  - `testen/f3-9-deelmenu.cjs`: geslaagd (`nl`/`en`, 390/1280)
- Visuele controle van de gegenereerde schermopname van het groepsscherm op 390 px: de knop "Nieuwe sleutel voor de groep" staat los onderaan na de veiligheidstip en de knop "Scan", gescheiden door witruimte en een duidelijke scheidingslijn.

---

## Eindoordeel

**GOEDGEKEURD** — Commit `d5b83ec` op branch `codex/f3-herstel` voldoet punt voor punt aan `opdrachten/f3-11b-herstel.md` en is gereed voor samenvoegen.
