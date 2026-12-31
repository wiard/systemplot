# Beoordeling commit `e8a2112` (F3-5: Sneller meedoen)

**Oordeel: AFGEKEURD (herstel nodig op 3 bugs)**

Beoordelaar: agy  
Branch: `codex/f3-5-sneller`  
Beoordeelde commit ten opzichte van `main` (`6d4f3e0`): `e8a2112f490a592defdc71686aa728db12e39a8e` (`Laat nieuwe gebruikers direct meedoen via uitnodigingslink`)  
Opdracht: `opdrachten/f3-5-sneller-meedoen.md`

De kern van F3-5 — uitnodiging in vluchtig geheugen, teksten in NL en EN, verwijderen van het oude `install`-scherm, Safari-advies na meedoen, vervanging van het Bagel-font door `woff2`, `VERSION = '23'` en versie `0.1.3` — is grotendeels netjes en compact gebouwd. In de nieuwe `invited`/`joined`-afhandeling zitten echter **drie concrete bugs** (waaronder een toestands- en opslaglek bij verloop/afbreken tijdens indienen en een foutpad waarbij een verlopen timer een ingelogde gebruiker alsnog naar `expired` stuurt) die vóór samenvoegen hersteld moeten worden.

---

## Controle op de 7 gestelde vragen

### 1. Wordt de uitnodiging alleen in het geheugen bewaard, niet in opslag? — **Grotendeels voldoet, met lek bij randgeval (zie punt 7, bug 2)**
- **Normale route (vóór kiezen toegangscode): voldoet.**
  - `location.hash` wordt bij opstarten (`index.html:213-214`) en in `receiveHash` (`index.html:637`) direct uit de adresbalk gestript via `history.replaceState`.
  - `pendingAdmission` is een block-scoped `let`-variabele (`index.html:539`), maakt geen deel uit van `st` of `window`, en wordt nergens weggeschreven naar `localStorage`, `sessionStorage` of `IndexedDB`.
  - Vóór het indienen van formulier `#invited` blijft `opslagKey` gelijk aan `null` en wordt `store.set` niet aangeroepen; `localStorage` en `sessionStorage` blijven leeg.
  - Bij ongeldige of reeds verlopen uitnodigingslinks valideert `processCode` de QR én ontsleutelt/valideert `kringLees(p.kring)` (`index.html:545-550`) voordat `pendingAdmission` wordt gezet; bij een fout blijft opslag leeg.
- **Randgeval tijdens indienen: lekt `opslagKey`/`st.key` in geheugen (zie bug 2).**
  - Als de 10-minutentermijn verstrijkt of de pagina verborgen raakt nadat `store.get(pass)` en `maakKey()` zijn afgerond maar voordat `processCode` klaar is (`index.html:345, 554, 578-581, 590`), worden `opslagKey`, `zout` en `st.key` niet opgeschoond. Een klik op `NL / EN` (`index.html:333`: `if(opslagKey)save()`) schrijft daarna alsnog onbedoeld naar `localStorage`.

### 2. Werkt de 10-minutentermijn correct? — **Deels voldoet (zie punt 7, bugs 1, 2 en 4)**
- **Basiswerking klopt:**
  - `openedAt = Date.now()` wordt vastgelegd bij het openen van de link (`index.html:541`), met `deadline: openedAt + 600000` (exact 10 minuten) en een `setTimeout(expireAdmission, ...)` (`index.html:552`).
  - `expireAdmission()` (`index.html:540`) controleert `Date.now() >= pendingAdmission.deadline`, wist `pendingAdmission` en `admissionTimer`, en gaat via `ga('expired')` naar het scherm `expired` (`index.html:598`) met de juiste tekst en knop naar `start`.
  - De oorspronkelijke QR-geldigheid van 5 minuten (`QR_TTL = 300000`) wordt gecontroleerd op het moment van openen (`if(!admission){if(p.exp<=Date.now())throw Error('expired');...}`, `index.html:550`), en overgeslagen bij het afronden binnen de 10-minutentermijn.
  - Bij terugkeer uit de achtergrond controleert `visibilitychange` (`index.html:640`) opnieuw `if(pendingAdmission)expireAdmission()`.
  - Wegnavigeren van `invited` via `ga()` ruimt `pendingAdmission` en `admissionTimer` netjes op (`index.html:295`).
- **Gebreken:**
  - Bij foutieve invoer op `#invited` (bv. alleen spaties als codenaam) blijft `admissionTimer` doorlopen terwijl `st.s` op `'you'` wordt gezet (zie bug 1).
  - Bij verloop net binnen `processCode` blijven `opslagKey`, `zout` en `st.key` achter (zie bug 2).
  - Bij een licht te vroege `setTimeout`-trigger herplant `expireAdmission` de timer niet (zie bug 4).

### 3. Toont iPhone Safari het advies pas na meedoen? — **Voldoet**
- Het oude blokkerende scherm `S.install` is verwijderd; `receiveHash` (`index.html:637`) stuurt nieuwe gebruikers met `#i=` rechtstreeks naar `processCode` → `S.invited`, ongeacht het toestel.
- Op scherm `S.joined` (`index.html:592`) staat het adviesblok alleen wanneer `needsInstall()` waar is:
  ```js
  const needsInstall=()=>/iPhone/.test(navigator.userAgent)&&/Safari/.test(navigator.userAgent)&&!/CriOS|FxiOS|EdgiOS|OPiOS/.test(navigator.userAgent)&&!(window.matchMedia('(display-mode: standalone)').matches||navigator.standalone);
  ```
- Daarmee verschijnt het advies uitsluitend na het meedoen op iPhone Safari en niet in standalone-modus, op iPad, op Android of op andere iOS-browsers (`CriOS`, `FxiOS`, `EdgiOS`, `OPiOS`).
- De teksten in het `<aside>`-blok (`installTitle`, `installStep1`, `installStep2`, `installWarning`) komen woord voor woord overeen met de opdracht in zowel NL als EN.

### 4. Zijn de teksten correct (toegangscode hulp, camera tekst)? — **Voldoet**
Alle gevraagde teksten zijn teken voor teken geverifieerd in `L.nl` (`index.html:98, 107`) en `L.en` (`index.html:157, 166`):
- `passHelp` (gebruikt op `S.you` op regel 316 en `S.invited` op regel 597):
  - NL: `"Drie losse woorden zijn makkelijk te onthouden. Minstens 12 tekens. Vergeten is kwijt: niemand kan hem herstellen."` — exact juist.
  - EN: `"Three random words are easy to remember. At least 12 characters. Forget it and it's gone: nobody can reset it."` — exact juist.
- `inviteCamera` (toegevoegd op `S.invite` op regel 594, direct vóór `<p>${t('inviteWarning')}</p>`, met behoud van de bestaande waarschuwing):
  - NL: `"Scan met de camera van je telefoon"` — exact juist.
  - EN: `"Scan with your phone's camera"` — exact juist.
- Overige nieuwe/bijgewerkte teksten (`invited`, `expiredInvite`, `installTitle`, `installStep1`, `installStep2`, `installWarning`) komen in beide talen eveneens letterlijk overeen met de opdracht.

### 5. Is het font correct vervangen door woff2? — **Voldoet**
- `fonts/BagelFatOne-Regular.ttf` (1.585.984 bytes) is verwijderd uit de repository.
- `fonts/BagelFatOne-Regular.woff2` (441.304 bytes) is aanwezig en geverifieerd als geldige WOFF2 (`Web Open Font Format (Version 2), TrueType, length 441304, version 1.0`).
- `index.html:12`: `@font-face{font-family:Bagel;src:url(fonts/BagelFatOne-Regular.woff2) format('woff2');font-display:swap}`.
- `sw.js:7`: `./fonts/BagelFatOne-Regular.ttf` is vervangen door `./fonts/BagelFatOne-Regular.woff2`.
- Er zijn geen achtergebleven verwijzingen naar `.ttf` of `BagelFatOne-Regular.ttf` in `index.html`, `sw.js` of `manifest.json`.

### 6. Is VERSION 23 en instellingen 0.1.3? — **Voldoet**
- `sw.js:2`: `const VERSION = '23';` (verhoogd van `'22'`).
- `index.html:324`: `<p>${t('version')} 0.1.3</p>` (verhoogd van `0.1.2`).

### 7. Zijn er beveiligingsproblemen of bugs? — **Ja: 3 blokkerende bugs en 1 kleinere bug**

#### Beveiligingscontrole (wat goed is)
- **Geen XSS:** Alle vier onbetrouwbare velden uit de uitnodigings-QR worden in `S.invited` (`index.html:597`) ge-escaped via `esc()` (`pendingAdmission.g.sym`, `pendingAdmission.g.naam`, `pendingAdmission.host.sym`, `pendingAdmission.host.alias`). In `S.joined` (`index.html:592`) wordt `returnName` veilig met `()=>returnName` ingevuld en door `esc()` gehaald.
- **Randvoorwaarden intact:** Geen wijzigingen aan `KEY = 'tafel-opslag-2'`, PBKDF2/AES-GCM/HKDF/ECDSA-logica, de binaire QR-structuur, de 5-minuten `QR_TTL` of externe bronnen/CDN.

#### Blokkerende bugs

1. **Foutafhandeling van `#invited` verminkt `st.s`, reset de taal en lekt `admissionTimer` (`index.html:342-345, 368`)**
   - In het `catch`-blok van de `submit`-listener staat op regel 368:
     ```js
     if(id==='you'||id==='invited'){opslagKey=null;zout=null;st=leeg();st.s='you'}
     ```
   - Wanneer een gebruiker op `invited` bijvoorbeeld alleen spaties invult in het naamveld (`alias = ''` na `.trim()`, passeert HTML `required`) of het symboolveld leegmaakt en op *Klaar* tikt:
     1. `st.s` wordt op `'you'` gezet terwijl de DOM nog op `invited` staat, en `st.taal` wordt teruggezet naar `initTaal()` (een handmatige taalwissel gaat verloren).
     2. `pendingAdmission` en `admissionTimer` worden **niet** gewist.
     3. Tikt de gebruiker daarna op `NL / EN`, dan rendert `draw()` het scherm `S.you` in plaats van `S.invited` (de uitnodiging verdwijnt uit beeld).
     4. Maakt de gebruiker vervolgens via `S.you` een gewoon account aan (`st.s='home';await save();draw();`, regel 345 — zonder `ga()`), dan blijft `admissionTimer` doorlopen. Zodra de 10 minuten om zijn, vuurt `expireAdmission()` alsnog `ga('expired')` en schopt een inmiddels ingelogde gebruiker weg naar het scherm `expired` / `start`.
   - **Gewenst herstel:** Behoud `st.taal` bij reset, zet `st.s = id === 'invited' && pendingAdmission ? 'invited' : 'you'`, en wis `pendingAdmission`/`admissionTimer` altijd zodra een gebruiker buiten de `invited`-route om een account aanmaakt (of controleer in `expireAdmission` tevens of de gebruiker nog niet ingelogd is / op `invited` staat).

2. **`opslagKey`, `zout` en `st.key` lekken (en kunnen onbedoeld naar `localStorage` schrijven) bij verloop, tabwissel of fout tijdens `#invited`-submit (`index.html:345, 554, 578-581, 590`)**
   - Op regel 345 maakt de `submit`-handler eerst `opslagKey`/`zout` (`await store.get(pass)`) en `st.key` (`await maakKey()`) aan en muteert `st.alias`, `st.sym`, `st.memberId`, `st.vp`. Pas daarna roept hij `await processCode(admission.value, admission)` aan.
   - Daarbij zijn drie kapotte paden:
     - **Verloop tijdens `processCode` (`index.html:554, 579`):** Als de 10-minutentermijn afloopt tijdens de `await`s in `processCode`, roept `expireAdmission()` `ga('expired')` aan en keert `processCode` terug **zonder** `opslagKey`, `zout` en `st` terug te zetten. De gebruiker staat op `expired`, maar `opslagKey` en `st.key` staan nog in het geheugen. Een klik op `NL / EN` (`index.html:333`: `if(opslagKey)save()`) schrijft daarna alsnog een versleutelde opslag (`tafel-opslag-2`) naar `localStorage`! En een volgende `#i=`-link via `hashchange` ziet `st.key` als waar en slaat `invited` over. (Ook op regel 345 zelf blijven bij `expireAdmission()` de velden `st.alias`, `st.sym`, `st.memberId` en `st.vp` vervuild achter.)
     - **Tabblad naar achtergrond tijdens `#invited`-submit (`index.html:578, 581`):** `visibilitychange` roept `hideSensitive(true)` → `stopCamera()` aan, wat `scanEpoch++` verhoogt. Gebeurt dat vóór `store.set(next)` (regel 578), dan breekt `processCode` stil af met `opslagKey` en `st.key` nog gezet in geheugen. Gebeurt het tijdens `await store.set(next)` (regel 581), dan is `localStorage` **al weggeschreven**, maar breekt `processCode` af vóór `st=next`, `pendingAdmission=null`, `clearTimeout(admissionTimer)` en `draw()` — de gebruiker blijft vastzitten op `invited` terwijl zijn opslag al bestaat.
     - **Fout tijdens `processCode` (bv. `QuotaExceededError` bij `store.set`):** `processCode` vangt alle fouten zelf af (`index.html:590`) zonder door te gooien naar `submit`. Omdat `st.key` op dat moment al gezet is, belandt het in `else toast(message)` met de misleidende tekst `Deze code is ongeldig.`, terwijl `opslagKey`, `zout` en `st.key` in geheugen blijven hangen op het `invited`-scherm.
   - **Gewenst herstel:** Voer bij een afgebroken of mislukte `admission`-deelname (zowel bij verloop, `document.hidden`/epoch vóór `store.set`, als bij een uitzondering in `processCode`) een volledige schone reset van `opslagKey`, `zout` en `st` (met behoud van `st.taal`) uit, en maak de `store.set`-stap in de `invited`-route atomair af (of voorkom dat `hideSensitive` via `scanEpoch` een lopende opslag-afronding na `store.set` afbreekt).

3. **`joinedFromInvite` wordt nooit gereset naar `false` (`index.html:539, 581, 592`)**
   - `joinedFromInvite` start op `false` (regel 539) en wordt bij deelname via `#i=` op `true` gezet (regel 581), maar wordt nergens meer teruggezet naar `false`.
   - Gevolg: nadat iemand één keer via een uitnodigingslink is binnengekomen, toont `S.joined` (`index.html:592`) in dezelfde browsersessie ook bij latere normale camerascans (tweede groep) — en zelfs na `Alles wissen` (`A.erase`) of auto-lock — voortaan altijd direct de terug-QR in plaats van de knop `Laat je naam zien` (`showName`).
   - **Gewenst herstel:** Zet `joinedFromInvite = !!admission` in `processCode` vóór `draw()`, en reset `joinedFromInvite = false` in `clearQR()`, `A.erase()` en bij auto-lock (`visibilitychange`).

#### Kleinere bug (aanbevolen om direct mee te nemen)

4. **`expireAdmission` herplant timer niet bij vroege `setTimeout`-trigger (`index.html:540, 552`)**
   - Als `setTimeout` door timer-jitter of een kleine klokcorrectie (NTP) iets vóór `pendingAdmission.deadline` afgaat (`Date.now() < pendingAdmission.deadline`), retourneert `expireAdmission()` `false` zonder een nieuwe timer te zetten. Het scherm springt dan niet meer automatisch naar `expired`.
   - **Oplossing:** In de `else`-tak opnieuw `admissionTimer = setTimeout(expireAdmission, pendingAdmission.deadline - Date.now())` plannen.

---

## Niet-blokkerende opmerkingen

1. **Spanningsveld tussen 10-minuten `invited`-termijn en 5-minuten `QR_TTL` bij de uitnodiger:**  
   De opdracht vraagt om 10 minuten op `invited` én verbiedt wijziging van de 5-minuten QR-TTL. Codex volgt dit nauwkeurig. Praktisch gevolg voor het product om rekening mee te houden: als een genodigde tussen minuut 5 en 10 zijn code kiest, wordt hij op zijn eigen telefoon wél lid, maar de telefoon van de uitnodiger weigert de terug-QR (`#r=`) met `expired` of `unrecognized` omdat `pendingList` bij de uitnodiger na 5 minuten verloopt (`index.html:585, 602`).
2. **Ongebruikte tekstsleutels in `L.nl` en `L.en` (`index.html:98, 157`):**  
   Na het verwijderen van `S.install` worden `installHelp`, `installStep3` en `tryHere` nergens meer in de code gebruikt. Kunnen bij het herstel worden opgeruimd.
3. **`passHelp` op `S.restore` (`index.html:326`):**  
   Doordat `S.restore` al op `main` de sleutel `passHelp` hergebruikte, toont het herstelscherm nu ook de tip om drie losse woorden te kiezen. Klein schoonheidsfoutje; desgewenst los te trekken.
4. **Gezichtbaarheid van `invited` in achtergrond (`index.html:639`):**  
   `hideSensitive` laat het scherm `invited` (groepsnaam, symbool, uitnodiger, invoervelden) en `pendingAdmission` staan bij app-wissel. Dat is praktisch als iemand een wachtwoordmanager opent tijdens het kiezen van de code, maar betekent wel dat die gegevens tot max. 10 minuten in geheugen en app-switcher kunnen blijven staan.
5. **Bestaande browsertests in `testen/*.cjs`:**  
   De opdracht vroeg niet om testaanpassingen, maar ter informatie: `testen/f3-3-telefoon.cjs`, `testen/f3-4-feest.cjs` en `testen/f3-6-camera-only.cjs` controleren nog op het verwijderde `install`-scherm, versie `0.1.2`, `VERSION = '22'` en de oude font-CSS. Die zullen bij een volgende testrun bijgewerkt moeten worden.

---

## Verificatie uitgevoerd door beoordelaar

- Volledige diff-inspectie `main..codex/f3-5-sneller` (`git diff`, `git diff --stat`, `git diff --check`: schoon, exitcode 0).
- Bestands- en headercontrole van `fonts/BagelFatOne-Regular.woff2` (`file`: geldige WOFF2, 441.304 bytes) en verwijdering van `fonts/BagelFatOne-Regular.ttf`.
- Geautomatiseerde teken-voor-teken controle van alle 16 NL/EN-teksten tegen `opdrachten/f3-5-sneller-meedoen.md`.
- Syntaxiscontrole van het script in `index.html` en `sw.js` met `node --check` (geslaagd).
- Statische pad- en toestandsanalyse van `receiveHash`, `processCode`, `expireAdmission`, `submit`, `ga`, `A.taal`, `A.erase`, `hideSensitive`, `visibilitychange`, `S.invited`, `S.joined`, `S.expired` en `S.invite`. *(Opmerking: geen lokale Puppeteer-installatie in deze omgeving beschikbaar; verificatie is statisch uitgevoerd.)*

---

## Eindoordeel

**AFGEKEURD** — Los de drie blokkerende bugs op (`catch`-afhandeling van `#invited`, schoonmaken van `opslagKey`/`zout`/`st` bij verloop/afbreken/fout in de `invited`-submitroute, en resetten van `joinedFromInvite`) en neem idealiter ook het herplannen van `admissionTimer` en het opruimen van de ongebruikte `install*`/`tryHere`-sleutels mee. Daarna kan de branch opnieuw ter goedkeuring worden aangeboden.
