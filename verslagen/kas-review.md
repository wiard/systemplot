# Beoordeling Kas en startscherm — versie 36

Beoordeeld op branch `codex/kas`, commit `48b6f67` (`Vereenvoudig Kas en startscherm in versie 36`) tegen `opdrachten/kas.md` (en besluit 30 in `BESLUITEN.md`). Er is geen projectcode gewijzigd.

## Samenvatting

De interface-vereenvoudiging van Kas (`index.html`), het altijd openen op de scanner met `Open bericht` op Mijn tafels, de vertalingen in NL en EN, de versieverhoging naar 36 (`index.html` en `sw.js`), het verslag (`verslagen/kas.md`) en de bijgewerkte testbestanden voldoen aan alle eisen uit `opdrachten/kas.md`. Boekingsformaat, handtekeningen, QR-structuur en opslagformaat zijn ongewijzigd gebleven; niets is gepusht.

---

## Controle van alle 12 tests uit de opdracht

| # | Controle uit `opdrachten/kas.md` | Oordeel | Bevindingen |
|---|---|---|---|
| 1 | Drie leden, A betaalt €30 voor iedereen: "Wie betaalt wie" toont twee regels van €10 naar A. | **Voldoet** | `paymentPlan()` (`index.html:716-720`) en `S.ledger` (`index.html:722`) tonen twee `.payment`-kaarten (`{Schuldenaar} → {Schuldeiser} € 10,00` / `€10.00`) met knop `Geregeld` / `Settled`. Geverifieerd in suite en aparte Chromium-proef. |
| 2 | Vier uitgaven kris-kras: het aantal betalingen is minimaal en de bedragen kloppen met de saldi. | **Voldoet** | Volgt het voorgeschreven 3-staps algoritme (netto saldo per lid en eenheid, splitsen positief/negatief, grootste schuldenaar met grootste schuldeiser matchen met stabiele tie-break op lid-id). Geverifieerd voor 3 leden (4 uitgaven → 2 betalingen, saldi exact 0) én in een eigen 4-ledenproef (zowel 2 als 3 betalingen bij 2 schuldenaars + 2 schuldeisers, saldi exact 0). |
| 3 | "Geregeld" boekt verrekend; na scannen verdwijnt de regel bij beide. | **Voldoet** | `A.settlePayment` (`index.html:726`) boekt een gewone `type: 'debt'`-verrekening via `bookSubmit('settled')` en toont de bestaande boeking-QR (`S.showQRs`). Geverifieerd zowel vanuit de schuldeiser (`systemplot-slank.cjs`) als vanuit de schuldenaar (eigen proef): na scannen verdwijnt de regel op beide toestellen. Ook voormalige/vertrokken leden kunnen worden afgerekend doordat `payer` en `selected` in `r.names` worden meegenomen (`index.html:734`). |
| 4 | Alles verrekend: "Iedereen staat quitte." | **Voldoet** | Bij lege `plan` toont `S.ledger` `t('everyoneSquare')`: `"Iedereen staat quitte."` (NL) en `"Everyone is square."` (EN). Geverifieerd in beide talen. |
| 5 | "Ik betaalde iets" met alleen bedrag en waarvoor werkt. | **Voldoet** | `S.book` (`index.html:723`) toont alleen `Bedrag` (`#amount`, `inputmode="decimal"`, `required`) en `Waarvoor` (`#memo`, `required`, `maxlength="40"`), met `#bookMore` ingeklapt en `#bookKind` als `hidden`. Lege of uitsluitend uit spaties bestaande `Waarvoor` wordt geweigerd (`index.html:367`). Standaard betaalt eigen lid voor alle leden in `EUR` en opent daarna direct de QR. |
| 6 | Onder Meer: ander aandeel, eenheid "liter water" (apart getoond), borg. | **Voldoet** | Onder `<details id="bookMore">` (`Meer` / `More`) staan `Met wie` (checkboxes, standaard allemaal aangevinkt), `Eenheid`, `Categorie` en `Dit is borg` (`#isDeposit`). Afwijkende deelnemers, eenheid `"liter water"` (apart getoond in zowel "Wie betaalt wie" als "Wat we uitgaven") en borgboeking (`type: 'deposit'`, met `#depositFields`) werken zoals gevraagd. |
| 7 | Wat we uitgaven: totaal en lijst kloppen; per categorie klopt. | **Voldoet** | `<details id="spending">` staat standaard ingeklapt met het totaal per eenheid (`expenseTotals`, `index.html:721`). Uitgeklapt toont de lijst alleen uitgaven (`type === 'expense'`, dus geen borg of verrekening) met waarvoor, bedrag en betaler, nieuwste bovenaan (datum aflopend, bij gelijke datum laatst toegevoegd bovenaan). Tikken op het totaal (`#categories > summary`) toont `Per categorie` / `By category`; `Object.create(null)` en `JSON.stringify([r.category, r.unit])` voorkomen sleutelbotsingen. |
| 8 | Borgwaarschuwing en eindafrekening bij vertrek werken nog. | **Voldoet** | De ruimte per lid staat onder "Wie betaalt wie" in `<details><summary>Ruimte</summary>` inclusief uitleg (`roomHelp`, `depositNotice`), `memberStatusHtml` en vertrokken tekorten. De borgwaarschuwing (`checkOverDeposit` + `askConfirm`) verschijnt vóór opslaan en annuleren bewaart niets. `S.departure`, `A.departureDeposit`, `A.departureBook`, `A.resumeDeparture` en `A.finishDeparture` werken nog inclusief sleutelwisseling en blijvende tekortmarkering. *(Zie kleine niet-blokkerende opmerking hieronder over `A.departureBook`.)* |
| 9 | Geen "kerfstok" of "huishoudboekje" zichtbaar in NL of EN. | **Voldoet** | `grep -inE 'kerfstok|huishoudboekje|household book|tally' index.html` geeft 0 treffers; een volledige controle van alle sleutels in `L.nl` en `L.en` geeft 0 treffers; alle geteste schermen in NL en EN zijn vrij van oude benamingen. Alle 11 gevraagde NL- en EN-vertalingen uit `opdrachten/kas.md` komen letterlijk overeen (`index.html:835-836`). |
| 10 | Ontgrendelen met bewaard scherm 'home' of 'group' opent de scanner; Open bericht zichtbaar op scanner en Mijn tafels. | **Voldoet** | `leesToestand()` (`index.html:324`) zet altijd `s: 'scan'`. Ontgrendelen na opgeslagen `home` en `group` opent `S.scan` met camera uit (`!video.srcObject`) tot een tik op `Start scanner`. `Open bericht` / `Open message` is zichtbaar op zowel `S.scan` als `S.home` (`index.html:341`, naast `Scan`), zonder overflow op 390×844 en 1280×900. |
| 11 | Bestaande boekingen uit versie 35 blijven en tellen mee. | **Voldoet** | Boekingsschema, `checkBook`, `mergeBook`, ondertekening, QR-codering en versleutelde opslag (`versie: 5`) zijn ongewijzigd. Geverifieerd in een eigen migratieproef met de echte `index.html` uit commit `fc859d5` (v35) → `48b6f67` (v36), inclusief een v35-uitgave met lege notitie, een voedseluitgave en een borg: alle boekingen laden foutloos na ontgrendelen en tellen correct mee in `Wie betaalt wie`, `Wat we uitgaven`, `Per categorie` en `Ruimte`. |
| 12 | Alle testbestanden bijgewerkt en groen; NL/EN, 390/1280 px. | **Voldoet** | `index.html` (`VERSION=36`) en `sw.js` (`VERSION = '36'`) zijn bijgewerkt; `testen/systemplot-slank.cjs` en alle 14 wrapper-ingangspunten zijn bijgewerkt naar versie 36. De volledige suite (`all`) en alle vijf gedelegeerde deelsuites (`scanner`, `ledger`, `messages`, `legacy`, `lifecycle`) zijn groen in NL/EN op 390×844 en 1280×900, inclusief offline installatie, expliciete update 35→36 en offline herladen, zonder consolefouten of horizontale overflow. |

---

## Kleine niet-blokkerende opmerkingen

1. **`A.departureBook()` vult `#memo` niet vooraf in (`index.html:626`):** Anders dan `A.departureDeposit()` (`$('memo').value=t('depositSettled')`) en `A.settlePayment()` (`$('memo').value=t('settled')`), laat `A.departureBook()` het nu verplichte veld `Waarvoor` (`#memo`) leeg. Via het gewone formulier moet de gebruiker bij een vertrek-verrekening eerst een tekst bij `Waarvoor` invullen; `testen/systemplot-slank.cjs:206` merkt dit niet op omdat die `bookSubmit('settled')` rechtstreeks aanroept. De stroom werkt wel zodra een omschrijving wordt ingevuld.
2. **`A.settlePayment` staat niet in de `busy`-wrapper (`index.html:798`):** Bij een eventuele opslagfout tijdens `A.settlePayment` blijft het scherm op `S.book` staan zonder dat `updateBookKind()` is aangeroepen. Bij normaal gebruik wisselt het scherm direct via `ga('book')` → `S.showQRs`, dus niet blokkerend.

---

## Zelf uitgevoerde verificatie

- `git show --stat 48b6f67` en volledige diff-inspectie van `index.html`, `sw.js`, `testen/systemplot-slank.cjs`, alle 14 wrapper-tests, `testen/README.md`, `plan/fase-3.md`, `HANDOFF.md` en `verslagen/kas.md`.
- `git diff --check fc859d5..48b6f67`: groen.
- `node --check testen/systemplot-slank.cjs` en inline-JS-syntaxcontrole van `index.html` met `vm.Script`: groen.
- `grep -inE 'kerfstok|huishoudboekje|household book|tally' index.html`: 0 treffers.
- Volledige suite:
  `SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer node testen/systemplot-slank.cjs` → `PASS all` voor NL/EN op 390×844 en 1280×900 + `PASS offline installation, explicit update and offline reload`.
- Alle vijf gedelegeerde testmodi (`testen/f3-1-eenvoud.cjs`, `testen/kerfstok.cjs`, `testen/f3-3b-afspraak.cjs`, `testen/f3-5b-herstel.cjs`, `testen/zes-aan-tafel.cjs`): alle groen.
- Eigen headless-Chromium-proef voor echte v35 (`fc859d5`) → v36 (`48b6f67`) migratie, alle sleutels in `L.nl`/`L.en`, spatie-only `Waarvoor`, door de schuldenaar gestarte `Geregeld`, echte klik-doorgang van `S.departure` en 4-leden kris-kras `paymentPlan`: alle geslaagd.
- Visuele inspectie van schermafbeeldingen op 390×844 en 1280×900 (`home`, `ledger`, `book`, `scan`, `departure` in NL en EN): overzichtelijk en zonder overflow.

AKKOORD
