# Beoordeling commit `9f9acdd` (F3-11: Compacte groepstoegang)

Beoordelaar: agy  
Branch: `codex/f3-compact`  
Commit: `9f9acdd` (ten opzichte van `main` `5e5ab89`)  
Opdracht: `opdrachten/f3-11-compact.md`

## Oordeel

**AFGEKEURD — 1 blokkerend herstelpunt**

Vrijwel de gehele opdracht is schoon, compact en kloppend uitgevoerd: één scan geeft direct toegang met optionele terugcode, het lege thuisscherm toont de twee grote startknoppen, cameraweigering geeft platformspecifieke genummerde stappen, de waarschuwing vermeldt `systemplot.com`, "Nieuwe sleutel voor de groep" vernieuwt sleutel en wist overige leden, `sw.js` staat op versie 21 en de instellingenpagina op `0.1.2`, en alle 11 testscripts in `testen/*.cjs` slagen.

Er zit echter één concreet functioneel gebrek in de **automatische QR-verversing na kort appwisselen (en na terugkeer van `scan` naar `invite`)**: de QR-code verloopt daardoor zichtbaar op het scherm zonder tijdig te verversen.

---

## Blokkerend herstelpunt

### 1. Uitnodigings-QR ververst niet vóór verlopen na kort appwisselen of bezoek aan `scan`

**Waar:** `index.html:529` (`syncInviteRefresh`), `index.html:625` (`visibilitychange`) en `index.html:299` (`ga('invite')`).

**Wat er gebeurt:**
1. Op `t = 0s` opent de uitnodiger het uitnodigscherm (`QR_TTL = 300000`, `exp = t0 + 300s`). `syncInviteRefresh()` start `setInterval(() => A.invite(), 240000)`.
2. Tussen `t = 60s` en `t = 240s` (bijv. op `t = 180s`, wanneer de gebruiker kort naar WhatsApp wisselt om `systemplot.com` door te sturen zoals de waarschuwing vraagt) gaat `document.hidden` naar `true`. `hideSensitive(true)` roept `syncInviteRefresh()` aan, wat `clearInterval(inviteTimer); inviteTimer = null` uitvoert.
3. Vijf seconden later (`t = 185s`) keert de gebruiker terug (`document.hidden === false`). De controle `pendingList.at(-1)?.exp <= Date.now() + 60000` is `false` (`300s <= 245s` is onwaar; er resteert nog 115 s).
4. Vervolgens roept de `else`-tak `syncInviteRefresh()` aan, die een **volledig nieuw** interval van `240000` ms start vanaf `t = 185s`. De eerstvolgende verversing staat daardoor pas gepland op `t = 425s` — **125 seconden nádat de getoonde QR-code op `t = 300s` al is verlopen**.
5. Hetzelfde gebeurt bij navigeren van `invite` → `scan` → `Terug` (`ga('invite')`): `A.scan` wist `inviteTimer` en `ga('invite')` herstart blind een nieuw 240 s-interval zonder te controleren of de code bijna of al verlopen is.

**Onafhankelijk gereproduceerd (Puppeteer tegen `9f9acdd`):**
- Bij wisselen op `t = 180s` en terugkeren op `t = 185s`:
  - `qrRefreshedOnReturn: false`
  - `remainingMsAtReturn: 114982` (~115 s resterend tot verlopen)
  - `nextScheduledRefreshMsFromReturn: 240000`
  - `nextRefreshAfterExpiryByMs: 125019` (ververst pas > 2 minuten ná verlopen)

Dit botst direct met eis 2 ("De code is vijf minuten geldig (was twee). De timer ververst de QR automatisch voordat die verloopt. ... Kort wisselen naar een andere app laat de uitnodiging bestaan") en criteria 3 en 4 van *Klaar als*.

**Gewenste oplossing:**
- Bereken bij het (her)plannen van de verversing de resterende tijd tot `exp - 60000` op basis van `pendingList.at(-1)?.exp` en `Date.now()`:
  - Als `exp <= Date.now() + 60000`: ververs direct (`A.invite()`), ook bij terugkeer via `ga('invite')` vanuit `scan`.
  - Als de resterende tijd kleiner is dan `240000` ms: plan eerst een eenmalige `setTimeout` voor die resterende tijd (die `A.invite()` aanroept en daarna het reguliere 240 s-ritme hervat, of werk volledig met `setTimeout` op basis van `exp - 60000 - Date.now()` — let daarbij op de `setInterval(..., 240000)`-hooks in `testen/f3-3b-afspraak.cjs` en `testen/f3-6-camera-only.cjs`).
  - Ruim een eventuele uitstaande `setTimeout` netjes op bij verlaten/achtergrond/`clearQR()`.
- Voeg een regressietest toe in `testen/f3-11-compact.cjs` die een korte appwissel rond `t = 180s` simuleert en controleert dat de geplande verversing vóór `exp` valt (en dat terugkeer vanaf `scan` bij een bijna verlopen QR direct ververst).

---

## Punt-voor-punt controle tegen `opdrachten/f3-11-compact.md`

### 1. Eén scan is genoeg — Voldoet

- `processCode` (`index.html:567-568`) slaat de nieuwkomer na het scannen van een uitnodigings-QR (`#i=`) direct op in `st.k[p.gid]` en `st.kies`, bereidt de optionele terugcode (`qrURL`, `returnName`) alvast voor, zet `st.s = 'joined'`, tekent het scherm en toont `celebrate('joined')`. Bij een identieke afspraak blijft `toast(t('alreadyHave'))` ná `celebrate('joined')` behouden.
- `S.joined` (`index.html:579`) toont de juichende mascotte, `<h1>Je bent binnen!</h1>` / `You're in!`, primaire knop `Klaar` / `Done` (`ga('group')`) en secundaire knop `Laat je naam zien` / `Show your name` (`A.showName`).
- `A.showName` (`index.html:580`) opent `S.return` (`index.html:582`) zonder `clearQR()` aan te roepen, met `Laat dit aan {naam} zien` / `Show this to {naam}` en de bestaande terug-QR. Zonder terugscan blijft de ledenlijst van de uitnodiger ongewijzigd.

### 2. Uitnodigscherm — Voldoet deels (zie blokkerend punt 1)

- Kop boven de QR (`index.html:581`): `<h1>${t('letScan')}</h1>` → `"Laat iedereen dit scannen"` / `"Let everyone scan this"`.
- Geldigheidsduur (`index.html:394`): `QR_TTL = 300000` (5 minuten). `processCode` accepteert en weigert op basis van `QR_TTL`.
- `wakeLock` (`index.html:527-528`): `syncInviteWake()` vraagt `navigator.wakeLock.request('screen')` wanneer `st.s === 'invite' && !document.hidden`, geeft hem vrij bij verlaten of achtergrond, voorkomt dubbele aanvragen via `wakePending`, herstelt bij `release`-event en doet niets als `navigator.wakeLock` ontbreekt of weigert.
- Kort wisselen naar een andere app (`index.html:624-626`): `visibilitychange` gebruikt `hideSensitive(true)`, waardoor `invite` (inclusief `qrURL`, `pendingList` en `showRescan`) bewaard blijft. Vergrendelen na 5 minuten (`LOCK_AFTER`), sluiten (`pagehide` → `hideSensitive()`) en navigeren naar een ander scherm (`ga()` behalve `invite` ↔ `scan`) wissen de uitnodiging met `clearQR()`.
- Verwijderde tweestappenteksten: `step1`, `step2` en `scanThem` zijn verwijderd uit `L.nl`, `L.en` en de rest van `index.html`; de scanknop op `S.invite` heet nu gewoon `Scan`.
- **Gebrek:** automatische verversing na kort appwisselen of terugkeer van `scan` schuift door naar ná `exp` (zie blokkerend punt 1).

### 3. Thuisscherm zonder groep — Voldoet

- `S.home` (`index.html:316`): als `st.kies.length === 0` verdwijnt de oude lege-staattekst (`empty`) en verschijnen exact twee primaire knoppen (`.pri`):
  - `"Ik begin een groep"` / `"I'm starting a group"` → `ga('make')`
  - `"Ik doe mee"` / `"I'm joining"` → `A.scan()` (opent direct de scanner)
- `"Lees iets geheims"` / `"Read something secret"` (`pasteNote`) verschijnt pas zodra `st.kies.length > 0`.
- Visueel gecontroleerd op 390×844: helder, geen overflow.

### 4. Camera geweigerd — Voldoet (met kleine HTML-opmerking)

- `startCamera` (`index.html:533`) vult `#scan-status` bij weigering/onbeschikbaarheid met `cameraInstructions()` (`index.html:590`), met `epoch === scanEpoch`-bescherming tegen vertraagde fouten na verlaten van het scherm.
- Platformdetectie via `/iPhone|iPad/.test(navigator.userAgent)`:
  - **iPhone/iPad (4 genummerde stappen):** exact conform opdracht in NL en EN (`Open Instellingen`, `Tik op Safari (of de naam van de browser)`, `Tik op Camera`, `Kies Sta toe`).
  - **Overig/Android (3 genummerde stappen):** exact conform opdracht in NL en EN (`Tik op het slotje in de adresbalk`, `Tik op Sitemachtigingen (of Toestemmingen)`, `Zet Camera aan`).
- Eindigt met knop `"Probeer opnieuw"` / `"Try again"` (`data-a="retryCamera"`) die `location.reload()` aanroept (`index.html:589`).
- Zie niet-blokkerende opmerking 1 over `<p>`-nesting in `#scan-status`.

### 5. Waarschuwing bij de code — Voldoet

- `L.nl.inviteWarning` en `L.en.inviteWarning` komen teken voor teken overeen met de opdracht en vermelden `systemplot.com`.
- Oude sleutel `warning` is verwijderd uit beide talen en `S.invite` toont `<p>${t('inviteWarning')}</p>`.

### 6. Leden die niet teruggescand zijn — Voldoet

- Onder `.members` en `Nodig uit` op `S.group` (`index.html:319`) staat `${button('renewGroupKey','renewGroupKey')}` (`"Nieuwe sleutel voor de groep"` / `"New key for the group"`).
- `A.renewGroupKey` (`index.html:612-621`):
  - verhoogt `seq` (`seq: g.seq + 1`) en genereert een nieuwe willekeurige 32-byte kringsleutel via `kringPak(updated)`;
  - vervangt `leden` door `[member()]` (alleen jezelf);
  - bewaart de nieuwe toestand versleuteld via `store.set(next)`;
  - wist eerdere QR-status, zet `showRescan = true` en opent `A.invite()`.
- Op `S.invite` staat boven de kop en QR `<p role="status">${t('renewNotice')}</p>`: `"Laat iedereen die erbij hoort opnieuw scannen."` / `"Let everyone who belongs scan again."`.
- Oude leden kunnen nieuwe berichten (en briefjes) niet meer ontsleutelen totdat zij de nieuwe code scannen.

### 7. Teksten — Voldoet

Alle tien gevraagde sleutels zijn geautomatiseerd vergeleken tegen de tabel in `opdrachten/f3-11-compact.md` en komen in zowel `L.nl` als `L.en` teken voor teken overeen:
`letScan`, `showName`, `startGroup`, `joinGroup`, `tryAgain`, `cameraIphone`, `cameraAndroid`, `inviteWarning`, `renewGroupKey`, `renewNotice`.

De verwijderde sleutels `step1`, `step2`, `scanThem` en `warning` komen nergens meer voor in `index.html`. NL en EN hebben een identieke set sleutels.

### 8. Cache en versie — Voldoet

- `sw.js:2`: `const VERSION = '21';`.
- `index.html:323`: `<p>${t('version')} 0.1.2</p>`.
- `testen/f3-3-telefoon.cjs` verifieert de echte serviceworker-update van versie 20 (met echte HTML uit commit `5e5ab89`) naar versie 21 met behoud van een bestaande groep uit cache 20 en offline heropenen.

---

## Controle "Wat niet mag" en "Klaar als"

| Eis / Criterium | Status |
|---|---|
| Geen netwerkverzoeken buiten de cache | Voldoet (statisch en dynamisch gecontroleerd; 0 verzoeken) |
| Ledenlijst nooit naar server of in een log | Voldoet |
| Geen handmatige tijdstippen; `Date.now()` en `setTimeout`/`setInterval` | Voldoet |
| Geen externe bibliotheken toegevoegd | Voldoet |
| 1. Direct in de groep na scannen ("Je bent binnen!") | Voldoet |
| 2. Terugcode optioneel via "Laat je naam zien" | Voldoet |
| 3. Uitnodigingen 5 min geldig en verversen automatisch | **Voldoet niet volledig** (timer schuift na korte appwissel / `scan`-terugkeer door tot ná verloop) |
| 4. Kort wisselen wist de uitnodiging niet | Voldoet (maar interactie met timer veroorzaakt punt 3) |
| 5. Leeg thuisscherm toont "Ik begin een groep" en "Ik doe mee" | Voldoet |
| 6. Camera geweigerd toont platforminstructies en "Probeer opnieuw" | Voldoet |
| 7. Waarschuwing bij QR vermeldt `systemplot.com` | Voldoet |
| 8. "Nieuwe sleutel voor de groep" vernieuwt sleutel, wist ledenlijst, toont uitnodigscherm | Voldoet |
| 9. Zes profielen scannen dezelfde code en lezen dezelfde geheime boodschap | Voldoet (`testen/f3-11-compact.cjs`) |
| 10. Groep uit versie 20 (cache 20) blijft bestaan na update naar versie 21 | Voldoet (`testen/f3-3-telefoon.cjs`) |
| 11. Alle bestaande tests in `testen/*.cjs` slagen | Voldoet (alle 11 geslaagd) |
| 12. agy goedgekeurd | Nog niet (wacht op herstel van blokkerend punt 1) |

Oplevering op branch `codex/f3-compact` en verslag in `verslagen/f3-11-compact.md` zijn aanwezig en netjes bijgewerkt (inclusief eerlijke vermelding dat agy-review nog openstond).

---

## Kleine, niet-blokkerende opmerkingen

1. **Ongeldige HTML5-nesting in `S.scan` (`index.html:583`, `590`):** `#scan-status` is een `<p>`-element, maar krijgt bij cameraweigering via `.innerHTML` een `<p>`, `<ol>` en `<button>` ingevoegd. Een `<div id="scan-status" role="alert"></div>` levert geldige HTML op zonder visuele verandering.
2. **Ongebruikte sleutels in `L` en asymmetrie bij camerastappen:**
   - `empty` en `rescanNotice` zijn na deze wijziging ongebruikt in `L.nl` en `L.en`.
   - `A.removeMember` gebruikt via het gedeelde `showRescan` nu `renewNotice` in plaats van `rescanNotice` (tekstueel vrijwel gelijk; `testen/f3-7a-verwijderen.cjs` blijft slagen).
   - De iOS-stappen staan in `L.*.cameraSteps`, terwijl de Android-stappen inline in `cameraInstructions()` staan en `cameraIphone`/`cameraAndroid` (verplicht uit de tabel in sectie 7) ongebruikt in `L` blijven staan.
3. **Async-guard na `store.set` in `A.renewGroupKey` (`index.html:618-619`):** Net als in het bestaande `A.removeMember` staat `if (generation !== opslagGeneratie || !opslagKey) return;` vóór `await store.set(next)`, niet ook direct erna. Toevoegen na `await store.set(next)` (zoals in `A.readNote` en `processCode`) voorkomt dat in-memory `st` kan worden teruggezet als tijdens opslaan wordt vergrendeld of gewist.
4. **Defensieve `wakeLock`-vrijgave (`index.html:528`):** `lock.release().catch(() => {})` en `inviteWake?.release().catch(() => {})` voorkomen eventuele onafgehandelde promise-rejections bij het vrijgeven.

---

## Onafhankelijk uitgevoerde verificatie

- `git diff --check main...HEAD`: schoon (exitcode 0).
- Geautomatiseerde controle van alle 10 gevraagde tekstsleutels in `L.nl`/`L.en` en verwijdering van `step1`, `step2`, `scanThem`, `warning`: alle exact akkoord.
- Statische controle op verboden patronen (`fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`, `console.*`, externe scripts): geen overtredingen.
- Volledige testsuite (alle 11 scripts in `testen/*.cjs`) zelfstandig gedraaid in Chromium tegen lokale HTTP-server (`http://127.0.0.1:8017`): alle 11 geslaagd (exitcode 0).
- Visuele controle op 390×844 van leeg Thuis, Groep, Uitnodigscherm (normaal en na sleutelvernieuwing), Gejoined-scherm en cameraweigering (iPhone en Android).
- Onafhankelijke Puppeteer-reproductie van de uitnodigingstimer na kort appwisselen op `t = 180s..185s`: bevestigt dat verversing pas 125 s ná het verlopen van de QR gepland staat.
