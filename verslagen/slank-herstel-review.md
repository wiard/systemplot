# Herbeoordeling herstelronde `slank-herstel` (`codex/systemplot-slank`)

**Oordeel: AFGEKEURD (twee gerichte fixes nodig vóór samenvoegen)**

Beoordelaar: agy  
Branch: `codex/systemplot-slank` (`6e1c233`, appcommit `c8fcc9c`) ten opzichte van vorige review (`0d8a579`)  
Opdracht: `opdrachten/slank-herstel.md`  
Vorige review: `verslagen/systemplot-slank-review.md`  
Herstelverslag: `verslagen/slank-herstel.md`

De herstelronde lost de QR-grootte, het korte lidnummerformaat, de fragmentreeks voor grote oude regels, de versleutelde 29-byte header, de `importBook`-ledenbug en de scan-debounce netjes en strak op. Alle 6 gevraagde tests zijn toegevoegd en de volledige Chromium-suite (`testen/systemplot-slank.cjs`) slaagt.

Toch komen bij deze herbeoordeling **twee concrete blokkades** aan het licht die eerst opgelost moeten worden:

1. **WebKit/Safari (iOS & macOS) weigert 33-byte gecomprimeerde P-256-sleutels in `decodeBookQR` (`index.html:732`):** Live geverifieerd op macOS 15.6.1 / Safari 18.6 (`WKWebView`): `crypto.subtle.importKey('raw', <33 bytes>, {name:'ECDSA', namedCurve:'P-256'}, ...)` gooit `DataError: Data provided to an operation does not meet requirements`, terwijl dezelfde sleutel in 65-byte ongecomprimeerd formaat slaagt. Elke iPhone/iPad (alle iOS-browsers gebruiken WebKit) en macOS Safari weigert hierdoor **elke** boeking-QR en `Bijwerken`-QR in versie 32 als `bookInvalid`.
2. **`checkOverDeposit` bij `Verrekend` waarschuwt nu onterecht de schuldeiser wanneer die óók borg heeft (`index.html:696-697, 707-708`):** De richtingswissel voorkomt de foutieve waarschuwing voor de aflossende schuldenaar, maar omdat `checkOverDeposit` via `memberRoom` een positief tegoed afkapt op `0` (`Math.max(0, -saldo)`), krijgt de ontvangende schuldeiser nu een foutieve borgwaarschuwing zodra de aflossing groter is dan zijn eigen borg — zelfs als zijn saldo daarna exact `€ 0,00` is.

---

## Controle per punt

### 1. QR-grootte: leden als kort nummer (1–6), notitie max 40 tekens, reeks bij >600 tekens — **Opgelost**

- **Korte lidnummers (1–6):** `bookSubmit` (`index.html:705, 709`) slaat voor zowel `deposit` als `expense`/`debt`/`settled` `names` op als `Object.fromEntries(bookMembers().map((m,i)=>[m.id,String(i+1)]))`. Bestaande/historische regels en handtekeningen blijven intact.
- **Notitie max 40 tekens:** `bookFields()` (`index.html:693`) zet `<input id="memo" maxlength="40">`, terwijl `checkBook` (`index.html:664`) `<= 200` blijft toestaan voor oude v30-regels.
- **Live gemeten QR-grootte en `jsQR`-scanbaarheid bij 6 leden (viewport 390×844, `.qr` = 342×342 px):**

| Scenario (6 leden) | URL-lengte | Aantal QR's | QR-versie | Modules | `jsQR` op schermafbeelding |
|---|---:|---:|---:|---:|---|
| Lege notitie (`EUR`) | 472–473 | 1 | 15 | 77×77 | **Geslaagd** |
| 40 tekens cijfers (`1234567890`×4, zoals in test) | 486–492 | 1 | 15 | 77×77 | **Geslaagd** |
| 40 tekens NL-tekst (`Boodschappen markt en bakkerij zaterdag!`) | 522–524 | 1 | 16 | 81×81 | **Geslaagd** |
| 40 tekens willekeurige ASCII | 533 | 1 | 16 | 81×81 | **Geslaagd** |
| 40 tekens NL + eenheid `liter water` | 534 | 1 | 16 | 81×81 | **Geslaagd** |
| `Bijwerken` (`syncQRs`) op 6-leden-boeking met 40 tekens NL | 522 | 1 | 16 | 81×81 | **Geslaagd** |
| Tegenboeking (`reverseBook`) op 6-leden-boeking met 40 tekens NL | 542 | 1 | 16 | 81×81 | **Geslaagd** |
| 40 tekens UTF-8/emoji (20 emoji) | 582–584 | 1 | 16 | 81×81 | **Geslaagd** |
| Grote oude v30-regel (200 CJK-tekens + lange namen) | 485 (4×) + 190 (1×) | 5 | 15 | 77×77 | **Geslaagd** |

- **Reeks bij >= 600 tekens (`bookQRs`, `decodeBookQR`):**
  - `bookQRs` (`index.html:725`) splitst zodra `url.length >= 600` in blokken van 210 bytes, elk verpakt in een afzonderlijk met AES-GCM (versie 3) beveiligd fragment van hoogstens ~485 tekens.
  - Werkt voor alle routes: nieuwe boekingen (`appendBook`), delen (`A.shareBook`), tegenboekingen (`A.reverseBook`) en `Bijwerken` (`syncQRs`).
  - `decodeBookQR` (`index.html:731`) verzamelt fragmenten in `bookFragments` (begrensd tot 16 actieve reeksen en max 64 fragmenten, ondersteunt ontvangen buiten volgorde, weigert conflicterende herdefinities en blokkeert geneste v3-in-v3 met `if(full[0]!==2)throw Error()`). `bookFragments` wordt gewist door `clearQR()` (`index.html:534`) en komt niet in opslag terecht.

---

### 2. Publieke sleutel binnen AES-GCM, 33 bytes gecomprimeerd, niets leesbaars in header — **Blokkade op WebKit/Safari (pakketformaat zelf is in orde)**

- **Pakketformaat en versleuteling (in orde):**
  - `bookPacket` (`index.html:719`) bouwt een header van precies **29 bytes**: byte `0` = formaatversie (`2` voor boeking, `3` voor fragment), bytes `1..16` = 16-byte `gid`, bytes `17..28` = verse willekeurige 12-byte `iv`.
  - De volledige 29-byte header wordt als `additionalData` (AAD) aan AES-GCM gebonden (live bevestigd: een bitflip in de header faalt bij ontsleutelen).
  - Binnen AES-GCM staan de 33-byte SEC1-gecomprimeerde P-256-sleutel (`pub[0] = 2 + (raw[64] & 1)` gevolgd door `x`), de 64-byte `sig`, 10-byte reeksinformatie en de deflate-gecomprimeerde payload. Ook bij versie-3-fragmenten zitten reeks-id, index en totaal volledig binnen AES-GCM.
  - Live bevestigd: geen bytes van de publieke sleutel (gecomprimeerd of `x`-coördinaat), handtekening of aantallen komen leesbaar in het pakket voor; twee aanroepen op dezelfde boeking geven verschillende IV's en volledig verschillende ciphertexts; oude versie-1-pakketten worden geweigerd.
- **Blokkade — Apple WebKit / Safari weigert 33-byte `raw` import (`index.html:732`):**
  - `decodeBookQR` importeert de 33-byte gecomprimeerde sleutel rechtstreeks met:
    ```js
    await crypto.subtle.importKey('raw', plain.slice(0, 33), {name:'ECDSA', namedCurve:'P-256'}, true, ['verify'])
    ```
  - Chromium accepteert 33-byte gecomprimeerde punten in `importKey('raw', ...)`, maar **Apple WebKit niet**. Live getest in een native `WKWebView` op deze machine (macOS 15.6.1, Safari 18.6):
    - 65-byte ongecomprimeerd (`0x04 || x || y`): `uncompressed65: true`
    - 33-byte gecomprimeerd (`0x02/0x03 || x`): `DataError: Data provided to an operation does not meet requirements`
  - Omdat alle browsers op iPhone en iPad verplicht WebKit gebruiken (en `index.html` expliciet iOS Safari ondersteunt), faalt het scannen van elke boeking-QR op iOS en macOS Safari. (In `verslagen/slank-herstel.md` werd dit risico al eerlijk genoemd als ongetest.)
  - **Aanbevolen fix:** Behoud het compacte 33-byte gecomprimeerde formaat op de draad (binnen AES-GCM), maar decomprimeer in `decodeBookQR` het punt met ~8–10 regels `BigInt`-rekenwerk ($p = 2^{256}-2^{224}+2^{192}+2^{96}-1$, $p \equiv 3 \pmod 4$, dus $y = (x^3 - 3x + b)^{(p+1)/4} \bmod p$ met pariteitskeuze uit `0x02`/`0x03`) naar 65 bytes (`0x04 || x || y`) vóór `crypto.subtle.importKey('raw', ...)` (waarbij Web Crypto zelf controleert dat het punt op P-256 ligt en de ECDSA-handtekening verifieert).

---

### 3. `importBook` wijzigt geen leden meer — **Opgelost**

- `importBook` (`index.html:680-687`) voegt geen leden meer toe uit `r.names` en werpt bij historische regels met verwijderde leden geen `Error('full')` meer in een volle tafel van 6 actieve leden.
- Volledige controle op alle schrijfplekken van `leden` in `index.html` bevestigt dat de ledenlijst uitsluitend wordt gewijzigd bij: nieuwe groep (`make`), toetreden via uitnodigings-QR (`processCode` voor `#i=`), lid verwijderen (`removeMember`), sleutel vernieuwen (`renewGroupKey`) en laden/migratie (`leesToestand`).
- **Twee kleine aandachtspunten (geen blokkade):**
  - `if(members.length===st.k[gid].leden.length&&...)` op regel 685 bevat een onschuldige overgebleven lengtevergelijking (altijd waar nu `members` niet meer wijzigt).
  - Gevolg van punt 1 + 3 samen: op `S.ledger` valt `memberName(id)` (`index.html:689`) voor een verwijderd lid of een lid dat men niet wederzijds via `#i=` heeft gescand terug op `r.names[id]`, wat bij nieuwe boekingen een kaal nummer zoals `"1"` of `"3"` is. Dat volgt direct uit de gekozen opzet, maar is goed om te weten.

---

### 4. `checkOverDeposit` bij `verrekend`: richtingswissel eerst — **Gedeeltelijk opgelost (blokkerende bug voor schuldeiser met borg)**

- In `bookSubmit` (`index.html:707-708`) is de richtingswissel voor `settled` verplaatst vóór de `checkOverDeposit`-lus:
  ```js
  if(id==='settled'){const other=selected[0];selected[0]=payer;payer=other}
  const entries=kringGegevens.get(st.cur).boek||[],unit=$('unit').value.trim();
  for(const memberId of selected){const newDebt=Math.floor(total/selected.length);const over=checkOverDeposit(entries,newDebt,memberId,unit);...}
  ```
  De aflossende schuldenaar (`from`) krijgt daardoor geen foutieve borgwaarschuwing meer.
- **Blokkade — foutieve waarschuwing voor de ontvangende schuldeiser wanneer die borg heeft:**
  - `checkOverDeposit` (`index.html:697`) roept `memberRoom` (`index.html:696`) aan, die `debt = Math.max(0, -(debts[unit]?.[id] || 0))` berekent. Een positief tegoed van de schuldeiser wordt daarbij op `0` gezet en weggegooid.
  - **Live gereproduceerd:**
    - `Zeewind` en `Maanlicht` hebben ieder `€ 5,00` borg.
    - `Maanlicht` is `€ 10,00` schuldig aan `Zeewind` (`balBefore`: `Maanlicht = -1000`, `Zeewind = +1000`).
    - `Maanlicht` verrekent `€ 10,00` aan `Zeewind` (`settled`, `Van = Maanlicht`, `Aan = Zeewind`, `€ 10`).
    - Saldo na boeking: `balAfter = { Maanlicht: 0, Zeewind: 0 }` (geen van beiden heeft schuld).
    - **Resultaat:** `bookSubmit` vraagt bevestiging met **`"Zeewind staat dan € 5,00 boven zijn borg."`**!
  - In een tafel met borg — waarin juist meerdere of alle leden borg inleggen — treedt dit op bij iedere aflossing die groter is dan de borg van de schuldeiser.
  - **Aanbevolen fix:** Bereken in `checkOverDeposit` de werkelijke resulterende schuld vanaf het huidige getekende saldo:
    ```js
    const afterDebt = Math.max(0, -((debts[unit]?.[memberId] || 0) - newDebt));
    return deposits[unit][memberId] < afterDebt ? deposits[unit][memberId] - afterDebt : 0;
    ```
    Daarmee krijgt een schuldeiser die tot `€ 0` wordt terugbetaald geen waarschuwing, maar bij een echte te hoge terugbetaling die de schuldeiser zelf boven zijn borg in de min drukt wel. (Bonus: sla bij `expense` ook `memberId === payer` over, omdat de betaler netto tegoed opbouwt.)

---

### 5. Debounce van herhaalde scans — **Opgelost (met kleine UX-kanttekening)**

- `scanCameraCode` (`index.html:537`) controleert `cameraScan.value === value && now - cameraScan.at < 1000` en schrijft `cameraScan = {value, at: now}` **synchroon vóór `await processCode(value)`**.
- `startCamera` (`index.html:539`) reset `cameraScan` bij starten en stuurt gedetecteerde codes via `scanCameraCode`.
- Gevolg: geen 60×/s herverwerken en geen race-condition tijdens een lopende `processCode`; een andere QR-code wordt onmiddellijk verwerkt.
- **Kleine kanttekening (geen blokkade):** Omdat `showBookURLs` elke 3,5 s van QR wisselt (en een enkele boeking-QR op het scherm blijft), zal een stilgehouden camera na 1000 ms dezelfde QR alsnog elke seconde opnieuw verwerken en de toast herstarten. Een iets ruimere venstertijd (bijv. 4000 ms) of het bijwerken van `cameraScan.at` zolang dezelfde code in beeld blijft, voorkomt ook dat.

---

## Beoordeling van de tests (`testen/systemplot-slank.cjs`)

Alle 6 gevraagde tests uit `opdrachten/slank-herstel.md` zijn aanwezig en slagen in Chromium (`PASS all` voor `nl`/`en`, `390×844`/`1280×900`, plus offline/update-test; ook `node --check` en `git diff --check` zijn schoon). Inhoudelijke controle toont wel enkele concrete zwakke plekken in de tests:

| # | Vereiste test | Aanwezig in `testen/systemplot-slank.cjs` | Beoordeling |
|---|---|---|---|
| 1 | QR-grootte: 6 leden + 40 tekens < 600 tekens | Ja (`:64-68`) | **Grotendeels goed.** Gebruikt `1234567890`×4 (extra goed comprimeerbaar, 492 tekens) i.p.v. niet-repeterende tekst (522–534 tekens, ook < 600) en scant de 6-leden-QR niet met `jsQR`. |
| 2 | Publieke sleutel: geen leesbare sleutel, header 29 bytes (`ver`/`gid`/`iv`) | Ja (`:51, :67-68`) | **Goed voor formaat, blinde vlek voor WebKit.** Bewijst 29-byte header + AAD + `0x02`/`0x03` binnen AES-GCM. Draait alleen in Chromium, waardoor de WebKit `DataError` onopgemerkt bleef. |
| 3 | `importBook`: verwijderde leden keren niet terug bij Bijwerken | Ja (`:33, :113-120`) | **Redelijk, kan scherper.** In `:116-120` scant `b` zijn eigen `replay` (regels die `b` al heeft), waardoor `importBook` op de early-return (`index.html:685`) eindigt i.p.v. `mergeBook`/`saveBookGroup` te doorlopen voor een nieuwe historische regel met het verwijderde lid. |
| 4 | `checkOverDeposit`: geen foutieve waarschuwing bij `verrekend` | Ja (`:104-105`) | **Onvolledig.** Geeft alleen schuldenaar `b` een borg en geeft schuldeiser `a` geen borg en geen bestaand tegoed. Mist daardoor Blokkade 2 (foutieve waarschuwing voor schuldeiser met borg). |
| 5 | Debounce: twee identieke scans binnen 1 s → 1 actie/toast | Ja (`:107`) | **Voldoende voor kern, beperkt.** Mockt `processCode` en verifieert gelijktijdige dubbele aanroep (`scanCalls === 1`); test niet dat een andere code direct erna wel doorgaat en controleert geen toast. |
| 6 | Reeks voor grote boekingen (oude v30-regel) | Ja (`:70-72`) | **Goed.** Test een echte grote ondertekende regel via `syncQRs`, meerdere QR's < 600 tekens, weergave in `showQRs` en volledige reconstructie buiten volgorde. |

---

## Opleverhygiëne en overige punten

- **Versie- en releasehygiëne (in orde):** `VERSION=32` in `index.html:97`, `VERSION = '32'` in `sw.js:2`, alle 16 `ASSETS` aanwezig, `verslagen/slank-herstel.md` volledig en transparant, niets gepusht, geen ongewenste features toegevoegd, `git diff --check 0d8a579..6e1c233` schoon.
- **Kleine restpunten (niet blokkerend, deels buiten scope van deze herstelopdracht):**
  - `qrTooLarge` staat nog ongebruikt in `L.nl`/`L.en` (`index.html:756-757`).
  - `showBookURLs` start ook bij één enkele QR nog een 3,5 s-interval en toont `1 / 1`.
  - De uitnodigings-QR bij lange `codeRedText` (300–500 tekens) uit de vorige review viel buiten `opdrachten/slank-herstel.md` en is ongewijzigd.

---

## Uitgevoerde verificatie

- Volledige inspectie van `git diff 0d8a579..6e1c233` (`index.html`, `sw.js`, `testen/systemplot-slank.cjs`, `verslagen/slank-herstel.md`, `HANDOFF.md`, `plan/fase-3.md`) en audit van alle `leden`-mutaties in `index.html`.
- `SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer node testen/systemplot-slank.cjs`: **PASS** (`nl`/`en`, `390×844`/`1280×900` en offline/update).
- Live Chromium-verificatie (390×844):
  - QR-lengtes, QR-versies en echte `jsQR`-scantests op 6-leden-boekingen (0–40 tekens NL, willekeurige ASCII, custom unit, emoji, tegenboeking, `syncQRs`) en grote gefragmenteerde v30-regels.
  - Crypto- en headercontrole: 29-byte header, AAD-integriteit, afwezigheid van publieke sleutel in wire-bytes, verse IV's per aanroep, afwijzing van v1-pakketten.
  - Reproductie van Blokkade 2: `settled` van `€ 10` bij borg van `€ 5` voor beide leden geeft onterecht `"Zeewind staat dan € 5,00 boven zijn borg."` terwijl `balAfter` voor beiden `0` is.
- Live Apple WebKit-verificatie (`WKWebView`, macOS 15.6.1 / Safari 18.6):
  - Reproductie van Blokkade 1: `importKey('raw', <65B>, P-256)` slaagt (`true`), `importKey('raw', <33B>, P-256)` faalt met `DataError: Data provided to an operation does not meet requirements`.

---

## Nodig voor goedkeuring

1. **Decomprimeer 33-byte P-256-sleutels vóór `crypto.subtle.importKey` in `decodeBookQR`** (zodat iOS Safari / WebKit, Firefox en Chromium allemaal dezelfde 33-byte gecomprimeerde sleutels kunnen inlezen), met een unit-/integratietest die de decompressie naar 65 bytes (`0x04 || x || y`) en Web Crypto-import controleert (bij voorkeur ook geverifieerd in WebKit).
2. **Corrigeer `checkOverDeposit`** zodat positief tegoed van de ontvanger meetelt bij het bepalen van de nieuwe schuld, en breid test 4 uit met een scenario waarin zowel schuldenaar als schuldeiser borg hebben en de schuldeiser een bestaand tegoed terugbetaald krijgt (`confirmationsAsked === 0`).
3. *(Aanbevolen bij het bijwerken van de tests)* Laat test 3 een nog niet aanwezige historische regel met het verwijderde lid importeren in een volle 6-ledentafel, en gebruik in test 1 niet-repeterende tekst van 40 tekens.
