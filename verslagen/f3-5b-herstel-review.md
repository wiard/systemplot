# Herbeoordeling branch `codex/f3-5-sneller` (F3-5 + F3-5b herstel)

**Oordeel: GOEDGEKEURD**

Beoordelaar: agy  
Branch: `codex/f3-5-sneller` ten opzichte van `main` (`6d4f3e0`)  
Beoordeelde commits:
- `e8a2112f490a592defdc71686aa728db12e39a8e` (`Laat nieuwe gebruikers direct meedoen via uitnodigingslink`)
- `4bc9dcea8ad70abc640ee89a4ede4625386a6f18` (`Herstel invited-bugs uit F3-5 review`)

Eerdere review: `verslagen/f3-5-sneller-meedoen-review.md`  
Herstelopdracht: `opdrachten/f3-5b-herstel.md`

Alle drie de blokkerende bugs en de kleinere timer-bug uit de eerdere review zijn overtuigend en schoon opgelost, inclusief het opruimen van de ongebruikte tekstsleutels en een nieuwe deterministische regressietest (`testen/f3-5b-herstel.cjs`). De branch is klaar om samen te voegen naar `main`.

---

## Controle op de 4 bugs uit de eerdere review

### 1. Foutafhandeling `#invited`: behoud taal, wis timer — **Opgelost**
- In de `catch`-tak van de `submit`-listener (`index.html:373`) staat nu:
  ```js
  if(id==='you'||id==='invited'){resetAdmission();st.s='you';draw()}
  ```
- `resetAdmission()` (`index.html:546`) bewaart `st.taal`, roept `clearAdmission()` aan (`pendingAdmission = null; clearTimeout(admissionTimer); admissionTimer = null`), verhoogt `opslagGeneratie`, zet `opslagKey = null`, `zout = null`, `st = leeg()`, herstelt `st.taal`, zet `joinedFromInvite = false` en leegt `kringGegevens`.
- Daarna tekent `draw()` het scherm `you` (waar `#status` aanwezig is) en toont `index.html:374` de foutmelding.
- Gevolg: een handmatige taalwissel op `invited` gaat bij foutieve invoer niet meer verloren, de uitnodigingstimer kan niet meer achterblijven en een later ingelogde gebruiker niet naar `expired` sturen, en een daaropvolgende klik op `NL / EN` schrijft niets naar `localStorage`.
- *Toelichting op schermkeuze:* Omdat `opdrachten/f3-5b-herstel.md` vroeg om `pendingAdmission` en `admissionTimer` in dit foutpad altijd te wissen en `S.invited` direct uit `pendingAdmission` leest, is terugvallen op `st.s = 'you'` de enige consistente en crashvrije keuze (ook netjes verantwoord in `verslagen/f3-5b-herstel.md`).

### 2. Toestands- en opslaglek bij verloop/afbreken — **Opgelost**
- **Tijdens `store.get(pass)` en `maakKey(doel)` (`index.html:270, 346-350`):**
  - `afgebroken()` controleert `admission !== pendingAdmission || epoch !== scanEpoch || document.hidden || expireAdmission()` direct na `await store.get(pass)` én na `await maakKey(doel)`.
  - Bij afbreken volgt altijd `resetAdmission()`, en alleen als `st.s === 'invited'` wordt `ga('you')` aangeroepen (bij verloop blijft het scherm dus op `expired`).
  - `maakKey(doel = st)` (`index.html:270`) schrijft `.key` en `.vp` op de oorspronkelijke `doel`-referentie, zodat een laat afrondende sleutelgeneratie een inmiddels vervangen `st` niet kan vervuilen.
- **Tijdens `processCode` (`index.html:237-247, 548-601`):**
  - De controle `if(admission && (admission !== pendingAdmission || expireAdmission())) return;` is verplaatst vóór `if(!st.key && !localStorage.getItem(KEY))` (`index.html:558`). Daardoor kan een verlopen deelname geen nieuwe `pendingAdmission` meer aanmaken nadat `expireAdmission()` `st.key` heeft gewist.
  - `store.set(toestand, actief = () => true)` (`index.html:237-247`) controleert `generatie !== opslagGeneratie || !actief()` zowel vóór als direct ná `crypto.subtle.encrypt`, vlak voor de synchrone `localStorage.setItem`-aanroep, en retourneert `true` of `false`. Bestaande aanroepers zonder tweede parameter behouden exact hun oude gedrag.
  - Na `const written = await store.set(next, actief); if(!written) return;` (`index.html:591-592`) worden `st = next`, `committed = true`, `clearAdmission()`, `joinedFromInvite = !!admission` en `draw()` direct synchroon in dezelfde microtask afgewerkt, zonder tweede epoch-controle die de gebruiker ná het schrijven naar `localStorage` kon laten vastlopen.
  - De `finally`-tak (`index.html:601`) garandeert dat bij elk niet-voltooid `admission`-pad (`!committed`: verloop, tabwissel/`hidden`, `scanEpoch`-wijziging of uitzondering zoals `QuotaExceededError`) altijd `resetAdmission()` en `ga(expired ? 'expired' : 'you')` draaien.
  - In `catch(e)` (`index.html:601`) krijgt een onbekende fout (zoals een opslagfout) tijdens `admission` nu `t('error')` in plaats van het misleidende `t('qrInvalid')`.

### 3. `joinedFromInvite` wordt gereset — **Opgelost**
- In `processCode` (`index.html:592`) wordt `joinedFromInvite = !!admission;` expliciet gezet vóór `draw()`, zodat een gewone camerascan na een eerdere uitnodigingslink niet langer direct de terug-QR toont.
- In `clearQR()` (`index.html:539`) staat `joinedFromInvite = false;`. Daarmee wordt de vlag automatisch gereset bij wegnavigeren via `ga()`, bij `A.erase()` (`index.html:334`), bij `hideSensitive()` en bij auto-lock in `visibilitychange` (`index.html:651`).
- Ook `resetAdmission()` (`index.html:546`) zet `joinedFromInvite = false`. Bij een taalwissel op `S.joined` blijft `joinedFromInvite` intact zodat de terug-QR zichtbaar blijft.

### 4. `expireAdmission` herplant timer bij vroege trigger — **Opgelost**
- In `expireAdmission()` (`index.html:547`):
  ```js
  const expireAdmission=()=>{if(!pendingAdmission)return true;clearTimeout(admissionTimer);if(Date.now()>=pendingAdmission.deadline){resetAdmission();ga('expired');return true}admissionTimer=setTimeout(expireAdmission,pendingAdmission.deadline-Date.now());return false};
  ```
- Bij een te vroege `setTimeout`-trigger (of bij een tussentijdse controle uit `visibilitychange` na slaapstand) wordt de oude timer gewist en een nieuwe gepland voor precies `pendingAdmission.deadline - Date.now()` ms (gegarandeerd `> 0`).
- Bij verloop zet `resetAdmission()` → `clearAdmission()` ook `admissionTimer = null`.

---

## Aanvullende controles (opruimen en regressies)

- **Ongebruikte tekstsleutels verwijderd:** `installHelp`, `installStep3` en `tryHere` komen niet meer voor in `L.nl`, `L.en` of de rest van `index.html`. De sleutelsets van `L.nl` en `L.en` zijn exact gelijk.
- **Geen regressies op commit `e8a2112`:** Alle 16 nieuwe/gewijzigde NL/EN-teksten, het iPhone Safari-advies na meedoen, `fonts/BagelFatOne-Regular.woff2` (zonder `.ttf`-restanten), `VERSION = '23'` in `sw.js` en versie `0.1.3` in instellingen zijn intact.
- **Regressietest toegevoegd:** `testen/f3-5b-herstel.cjs` test deterministisch vroege timerherplanning, taalbehoud bij verloop, afbreken door `hidden`/`scanEpoch`/verloop tijdens zowel lezen (`kringLees`) als versleutelen (`store.set`), opslagfouten en opvolgende gewone scans.

---

## Niet-blokkerende opmerkingen

1. **UX-nuance bij spaties op `#invited`:** Een gebruiker die op `#invited` per ongeluk alleen spaties als codenaam invult, verliest nu de uitnodiging en komt op `#you` terecht (conform de herstelopdracht). Wil je dat ooit nog vriendelijker maken, dan kun je de lege-invoercheck op `#invited` vóór de reset afhandelen (zoals de lengtecheck `< 12` op regel 340 al doet).
2. **Zeer smalle race op `#you`:** Als tijdens de ~300 ms PBKDF2-`await` van het gewone `#you`-formulier via `hashchange` een `#i=`-link binnenkomt, controleert `receiveHash` niet op `busy`. Een `clearAdmission()` in de `else`-tak van `#you` of een `busy`-guard in `receiveHash` zou ook dit theoretische randgeval uitsluiten. Niet blokkerend.
3. **Bestaande browsertests:** De oudere Puppeteer-scripts (`testen/f3-3-telefoon.cjs`, `testen/f3-4-feest.cjs`, `testen/f3-6-camera-only.cjs`) controleren nog op onderdelen van vóór F3-5 (`install`-scherm, versie `0.1.2`, `VERSION = '22'`); die blijven een los vervolgpunt buiten deze opdracht.

---

## Uitgevoerde verificatie

- `git diff main..codex/f3-5-sneller`, `git show 4bc9dce`, `git diff --check`: schoon (exitcode 0).
- `node testen/f3-5b-herstel.cjs`: **PASS**.
- `node testen/f3-5-qr-compact.cjs`: **PASS**.
- Aanvullende dynamische verificatie in `node:vm` op het volledige inline script van `index.html` voor:
  - foutieve invoer (spaties) op `#invited` na taalwissel (taal behouden, `pendingAdmission` en actieve timer gewist, scherm naar `you` met foutmelding, geen `localStorage`-schrijfopdracht bij daaropvolgende `A.taal()`);
  - `joinedFromInvite`-reset via `clearQR()`, `A.erase()` en `visibilitychange` (`hideSensitive`);
  - herplanning van `admissionTimer` bij vroege `expireAdmission()`-trigger en verloop op exacte deadline.
  Alle assertions: **PASS**.
- Geautomatiseerde controle op NL/EN-sleutelpariteit, verwijderde sleutels, vereiste teksten, `woff2`-font, `VERSION = '23'` en `0.1.3`: **PASS**.
- Syntaxiscontrole op inline script in `index.html` (`new Function`) en `node --check sw.js`: **PASS**.
- *(Opmerking: Puppeteer is niet lokaal geïnstalleerd; browserweergave is niet live gerenderd.)*

---

## Eindoordeel

**GOEDGEKEURD** — Alle 3 blokkerende bugs en de kleinere timer-bug uit `verslagen/f3-5-sneller-meedoen-review.md` zijn volledig en betrouwbaar hersteld, zonder regressies op F3-5.
