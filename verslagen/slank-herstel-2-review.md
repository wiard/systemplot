# Herbeoordeling tweede herstelronde `slank-herstel-2` (`codex/systemplot-slank`)

**Oordeel: GOEDGEKEURD**

Beoordelaar: agy  
Branch: `codex/systemplot-slank` (`9d95c02`) ten opzichte van vorige review (`6e1c233`)  
Opdracht: `opdrachten/slank-herstel-2.md`  
Vorige review: `verslagen/slank-herstel-review.md`  
Herstelverslag: `verslagen/slank-herstel-2.md`

Beide blokkades uit `verslagen/slank-herstel-review.md` zijn schoon, minimaal en wiskundig/functioneel correct opgelost. De P-256-decompressie is naast de Chromium-suite ook live geverifieerd in native Apple WebKit (`WKWebView`, macOS 15.6.1 / Safari 18.6), waar directe 33-byte imports nog steeds falen met `DataError` maar alle gedecomprimeerde 65-byte sleutels slagen bij zowel `importKey('raw', ...)` als `crypto.subtle.verify`. De branch is wat deze review betreft gereed voor samenvoegen (fysieke cameratest op twee telefoons inclusief iOS Safari blijft aanbevolen als praktische eindcontrole).

---

## Controle per punt

### 1. P-256 decompressie: 33-byte sleutels naar 65 bytes vóór `importKey` — **Opgelost**

- **Draadformaat behouden:** `encodeBookQR` (`index.html:721`) verstuurt nog steeds 33 bytes gecomprimeerd binnen AES-GCM (`pub[0] = 2 + (raw[64] & 1)` gevolgd door `x`).
- **Decompressie (`decompressP256`, `index.html:728-736`):**
  - Valideert lengte (`compressed.length !== 33`) en SEC1-prefix (`0x02` of `0x03`).
  - Parst `x` met `BigInt` en controleert `x < p`.
  - Gebruikt de exacte NIST P-256-parameters (`p = 0xFFFFFFFF00000001000000000000000000000000FFFFFFFFFFFFFFFFFFFFFFFFn`, `a = -3`, `b = 0x5AC635D8AA3A93E7B3EBBD55769886BC651D06B0CC53B0F63BCE3C3E27D2604Bn`).
  - Berekent `square = ((x*x%p*x - 3n*x + b) % p + p) % p` (correct voor negatieve tussenwaarden) en `y = square^((p+1)/4) mod p` met modulaire machtsverheffing (geldig omdat $p \equiv 3 \pmod 4$).
  - Verifieert `y * y % p === square` (wijst niet-kwadratische resten / punten buiten de kromme af) en past pariteit aan via `y = p - y` wanneer `Number(y & 1n) !== (compressed[0] & 1)`. Omdat P-256 priemorde heeft (geen 2-torsiepunten), komt $y = 0$ op de kromme niet voor.
  - Schrijft `0x04 || x || y` in big-endian naar een 65-byte `Uint8Array`, inclusief eventuele voorloopnullen in `x` of `y`.
- **Integratie (`decodeBookQR`, `index.html:742`):**
  - Roept `decompressP256(plain.slice(0,33))` aan direct vóór `crypto.subtle.importKey('raw', ..., {name:'ECDSA', namedCurve:'P-256'}, true, ['verify'])`.
  - Alle overige `crypto.subtle.importKey`-aanroepen in `index.html` zijn nagelopen (`:239, :271, :280, :288, :314, :460-461, :644-645, :661, :721, :742`): geen andere plek importeert een `raw` P-256-sleutel.
- **Live verificatie:**
  - **Native Apple WebKit (`WKWebView`, macOS 15.6.1 / Safari 18.6, `AppleWebKit/605.1.15`):** Op 20 vers gegenereerde P-256-sleutels (11× `0x02`, 9× `0x03`) faalden alle 20 directe 33-byte `importKey('raw', ...)`-aanroepen met `DataError: Data provided to an operation does not meet requirements`. Na `decompressP256` kwamen alle 20 sleutels byte-voor-byte overeen met de 65-byte `raw`-export, slaagden alle 20 `importKey('raw', ...)`-aanroepen en verifieerden alle 20 een echte ECDSA-SHA256-handtekening (`20/20`).
  - **Node WebCrypto stresstest:** 100 verse sleutels (50× `0x02`, 50× `0x03`) voor beide pariteiten (`y` én `p - y`, met controle `y1 + y2 === p` en ECDSA-verificatie), kleine `x`-waarden met 31 voorloopnullen (`x = 0..19`: 8 geldige krommepunten geslaagd, 12 niet-krommepunten afgewezen) en ongeldige invoer (lengte 32/65, prefix `0x04`, `x = p`, `x = 2^256 - 1` allemaal afgewezen).

---

### 2. `checkOverDeposit`: bestaand tegoed en overslaan betaler bij uitgaven — **Opgelost**

- **`checkOverDeposit` (`index.html:697`):**
  ```js
  const checkOverDeposit=(entries,newDebt,memberId,unit)=>{const deposits=depositBalances(entries);if(!deposits[unit]?.[memberId])return 0;const debts=bookBalances(entries);const currentBal=debts[unit]?.[memberId]||0,afterBal=currentBal-newDebt,afterDebt=Math.max(0,-afterBal),deposit=deposits[unit]?.[memberId]||0;return deposit<afterDebt?deposit-afterDebt:0};
  ```
  - Sluit exact aan op de opdracht: vertrekt vanuit het getekende huidige saldo (`currentBal`), berekent het saldo na boeking (`afterBal = currentBal - newDebt`), leidt daaruit de resulterende schuld af (`afterDebt = Math.max(0, -afterBal)`) en vergelijkt met de borg (`deposit`).
  - Behoudt de vroege retour `0` wanneer een lid geen borg (of teruggedraaide borg `0`) heeft in die eenheid.
  - Bestaand positief tegoed van de ontvangende schuldeiser bij `verrekend` telt nu correct mee: bij € 5 borg voor beide leden en € 10 schuld/tegoed geeft een verrekening van € 10 `afterBal = 0`, `afterDebt = 0`, resultaat `0` (geen foutieve borgwaarschuwing). Bij te hoge terugbetaling (bijv. € 15,01 → `-1` cent; € 16,00 → `-100` cent) en bij verdere schuld van de schuldenaar (€ 1,00 → `-600` cent) blijft de borgwaarschuwing correct actief.
- **Betaler overslaan bij `expense` (`bookSubmit`, `index.html:708`):**
  - `if(id==='expense'&&memberId===payer)continue;` slaat bij een uitgave uitsluitend de betaler over.
  - Omdat de betaler bij een uitgave voor zijn eigen aandeel netto `0` muteert en voor de aandelen van overige deelnemers tegoed opbouwt, krijgt de betaler geen foutieve borgwaarschuwing meer, terwijl andere gedeelde deelnemers met borg nog steeds worden gecontroleerd.
- **Kleine bestaande randnotitie (niet blokkerend):** `bookSubmit` gebruikt in de waarschuwingslus `Math.floor(total/selected.length)` terwijl `parts` op regel 709 eventuele restcenten toekent aan de eerste `total % selected.length` deelnemers (hoogstens 1 cent verschil op de exacte borggrens). Dit bestond al vóór deze herstelronde en is geen blokkade.

---

### 3. Beoordeling van de tests (`testen/systemplot-slank.cjs`) — **Correct**

Alle gevraagde tests zijn aanwezig, toetsen de juiste regressies en slagen in alle vier taal-/schermmaatcombinaties én in de offline-updatecontrole:

| # | Vereiste test (`opdrachten/slank-herstel-2.md`) | Locatie in `testen/systemplot-slank.cjs` | Beoordeling |
|---|---|---|---|
| 1 | P-256 decompressie naar 65 bytes + geslaagde `importKey` | `:40-44` | **Goed.** Toetst zowel `0x02` als `0x03`, controleert lengte 65, prefix `0x04`, pariteit, byte-voor-byte gelijkheid voor de echte sleutelpariteit en geslaagde `importKey('raw', ...)`. Onderschept daarnaast `crypto.subtle.importKey` tijdens echte QR-decodering om de Safari/WebKit-beperking (`byteLength !== 65` → `DataError`) af te dwingen en verifieert `window.rawP256Imports > 0`. |
| 2 | `checkOverDeposit` met borg voor schuldenaar én schuldeiser bij terugbetalen tegoed (`confirmationsAsked === 0`) | `:110-120` | **Goed.** Zet € 5 borg voor zowel schuldenaar (`b`) als schuldeiser (`a`) en € 10 schuld/tegoed op, controleert eerst dat echte overschrijdingen wél waarschuwen (`-100` en `-600`), boekt daarna `settled` van € 10 met `confirmationsAsked === 0` en saldi `{0, 0}`, en toetst ook dat een betaler bij `expense` boven eigen borg geen bevestiging krijgt. |

**Kleine niet-blokkerende observaties over de tests:**
- Op regel 118 vinkt de uitgaventest alleen `st.memberId` aan (`e.checked = e.value === st.memberId`), waardoor het saldo van de betaler netto `0` blijft i.p.v. daadwerkelijk tegoed op te bouwen zoals het commentaar erboven zegt; de test raakt en bewijst de `id==='expense' && memberId===payer`-overslag echter wel direct en geïsoleerd. Een extra mededeler met borg had daarnaast expliciet kunnen aantonen dat niet-betalers wél gewaarschuwd blijven.
- De P-256-test toetst geen ongeldige invoer van `decompressP256` (foutieve lengte, prefix `0x04`, `x >= p`, niet-krommepunt); die randgevallen zijn in deze review apart geverifieerd en correct bevonden.

---

## Opleverhygiëne

- `index.html:97`: `const VERSION=33;`
- `sw.js:2`: `const VERSION = '33';` (alle 16 `ASSETS` aanwezig; offline-updatetest in `testen/systemplot-slank.cjs` controleert update `32 → 33` en opschoning van cache `tafel-offline-32`).
- `verslagen/slank-herstel-2.md`, `HANDOFF.md` en `plan/fase-3.md` zijn nauwkeurig en transparant bijgewerkt.
- Geen ongevraagde wijzigingen of nieuwe features in commit `9d95c02`.

---

## Uitgevoerde verificatie

- Volledige inspectie van `git show 9d95c02` (`index.html`, `sw.js`, `testen/systemplot-slank.cjs`, `verslagen/slank-herstel-2.md`, `HANDOFF.md`, `plan/fase-3.md`) en audit van alle `importKey`-aanroepen in `index.html`.
- `git diff --check 6e1c233..9d95c02`: schoon.
- `node --check testen/systemplot-slank.cjs` en `vm.Script`-syntaxcontrole op het inline `<script>` in `index.html`: geslaagd.
- `SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer node testen/systemplot-slank.cjs`: **PASS** (`nl`/`en` op `390×844` en `1280×900`, plus offline installatie, expliciete update `32 → 33` en offline herladen).
- **Native Apple WebKit-verificatie (`WKWebView`, macOS 15.6.1 / Safari 18.6):** 20/20 verse P-256-sleutels (11× `0x02`, 9× `0x03`) faalden met 33 bytes (`DataError`) en slaagden na `decompressP256` op zowel `importKey('raw', ...)` als `crypto.subtle.verify`.
- **Node WebCrypto- en randgevaltest:** 100 sleutels (beide pariteiten), voorloopnullen (`x = 0..19`), ongeldige `decompressP256`-invoer en `checkOverDeposit`-grenswaarden (`1000`, `1500`, `1501`, `1600`, teruggedraaide borg, andere eenheid): alle geslaagd.
