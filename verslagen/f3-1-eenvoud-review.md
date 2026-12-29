# Beoordeling fase 3, taak 1: Eenvoud

- Branch: `codex/f3-eenvoud`
- Commit: `cf51f4e` ("Vereenvoudig app tot Systemplot 0.1 basisroute")
- Getoetst tegen: `opdrachten/f3-1-eenvoud.md`, `plan/fase-3.md` en `BESLUITEN.md`
- Gewijzigde bestanden (8): `index.html`, `manifest.json`, `sw.js`, `README.md`, `HANDOFF.md`, `plan/fase-3.md`, `testen/f3-1-eenvoud.cjs`, `verslagen/f3-1-eenvoud.md`

## Eindoordeel

**Goedgekeurd.** Er zijn geen bevindingen over beveiliging, metadata/privacy of gegevensverlies, en alle criteria onder *Klaar als* in `opdrachten/f3-1-eenvoud.md` worden gehaald. Onderstaand staan wel enkele tekstuele tegenstrijdigheden (deels vanuit de opdracht zelf) en kleine niet-blokkerende aandachtspunten voor de dirigent of een vervolgslag.

## Controle op de zes kernvragen

### 1. Is er iets bewaard over wie wie uitnodigde, wie aanwezig was of wanneer?

**Nee.**

- De opgeslagen toestand (`leeg()`, `index.html:129`) bevat alleen `{versie:5, s, taal, alias, sym, key, vp, k, kies, cur}`.
- Per groep (`make`, `index.html:238-241`) wordt alleen `{naam, sym, afspraken:''}` versleuteld opgeslagen onder een willekeurig 128-bits ID (`g-<32 hex>`).
- Er zijn nergens tijdstempels (`Date`), ledenlijsten, uitnodigingsrelaties, aanwezigheidsstatussen ("ontmoet"), berichten of betaalgegevens.
- `leesToestand()` (`index.html:205-211`) laat bij laden en herstellen uitsluitend deze velden door en stript alle overige eigenschappen.

### 2. Staat er iets van de gebruiker leesbaar buiten de versleutelde opslag?

**Nee.**

- In `localStorage` wordt uitsluitend de bestaande sleutel `tafel-opslag-2` geschreven (`store.set`, `index.html:149-157`), met alleen `{zout, iv, data}` (PBKDF2-SHA-256, 600.000 rondes, 32-byte zout, 12-byte IV, AES-256-GCM). Ook `taal`, `alias`, `sym`, groepsnamen en `vp` staan uitsluitend binnen de versleutelde payload.
- `sessionStorage` en cookies blijven leeg; `<title>Systemplot</title>` verandert nooit; `location.hash` wordt bij laden gewist met `history.replaceState` (`index.html:283`).
- De app doet tijdens de hele route geen externe netwerkverzoeken.
- De reservekopie (`backup`, `index.html:186-191`) versleutelt de toestand met eigen zout, IV en aparte wachtzin, gebruikt een vaste bestandsnaam (`systemplot-backup.json`) zonder gebruikersgegevens, en ruimt de blob-URL op bij navigatie, wissen en `pagehide` (`wisReserve`).

### 3. Kan een naam uit invoer als HTML worden uitgevoerd?

**Nee.**

- Alle gebruikersinvoer en herstelde velden die in `app.innerHTML` terechtkomen (`g.sym`, `g.naam`, `st.vp`, en attribuutwaarden in `button`/`field`) gaan door `esc()` (`index.html:195`), dat `&`, `<`, `>`, `"` en `'` omzet naar numerieke entiteiten.
- Groeps-ID's worden zowel bij aanmaken als in `leesToestand()` (`index.html:209`) strikt beperkt tot `/^g-[a-f0-9]{32}$/`.
- Status-, fout- en updatemeldingen gebruiken uitsluitend `.textContent`.
- Getest in headless Chrome met `<img src=x onerror="window.__xss=1">Alias`, `<img src=x onerror="window.__xss=2">Groep` en `<svg onload="window.__xss=3">` in codenaam, groepsnaam en emoji: geen uitvoering en geen geïnjecteerde HTML-elementen op het groepsscherm of op kaarten in Thuis.

### 4. Belooft een tekst meer dan de code doet?

**Gedeeltelijk — door een conflict in de opdracht, door de tussenfase van taak 1, en door één foutmelding in de code:**

1. **Tegenstrijdige minimumlengte voor de toegangscode (8 vs. 12 tekens) — oorzaak in de opdracht:**
   Op het scherm `Jij` (`index.html:214`) staan direct achter elkaar:
   - NL: *"Minstens 8 tekens. Vergeten is kwijt: niemand kan hem herstellen. Deze versie vereist minstens 12 tekens."*
   - EN: *"At least 8 characters. Forget it and it's gone: nobody can reset it. This version requires at least 12 characters."*
   De code (`[...pass].length < 12` en `minlength="12"`) handhaaft 12 tekens. Dit komt voort uit een tegenstrijdigheid in `opdrachten/f3-1-eenvoud.md` zelf (de tabel schrijft letterlijk "Minstens 8 tekens..." voor, terwijl *Technisch* eist "De wachtzin blijft minimaal 12 tekens"). Codex lost dit transparant op door de verplichte zin letterlijk te houden en de 12-tekeneis direct ernaast te vermelden, maar voor een eindgebruiker blijft het tegenstrijdig; de dirigent of eigenaar zou één getal moeten kiezen.
2. **Scannen en meereizend nieuws al genoemd op Welkom en in Uitleg — tussenfase taak 1:**
   `intro` (*"Maak een groep, laat de code scannen en jullie zijn binnen."*) en punten 2 en 3 van *Zo werkt het* (*"Je komt in een groep door elkaar te scannen."* en *"Je telefoon weet alleen wat hij zelf heeft gescand. Nieuws komt mee als jullie elkaar weer zien."*) beschrijven functies die pas in taak 2 worden gebouwd (`Scan` en `Nodig uit` zijn nu verborgen). Ook deze teksten zijn letterlijk voorgeschreven in `opdrachten/f3-1-eenvoud.md`. De vereiste eerlijke grenzen (*GitHub ziet het IP-adres… Groepsleden kunnen doorvertellen…*) staan op hun plek onder de uitleg; nergens wordt "100% anoniem" of "onkraakbaar" beweerd.
3. **Onjuiste foutmelding bij spaties-invoer op `Maak groep` en `Jij` (codefoutje):**
   Wanneer iemand op `Maak groep` (`index.html:239`) of `Jij` (`index.html:233`) alleen spaties invult (wat voorbij HTML `required` komt), gooit de code `Error('input')`, waarna `catch` (`index.html:253`) altijd `t('error')` toont: *"Dit is niet gelukt. Controleer je code en probeer opnieuw."* / *"That didn't work. Check your code and try again."* Op `Maak groep` staat echter helemaal geen codeveld, terwijl de bedoelde foutmeldingen `invalid` en `groupInvalid` wel in `L.nl`/`L.en` staan (`index.html:65-66`, `122-123`) maar niet worden gebruikt.

### 5. Zijn beide talen compleet?

**Ja.**

- `L.nl` en `L.en` bevatten exact dezelfde 49 sleutels zonder lege waarden.
- Alle verplichte teksten uit de tabel, de 4 uitlegpunten en de grenzenzin uit `opdrachten/f3-1-eenvoud.md` komen letterlijk overeen (NL en EN).
- Alle zichtbare schermen en meldingen gebruiken `L` (alleen de merknaam `Systemplot`, taalknop `NL / EN`, versienummer `0.1`, placeholder `◉` en standaardemoji `🌱` zijn taalonafhankelijk).
- **Kleine gebreken:**
  - Vijf sleutels in `L` zijn ongebruikt: `scan` en `invite` (bewust gereserveerd voor taak 2), en `busy`, `invalid` en `groupInvalid` (onbedoeld ongebruikt).
  - Bij een fout tijdens het verzenden van `Jij` (`index.html:252`) voert `catch` `st = leeg(); st.s = 'you'` uit zonder `st.taal` te bewaren. Als de gebruiker eerst van taal wisselde en daarna een fout op `Jij` raakt (bijv. alleen spaties), springt de taal bij de volgende `draw()` terug naar de browsertaal (`initTaal()`).

### 6. Zijn er dode knoppen?

**Nee.**

- Elke zichtbare knop op alle schermen (`start`, `you`, `home`, `make`, `group`, `settings`, `backup`, `restore`, `lock` normaal en met oude data, plus `#update-button` zodra een update wacht) heeft een werkende `data-a`-actie of formulier-submit.
- `Scan` en `Nodig uit` zijn bewust verborgen tot taak 2; dat past bij *Klaar als #3* ("elke knop doet iets of is verborgen") en *Niet bouwen*.
- **Kleine opmerking:** op `Instellingen` (`index.html:218`) staan twee werkende `NL / EN`-knoppen (één in de bovenbalk via `top()` en één onder de kop `Taal`). Geen van beide is dood, maar de dubbele knop is overbodig.

## Overige controle tegen `opdrachten/f3-1-eenvoud.md`

- **Wat eruit gaat:** Alle voorbeeldgroepen, instaan, nagespeelde stappen, SimpleX, betalen/stablecoins, berichten, proefkaders en onderste tabbladen zijn verwijderd uit `index.html`. Paginatitel (`index.html:4`) en `manifest.json` (`name` en `short_name`) zijn `Systemplot`.
- **Wat blijft:** Versleutelde `localStorage` onder `tafel-opslag-2`, slotscherm, ECDSA P-256-sleutelpaar met vingerafdruk, kringsleutel-encryptie (`kringPak`/`kringLees` voor taak 2), reservekopie maken en terugzetten, alles wissen met bevestiging, taalwisseling NL/EN en service worker (`sw.js`, `VERSION = '6'`).
- **Route en schermen:** Een nieuwe gebruiker maakt na Welkom in drie schermen een groep en landt op het vierde scherm (*Jij → Thuis → Maak groep → Groep*), binnen het maximum van vier schermen.
- **Niet bouwen:** Geen QR-weergave/scanner, terugcode, auto-lock, iPhone-installatieroute of feestvormgeving toegevoegd.

## Niet-blokkerende opmerkingen

1. **Horizontale overloop bij lange emoji-invoer:** `.mascot` (`index.html:11`) heeft `font-size: 64px` zonder `overflow-wrap: anywhere`. Met een normale emoji is er geen overloop, maar het emojiveld accepteert tot 32 tekens (`maxlength="32"`): een lange tekenreeks loopt op het groepsscherm buiten beeld (gemeten: `1290 > 1280` op 1280 × 900).
2. **Restanten van de naam "Tafel" in iconen en reservekopieformaat:**
   - `icons/tafel-192.png` en `icons/tafel-512.png` (afbeelding met een grote **T**) zijn ongewijzigd gebleven in `index.html`, `manifest.json` en `sw.js`. Dat is verdedigbaar tot taak 4 (vormgeving/mascotte), maar het icoon toont tot die tijd nog de oude letter T.
   - `backup()` en `restore` (`index.html:190`, `247`) gebruiken nog `"formaat": "tafel-reservekopie"` in de JSON van `systemplot-backup.json`, terwijl oude reservekopieën toch worden afgewezen door de controle `versie !== 5`.
   - `tafel-opslag-2`, `tafel-proef-1` en `PREFIX = 'tafel-offline-'` in `sw.js` zijn wel terecht behouden (opdrachtseis en opschonen van oude caches).
3. **Ongebruikt lettertype in `sw.js`:** `sw.js` cachet nog `./fonts/SpaceGrotesk-latin.woff2` en `./fonts/OFL-SpaceGrotesk.txt`, terwijl `index.html` Space Grotesk niet meer laadt (bestanden bestaan nog, dus geen fouten).
4. **Kleine formulier- en validatiedetails:**
   - `field()` (`index.html:200`) zet op elk wachtwoordveld `autocomplete="new-password"`, dus ook op het ontgrendelscherm (`#unlock`), en plaatst `maxlength="100"` op `<input type="file">`.
   - `leesToestand()` (`index.html:206`) controleert `x.sym` niet op `.trim()` en `x.vp` niet op lengte/formaat (wel veilig ge-escaped bij weergave).

## Uitgevoerde controles

- **Diff en syntaxis:** `git show cf51f4e`, `git diff --check cf51f4e~1..cf51f4e`, JSON-validatie op `manifest.json`, JavaScript-syntaxiscontrole op `<script>` in `index.html` en `sw.js` — alle geslaagd.
- **Taaltabel en letterlijke teksten:** Geautomatiseerde sleutelvergelijking (`L.nl` vs. `L.en`) en letterlijke tekstvergelijking tegen `opdrachten/f3-1-eenvoud.md` — 0 verschillen op alle verplichte teksten; 5 ongebruikte sleutels gedetecteerd.
- **Headless Google Chrome (CDP) op `nl`/`en` × `390 × 844` / `1280 × 900`:**
  - Volledige route: Welkom (inclusief wissen van `location.hash`) → Jij → Thuis (leeg) → Maak groep → Groep → Thuis (met kaart) → Instellingen → Reservekopie → herladen + slotscherm (verkeerde en juiste code) → spaties-invoer op `Maak groep` en `Jij` → alles wissen → ontgrendelen van oude fase-2-opslag (`versie: 4`, toont melding `old` en wisknop) → opnieuw instellen → Herstellen-scherm.
  - Resultaat: 0 console- of paginafouten, 0 externe netwerkverzoeken, 0 XSS-uitvoeringen, 0 leesbare gebruikersgegevens in `localStorage`/`sessionStorage`/cookies/reservekopie, 0 dode knoppen, en geen overloop bij normale invoer (wel overloop op `.mascot` bij een 28-tekens tekenreeks in het emojiveld).
