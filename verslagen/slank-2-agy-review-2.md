# Slank 2 — agy-herbeoordeling 2

Beoordeeld op branch `codex/slank-2`, commit `9ba322a` (`Fix afspraakmelding en departing-status na agy-review`), als vervolg op `verslagen/slank-2-agy-review.md` (over `7d20bad`). Er is geen code gewijzigd.

## Oordeel

- **Fix 1 (afspraakmelding):** **Opgelost.**
- **Fix 2 (`departing`-status):** **Deels opgelost — oorspronkelijk `Terug`-pad verholpen, maar één resterend navigatiepad (`A.scan()`) laat `departing` staan.**

Voor volledige sluiting van beide punten is nog één kleine aanvulling nodig: `departing=null` in `A.scan()` (`index.html:602`).

---

## 1. Fix afspraakmelding (`index.html:574`) — Opgelost

**Gewijzigde code (`9ba322a`):**
```js
if(b.versie<=a.versie){g.afspraak=a;if(b.versie<a.versie&&(a.plek||a.datum||a.tijd))same=true}else g.afspraak=b;
```

**Bevindingen:**
- De foutieve toast bij gewone wederzijdse scans of sleutelvernieuwing zonder afspraak (`0 <= 0`) treedt niet meer op.
- De toast wordt nu uitsluitend getoond wanneer de binnenkomende afspraak strikt lager is (`b.versie < a.versie`) én de lokale afspraak daadwerkelijk inhoud heeft (`a.plek || a.datum || a.tijd`).
- `celebrate(...)` (`index.html:590`) wist een oude toast vóór `if(same)toast(t('newerAppointment'))`, zodat alleen een nieuw getriggerde melding zichtbaar wordt.

**Geverifieerd in headless Chromium:**
1. Geen afspraak op beide telefoons (`0` vs `0`): geen toast (`#toast.on = false`, tekst leeg).
2. Gelijke afspraak met gelijke versie (`8` vs `8`): lokale afspraak behouden, geen toast.
3. Lokale afspraak nieuwer (`8`, `"Plein"`) vs binnenkomend ouder (`7`, `"Oud"`): lokale afspraak behouden, toast zichtbaar in NL (`"Je hebt al een nieuwere afspraak."`) en EN (`"You already have a newer appointment."`).
4. Lokale hogere versie zonder inhoud (`9`, `plek`/`datum`/`tijd` leeg) vs binnenkomend ouder (`7`): lokale lege versie behouden, geen misleidende toast.
5. Lokale afspraak met alleen `datum` (`10`) vs binnenkomend leeg (`0`): toast zichtbaar.
6. Gelijke versie met afwijkende inhoud (`10` vs `10`): lokale afspraak behouden (niet overschreven), geen toast.
7. Binnenkomende afspraak strikt hoger (`11 > 10`): nieuwe afspraak overgenomen, geen toast.

**Kleine opmerking (niet blokkerend):** `testen/systemplot-slank.cjs` is in `9ba322a` niet uitgebreid met een expliciete regressiecontrole dat `#toast` uit blijft bij scans zonder afspraak of met gelijke afspraakversie.

---

## 2. Fix `departing`-status (`index.html:312`) — Nog één resterend pad

**Gewijzigde code (`9ba322a`):**
```js
const ga=s=>{...;if(!['departure','book','showQRs'].includes(s))departing=null;...};
```

**Wat is opgelost (geverifieerd in headless Chromium):**
- `S.departure` → `Terug` (`ga('group')`): `departing` wordt `null`; een latere `showCurrent` (`S.showQRs`) toont `[data-a=resumeDeparture]` niet meer.
- `S.departure` → `Verrekend` (`S.book`) → `Terug` (`ga('ledger')`): `departing` wordt `null`; latere `S.showQRs` toont `[data-a=resumeDeparture]` niet meer.
- `S.departure` → `Verrekend` → boeking opslaan (`S.showQRs`): `departing` blijft actief en `[data-a=resumeDeparture]` (`Eindafrekening`) is aanwezig; daarna `Terug` (`ga('ledger')`) wist `departing` naar `null` en latere `S.showQRs` toont de knop niet meer.
- De volledige vertrekstroom (`departure` → `book` → `showQRs` → `resumeDeparture` → `departure` → `finishDeparture`) blijft intact.

**Resterend gebrek (geverifieerd in headless Chromium):**
- `A.scan()` (`index.html:602`) navigeert direct zonder `ga(...)` aan te roepen:
  ```js
  A.scan=()=>{if(st.s!=='invite')clearQR();wisReserve();stopCamera();st.s='scan';draw();startCamera()};
  ```
- Op `S.showQRs` (`index.html:799`) staat rechtstreeks de knop `Scan` (`[data-a=scan]`), die `A.scan()` aanroept.
- **Reproductie:**
  1. Open `S.departure` voor een lid, kies `Verrekend` (`departureBook`), boek een regel en kom uit op `S.showQRs`.
  2. Klik op `Scan` (`[data-a=scan]`). De app staat nu op `S.scan` (een scherm buiten `departure`/`book`/`showQRs`), maar `departing` blijft gevuld (`{gid, id}`).
  3. Scan op `S.scan` een bijwerkreeks van een groepsgenoot en klik in `#scan-status` op `Laat zien` (`[data-a=showCurrent]` → `A.showTable` → `showBookURLs` → `ga('showQRs')`).
  4. Omdat `showQRs` in de uitzonderingslijst van `ga()` staat en `A.scan()` `departing` niet heeft gewist, verschijnt `[data-a=resumeDeparture]` (`Eindafrekening`) onbedoeld opnieuw op dat bijwerkscherm.
- *(Ter nuancering: klikken op `Mijn tafels`, `Laat zien` (`showWhat`) of `Open bericht` vanaf `S.scan` loopt wel via `ga(...)` en wist `departing` alsnog. Ook `A.erase()` op `index.html:352` wist `departing` niet expliciet, al is dat via de UI alleen bereikbaar na `ga('settings')` of `hideSensitive`.)*

**Aanbevolen herstel:**
- Zet `departing=null;` in `A.scan()` (`index.html:602`), en uit defensieve netheid ook in `A.erase()` (`index.html:352`).
- Voeg een korte regressiecontrole in `testen/systemplot-slank.cjs` toe voor zowel de afspraaktoast (geen toast zonder afspraak) als het wissen van `departing` bij `Terug` én `Scan`.

---

## Zelf uitgevoerde verificatie

- `git show 9ba322a`: alleen de twee verwachte éénregelige wijzigingen in `index.html`.
- `git diff --check db85d4f..9ba322a`: groen.
- `node --check testen/systemplot-slank.cjs` en inline-JS-syntaxcontrole met `vm.Script`: groen.
- Volledige suite zelf gedraaid:
  `SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer gtimeout 240 node testen/systemplot-slank.cjs < /dev/null`
  Uitkomst: `PASS all` voor `nl 390×844`, `nl 1280×900`, `en 390×844`, `en 1280×900` en `PASS offline installation, explicit update and offline reload` (26s).
- Gerichte proeven in headless Chromium (zonder codewijziging) voor alle zeven afspraakscenario's (NL/EN) en de vier `departing`-navigatiepaden (`Terug` vanaf `departure`, `book`, `showQRs`, en `Scan` vanaf `showQRs` gevolgd door bijwerken + `showCurrent`).
