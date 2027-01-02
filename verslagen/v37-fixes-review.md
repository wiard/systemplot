# Beoordeling: versie 37 — busy-wrapper en eindafrekening

Beoordeeld: commit `47d5261` (`Fix dubbele afrekening en vul vertreknotitie in voor v37`) op branch `codex/v37-fixes` tegen `opdrachten/v37-fixes.md`.

## Samenvatting per controlepunt

| # | Controlepunt | Status |
|---|---|---|
| 1 | `A.settlePayment` zit in de `busy`-wrapper | Voldaan |
| 2 | `A.departureBook` vult `#memo` vooraf in met `Eindafrekening {codenaam}` (NL) / `Final settlement {codename}` (EN) | Voldaan |
| 3 | Nieuwe tests controleren `busy`-status en `#memo`-inhoud | Voldaan |
| 4 | Alle bestaande tests slagen nog (NL/EN, 390×844 & 1280×900, offline) | Voldaan |
| 5 | Oplevering (`VERSION` 37, `sw.js` 37, verslag, niets gepusht, geen nevenwijzigingen) | Voldaan |

## Gedetailleerde bevindingen

### 1. `A.settlePayment` in de `busy`-wrapper (`index.html:818`)
- `'settlePayment'` is toegevoegd aan de bestaande wrapper-lus `['reverseBook','shareBook','showTable','settlePayment']`.
- Daarnaast is `if(busy)return;` expliciet aan de wrapper toegevoegd vóór `busy=true; try{return await action(...args)}finally{busy=false}`. Daarmee worden niet alleen herhaalde UI-tikken via de click-listener (`index.html:359`), maar ook directe of overlappende functie-aanroepen veilig genegeerd zonder `busy` voortijdig vrij te geven.
- Geen van de vier gewrapte acties roept een van de andere gewrapte acties aan, dus er ontstaat geen blokkade door geneste aanroepen. Bij een fout of vroege return geeft `finally` `busy` altijd weer vrij.

### 2. Vooraf ingevulde notitie in `A.departureBook` (`index.html:626`)
- `A.departureBook` zet `$('memo').value=t('finalSettlement')+' '+memberName(departing.id)`.
- De vertalingen voor `finalSettlement` bestonden al in `bookText` (`index.html:654`): `"Eindafrekening"` (NL) en `"Final settlement"` (EN), en worden nergens overschreven.
- Het gebruik van `memberName(departing.id)` in plaats van `departing.name` uit de opdrachttekst is juist: `departing` bevat alleen `{gid, id}` (`index.html:624`), waardoor `departing.name` `undefined` zou opleveren. `memberName(departing.id)` levert de codenaam (`alias`) van het vertrekkende lid. Deze aanpassing is ook helder toegelicht in `verslagen/v37-fixes.md`.

### 3. Nieuwe tests (`testen/systemplot-slank.cjs`)
- **Busy-status en dubbele aanroep (`testen/systemplot-slank.cjs:126-132`):** controleert dat `busy` direct `true` is na de eerste `A.settlePayment(0)`-aanroep, `true` blijft bij een tweede gelijktijdige aanroep, na `Promise.all` weer `false` is en dat er exact één boeking bijkomt (`countBefore + 1`).
- **Memo-inhoud (`testen/systemplot-slank.cjs:209`):** controleert na `A.departureBook()` dat `#memo` gelijk is aan `'Eindafrekening ' + memberName(leaving)` (NL) of `'Final settlement ' + memberName(leaving)` (EN), naast `#bookKind === 'settled'` en `#from === leaving`.
- Beide controles draaien in Nederlands én Engels en op 390×844 én 1280×900.
- *Kleine niet-blokkerende opmerking:* het directe aanroepen van `A.settlePayment(0)` vervangt de eerdere `a.click('[data-a=settlePayment]')` in deze lus; de knop zelf wordt nog wel gerenderd en de click-delegate wordt elders in de suite getest.

### 4. Bestaande tests & oplevering
- `index.html:101`: `const VERSION=37;`.
- `sw.js:2`: `const VERSION = '37';`.
- `testen/systemplot-slank.cjs:234-243`: release-contract en offline update-test bijgewerkt naar versie 36→37.
- `verslagen/v37-fixes.md`: aanwezig, beknopt en feitelijk juist.
- Scope en git-status: alleen `index.html`, `sw.js`, `testen/systemplot-slank.cjs` en `verslagen/v37-fixes.md` gewijzigd in `47d5261`; `codex/v37-fixes` is niet gepusht naar `origin`.

## Zelf uitgevoerde verificatie

- `git show --stat 47d5261` en `git diff --check bdb07d2..47d5261`: schoon, geen witruimtefouten of nevenwijzigingen.
- `git ls-remote --heads origin`: `codex/v37-fixes` staat niet op `origin`.
- `node --check testen/systemplot-slank.cjs` en inline-JS-syntaxcontrole van `index.html` met `vm.Script`: geslaagd (`index.html JS OK`).
- Volledige Puppeteer-testsuite uitgevoerd:
  `SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer node testen/systemplot-slank.cjs`
  - `PASS all: nl 390×844`
  - `PASS all: nl 1280×900`
  - `PASS all: en 390×844`
  - `PASS all: en 1280×900`
  - `PASS offline installation, explicit update and offline reload`
  - Geen console- of runtimefouten en geen horizontale overflow.

AKKOORD
