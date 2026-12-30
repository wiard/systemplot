# Herbeoordeling commit `37a97ac` (F3-11: Compacte groepstoegang)

**Oordeel: GOEDGEKEURD**

Beoordelaar: agy  
Branch: `codex/f3-compact`  
Beoordeelde commits ten opzichte van `main` (`5e5ab89`):
- basisimplementatie: `9f9acdd` (`Maak groepstoegang compact met optionele terugscan`)
- herstelcommit na eerste afkeuring (`verslagen/f3-11-compact-review.md`): `37a97ac` (`Herstel QR-verversingsdeadline na appwissel en scan`)  
Opdracht: `opdrachten/f3-11-compact.md`

Het blokkerende punt uit de eerste beoordeling — de QR-verversingstimer na kort appwisselen en na terugkeer vanuit `scan` — is schoon en volledig opgelost. Commit `37a97ac` raakt uitsluitend `index.html`, `testen/f3-11-compact.cjs` en `verslagen/f3-11-compact.md`. Alle 11 testscripts in `testen/*.cjs` slagen en aanvullende onafhankelijke randgevalcontroles op de timerlogica bevestigen het verwachte gedrag.

---

## Controle herstelpunt (`37a97ac`)

### 1. QR-verversingsdeadline na kort appwisselen en bezoek aan `scan` — Opgelost

**Gewijzigde code:** `index.html:396`, `index.html:529-532`, `index.html:627`.

- `stopInviteRefresh()` (`index.html:529`) ruimt nu zowel `inviteTimer` (`clearInterval`) als `inviteDeadline` (`clearTimeout`) op en zet beide op `null`. Zowel `syncInviteRefresh()` als `clearQR()` gebruiken deze helper, zodat achtergrond, navigatie naar `scan`, verlaten van het uitnodigscherm, `pagehide`, wissen en vergrendelen altijd beide timers opruimen.
- `syncInviteRefresh()` (`index.html:531`) berekent bij ieder (her)plannen de resterende tijd tot één minuut vóór verlopen op basis van de actieve QR:
  `remaining = exp - 60000 - Date.now()`
  - **Deadline bereikt of voorbij (`remaining <= 0`):** roept direct `A.invite()` aan. Dat dekt zowel terugkeer na appwisselen voorbij `t = 240s` (of zelfs voorbij `t = 300s` zolang de achtergrondtijd onder `LOCK_AFTER` blijft) als terugkeer vanuit `scan` via `ga('invite')` met minder dan 60 seconden resterend.
  - **Nog geldig maar korter dan 240 s (`0 < remaining < 240000`):** plant een eenmalige `inviteDeadline = setTimeout(() => A.invite(), remaining)` op het exacte oorspronkelijke verversingsmoment `exp - 60000`, naast het bestaande 240 s-interval (`inviteTimer`) dat compatibel blijft met de timerhooks in `testen/f3-3b-afspraak.cjs` en `testen/f3-6-camera-only.cjs`.
  - **Geen dubbele verversing:** omdat `A.invite()` geen `await` bevat, lopen `draw()` → `syncInviteRefresh()` → `stopInviteRefresh()` synchroon zodra `inviteDeadline` afgaat. Het oude interval wordt dus direct geannuleerd en vervangen door een vers 240 s-ritme voor de nieuwe QR, terwijl de vorige nog niet verlopen uitnodiging voor de resterende 60 s in `pendingList` blijft voor optionele terugscans.
  - **Meerdere korte appwissels op rij:** bij elke terugkeer wordt `remaining` opnieuw vanaf dezelfde oorspronkelijke `exp` berekend, waardoor de verversingsdeadline nooit voorbij `t = 240s` (en dus nooit voorbij `exp` op `t = 300s`) kan opschuiven.
- De `visibilitychange`-handler (`index.html:627`) is vereenvoudigd naar `if (st.s === 'invite') syncInviteRefresh()`, omdat de `remaining <= 0`-controle nu centraal in `syncInviteRefresh()` zit en daardoor uniform werkt voor zowel `visibilitychange` als `ga('invite')` en taalwissel (`A.taal`).

### 2. Regressietest en verslag — Voldoet

- `testen/f3-11-compact.cjs:26-50` controleert nu expliciet:
  - opruiming van beide timers (`inviteTimer === null && inviteDeadline === null`) bij naar de achtergrond gaan op `t = 180s`;
  - behoud van de QR bij terugkeer op `t = 185s`, met `inviteDeadline` gepland op exact `55000` ms (`exp - 60000`, oftewel `t = 240s`);
  - daadwerkelijke verversing wanneer die deadline op `t = 240s` afgaat (nieuwe `qrURL` en verse `exp - Date.now() === 300000`);
  - opruiming bij openen van `scan`, behoud van een verse QR bij terugkeer via `ga('invite')`, en directe verversing bij terugkeer uit `scan` met nog `59000` ms geldigheid;
  - opruiming van beide timers bij verlaten naar `group` en herstel van klok/timers vóór de overige testscenario's.
- `verslagen/f3-11-compact.md` is onder *Herstel QR-timer na review* helder en feitelijk bijgewerkt.

---

## Samenvatting criteria (`opdrachten/f3-11-compact.md`)

| Eis / Criterium | Status |
|---|---|
| Geen netwerkverzoeken buiten de cache | Voldoet |
| Ledenlijst nooit naar server of in een log | Voldoet |
| Geen handmatige tijdstippen (`Date.now()` en `setTimeout`/`setInterval`) | Voldoet |
| Geen externe bibliotheken toegevoegd | Voldoet |
| 1. Direct in de groep na scannen ("Je bent binnen!") | Voldoet |
| 2. Terugcode optioneel via "Laat je naam zien" | Voldoet |
| 3. Uitnodigingen 5 min geldig en verversen automatisch (ook na appwissel / `scan`) | **Voldoet** (hersteld in `37a97ac`) |
| 4. Kort wisselen wist de uitnodiging niet | Voldoet |
| 5. Leeg thuisscherm toont "Ik begin een groep" en "Ik doe mee" | Voldoet |
| 6. Camera geweigerd toont platforminstructies en "Probeer opnieuw" | Voldoet |
| 7. Waarschuwing bij QR vermeldt `systemplot.com` | Voldoet |
| 8. "Nieuwe sleutel voor de groep" vernieuwt sleutel, wist ledenlijst, toont uitnodigscherm | Voldoet |
| 9. Zes profielen scannen dezelfde code en lezen dezelfde geheime boodschap | Voldoet |
| 10. Groep uit versie 20 (cache 20) blijft bestaan na update naar versie 21 | Voldoet |
| 11. Alle bestaande tests in `testen/*.cjs` slagen | Voldoet (11/11 geslaagd) |
| 12. agy goedgekeurd | **Voldoet** |

---

## Niet-blokkerende observaties

- De vier kleine, niet-blokkerende opmerkingen uit de eerste review (`verslagen/f3-11-compact-review.md`) zijn ongewijzigd en blijven niet-blokkerend.
- Klein detail bij `37a97ac`: wanneer `ga('invite')` via `draw()` in `syncInviteRefresh()` direct `A.invite()` aanroept (bij `remaining <= 0`), rendert `app.innerHTML = S[st.s]()` daarna nog een tweede keer met dezelfde reeds vernieuwde `qrURL` en `exp`. Dat is onschadelijk (identieke DOM, timers worden niet gereset) en niet blokkerend.

---

## Onafhankelijk uitgevoerde verificatie op `37a97ac`

- `git diff --check main...HEAD` en `git diff --check 9f9acdd..37a97ac`: schoon (exitcode 0).
- `git diff --stat 9f9acdd..37a97ac`: bevestigt dat alleen `index.html`, `testen/f3-11-compact.cjs` en `verslagen/f3-11-compact.md` zijn aangepast.
- Volledige testsuite (alle 11 scripts in `testen/*.cjs`) zelfstandig gedraaid in Chromium tegen lokale HTTP-server (`http://127.0.0.1:8019`): alle 11 geslaagd (exitcode 0), inclusief `f3-11-compact.cjs`, `f3-3-telefoon.cjs`, `f3-3b-afspraak.cjs` en `f3-6-camera-only.cjs` in NL/EN op 390 en 1280 px.
- Aanvullende onafhankelijke Puppeteer-controle op 8 timerrandgevallen tegen `index.html` uit `37a97ac`:
  1. Drie opeenvolgende korte appwissels (`60→65s`, `180→185s`, `220→225s`): QR blijft staan, deadline blijft exact op `t = 240s` zonder drift.
  2. Afgaan van `inviteDeadline` op `t = 240s`: oude interval opgeruimd, nieuwe QR in DOM, `exp = now + 300000`, eerdere `pendingList`-invoer blijft behouden.
  3. Appwissel voorbij `t = 240s` (`180→250s`, `< LOCK_AFTER`): ververst direct bij terugkeer.
  4. Appwissel voorbij `t = 300s` (`180→310s`, delta `130s < LOCK_AFTER`): ververst direct bij terugkeer.
  5. `invite` → `scan` → `ga('invite')` na 30 s: bewaart QR en plant `inviteDeadline` op exact `210000` ms (`t = 240s`).
  6. `invite` → `scan` → `ga('invite')` op `t = 241s` (59 s over): ververst direct, DOM `.qr` toont de nieuwe code, exact 1 actief interval en geen timeout.
  7. `pagehide` vanaf `invite`: ruimt beide timers en `pendingList` op.
  8. Appwissel `>= 300s` (`LOCK_AFTER`): vergrendelt naar `lock` en ruimt beide timers en `pendingList` op.

---

## Eindoordeel

**GOEDGEKEURD** — Commit `37a97ac` verhelpt het blokkerende probleem met de QR-verversingstimer volledig. De branch `codex/f3-compact` voldoet aan alle eisen van `opdrachten/f3-11-compact.md` en is gereed voor samenvoegen.
