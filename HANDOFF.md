# Overdracht (HANDOFF)

Stand: 2 januari 2027. Dit bestand wordt na elke taak bijgewerkt.

## Versie 34 — Slank 2: de vier open vragen (samengevoegd)

Besluit 29 vastgelegd in BESLUITEN.md. Vier open vragen beantwoord:
1. Afspeelbescherming: bekende boekingen negeren, verzendmoment in berichten
2. Vertrek: eindafrekening eerst, dan pas nieuwe groepssleutel. Open tekort als "vertrokken"
3. Bijwerken: om beurten, app stelt tweede beurt voor
4. Code rood: groepsinstelling met volgnummer, mee in uitnodiging en bijwerkreeks

Samengevoegd op main na fixes voor twee bugs (afspraakmelding zonder afspraak, departing-status lek). Alle tests groen. Niet gepusht.

---

## Versie 33 — Systemplot slank (samengevoegd)

Besluit 27 en 28 vastgelegd in BESLUITEN.md. Scanner als startscherm, boekingen via compacte QR, geheim bericht met bericht/afspraak/code rood.

Samengevoegd op main na drie rondes:
1. `versie 31`: hoofdstructuur gebouwd, afgekeurd door agy (QR-grootte, publieke sleutel leesbaar, drie bugs)
2. `versie 32`: QR-grootte opgelost (korte lidnummers, max 40 tekens notitie, reeks bij >600), publieke sleutel binnen AES-GCM, bugs gefixed. Afgekeurd door agy (Safari/WebKit ondersteunt geen 33-byte sleutels, borgwaarschuwing voor schuldeiser)
3. `versie 33`: P-256 decompressie naar 65 bytes, borgcontrole vanuit getekend saldo. Goedgekeurd door agy.

Alle tests groen. Niet gepusht.

---

## Versie 30 — borg in de kerfstok

Besluit 26 vastgelegd in BESLUITEN.md.

Wijzigingen:
- Nieuw regeltype `deposit` voor borgen, ondertekend door inlegger, bevestigd door ander lid
- Per lid op Kerfstok-tabblad: borg, schuld en ruimte per eenheid
- Waarschuwing vóór opslaan als nieuwe schuld de borg overschrijdt
- Eindafrekening per lid: krijgt terug of tekort
- Tegenboeking via `A.reverseBook()`, geen verwijdering
- Nieuwe functies: `depositBalances`, `memberRoom`, `checkOverDeposit`, `memberStatusHtml`, `settlementHtml`

Tests: kerfstok.cjs geslaagd (nl/en × 390/1280). Borg boeken, bevestigen, ruimte berekenen, overschrijdingswaarschuwing, eindafrekening, tegenboeking, aparte eenheden, export 2048 bytes.

Cache 30, app 0.1.6. Zie `verslagen/besluit-26-borg-kerfstok.md`. Niet gepusht.

## Versie 29 — kerfstokregels via plakken

Besluit 24 en 25 vastgelegd in BESLUITEN.md.

Wijzigingen:
- QR-code voor kerfstokregels verwijderd; delen gaat via "Verstuur via…" en "Kopieer"
- Melding bij ontbrekende ondertekeningssleutels: "Scan elkaar één keer om de kerfstok te gebruiken."
- Tekst `bookQR` vervangen door `keysNeeded`

Wat al werkte (besluit 24): ondertekeningssleutels in versleutelde opslag, uitwisseling via groeps-QR, validatie bij import, foutmelding bij onbekende sleutel.

Tests: kerfstok.cjs geslaagd (nl/en × 390/1280). Enkele andere tests niet uitgevoerd; er draaide een bestaande server op poort 8000.

Cache 29, app 0.1.5. Zie `verslagen/besluit-25-kerfstok-delen.md`. Niet gepusht.

## Kerfstok — versie 27

Samengevoegd op main en gepusht (`ecbf820`). Alle 13 `testen/*.cjs` geslaagd. Eerdere melding "10 van 12" kwam door een vreemd node-proces op poort 8000, niet door de code; na opruimen slaagden alle tests.

Browser-`confirm()` vervangen door in-app dialoog (`askConfirm()`). Vier plekken: wissen, sleutelvernieuwing, lidverwijdering, sleutelconflict. Cache 27.

agy-review ontbreekt: agy liep twee keer vast op zijn goedkeuringscontrole. De dirigent deed de review; de eigenaar gaf akkoord.

Zie `verslagen/kerfstok.md` voor wijzigingen, besluit-20-controle en lokale verificatie.

## Versie 24 — herstel joined-scherm

Samengevoegd op main en gepusht. Herstel op versie 23:

1. iPhone Safari-advies vereenvoudigd: geen beginschermstappen meer, alleen de waarschuwing dat Safari de groep kan wissen en dat het beginscherm leeg start.
2. Terug-QR niet vanzelf op joined, altijd via knop "Laat je naam zien" met "Hoeft niet" / "Optional".
3. Bij Nodig uit de zin over systemplot.com sturen verwijderd.

Versie 24, app 0.1.4. Kerntests slagen. Zie `verslagen/f3-5c-herstel.md` en review.

## Versie 23 — sneller meedoen

Samengevoegd op main. Wie een uitnodigingslink opent zonder toegangscode kan direct meedoen zonder de app eerst los te installeren en opnieuw te scannen. De uitnodiging blijft in het geheugen tot de toegangscode is gekozen, nooit in opslag. De gebruiker heeft 10 minuten vanaf openen; daarna verschijnt het scherm `expired`. iPhone Safari toont het advies voor het beginscherm pas na het meedoen, niet ervoor.

Teksten aangepast:
- Toegangscode: "Drie losse woorden zijn makkelijk te onthouden" (NL/EN)
- Bij uitnodiging: "Scan met de camera van je telefoon" (NL/EN)

Font BagelFatOne omgezet naar woff2 (van 1.5 MB naar 441 KB). Besluit 14 aangevuld: de gewone camera aan tafel mag, niet alleen de camera in de app.

Versie 23, app 0.1.3.

## F3-11b — herstel

Samengevoegd op main. Sleutelvernieuwing staat apart onderaan en vraagt vooraf bevestiging ("Iedereen ligt eruit..."); annuleren bewaart alle toestand. Nieuwe iPhone-camerastappen in NL/EN met Apps-menu en Vraag-optie. Cache 22. Alle 11 tests slagen. Zie `verslagen/f3-11b-herstel.md` en `verslagen/f3-11b-herstel-review.md`. Niet gepusht.

## F3-11 — compacte groepstoegang

Samengevoegd op main. Eén scan geeft toegang; de terugcode is optioneel via "Laat je naam zien". Uitnodigingen gelden vijf minuten, verversen na vier minuten en blijven bij kort appwisselen bestaan. Leeg Thuis heeft twee startknoppen "Ik begin een groep" en "Ik doe mee"; cameraweigering krijgt platformstappen voor iPhone of Android. Nieuwe groepssleutel wist de lokale ledenlijst behalve jezelf. Cache 21, app 0.1.2. Alle 11 `testen/*.cjs` slagen, inclusief zes scannende profielen en behoud van een groep uit cache 20. Zie `verslagen/f3-11-compact.md` en `verslagen/f3-11-compact-review-2.md`. Niet gepusht.

## F3-10 — afspraakkeuze

Samengevoegd op main. Conflicterende afspraken worden niet meer geweigerd; de gebruiker kiest via een keuzescherm. Gelijke inhoud toont alleen een melding. Bij overnemen wordt het volgnummer max(beide)+1. "Bewaar afspraak" verhoogt het nummer alleen bij echte wijziging. Cacheversie 20. Zie `verslagen/f3-10-afspraakkeuze.md`. Niet gepusht.

## F3-9 — deelmenu en teksten

Samengevoegd op main. Deelknop voor briefjes en boodschappen als de browser `navigator.share` heeft, met uitleg en Kopieer als terugval. De knop op Thuis heet nu "Lees iets geheims". Oudere afspraakbriefjes geven direct een melding zonder overnamevraag. Cacheversie 19. Zie `verslagen/f3-9-deelmenu.md`. Niet gepusht.

## F3-8 — geheime boodschap

Samengevoegd op main. Groepsleden schrijven maximaal 500 tekens en kopiëren een versleutelde boodschap. Het plakscherm probeert eerst een afspraakbriefje en daarna een boodschap; alleen de groepsnaam en tekst verschijnen via `textContent`. Geen opslag van boodschappen. Invoer, uitvoer en gelezen tekst worden gewist bij navigatie, achtergrond en vergrendeling. Eigen HKDF-doel `systemplot-message-v1`. Cacheversie 18. Zie `verslagen/f3-8-boodschap.md`. Niet gepusht.

## F3-7D — plakscherm

Samengevoegd op main. Thuis opent een eigen tekstvak met NL/EN-uitleg en Lees briefje. Geen automatische klembordlezing meer; bestaande briefjesverwerking behouden. Het vak wordt gewist bij navigatie, achtergrond en pagehide. Cacheversie 17. Zie `verslagen/f3-7d-plak-scherm.md`. Niet gepusht.

## F3-7C — briefje herstel

Gebouwd op `codex/f3-verwijderen`, ter beoordeling. Briefjes tonen eerst groep en afspraak ter bevestiging; exacte gelijkheid geeft alleen een melding. Plakken haalt uitsluitend het langste base64url-stuk van minstens 379 tekens uit begeleidende tekst. Sleutelovername past dezelfde afspraakversieregels toe als gewoon scannen. Cacheversie 16. Zie `verslagen/f3-7c-briefje-herstel.md` voor tests en lokale verificatie. Niet gepusht.

## F3-7B — geheim briefje

Gebouwd op `codex/f3-verwijderen`, ter beoordeling. Alleen de afspraak kan via een versleuteld briefje naar bestaande groepsleden. Geen groepstoegang via een briefje; metadata-uitleg op het nieuwe scherm. Cacheversie 15. Zie `verslagen/f3-7b-briefje.md` voor wijzigingen, lengteformaat en lokale verificatie. Niet gepusht.

## F3-5 — compacte QR

Gebouwd op `codex/f3-qr`, ter beoordeling. Binaire QR met korte veldnamen en één base64url-laag; voorbeeld 301 tekens, met ingevulde afspraak in de browsertest 360. Camera heeft voorkeur 1280×720 en NL/EN-scantip. Service worker versie 12. Zie `verslagen/f3-5-qr-compact.md` voor tests en verificatie. Beide telefoons moeten bijwerken; oude JSON-QR’s worden niet gelezen. Niet gepusht.

## Systemplot 0.1 — fase 3 compleet

Alle taken van fase 3 zijn gebouwd, getest, beoordeeld en samengevoegd op main:

- **Taak 1:** Eenvoud — vereenvoudigde app met alleen de kernschermen
- **Taak 2:** Eén scan — QR-uitwisseling voor uitnodigen en terugkeren
- **Taak 3:** Op de telefoon — iPhone-installatieroute en service worker
- **Taak 3b:** Afspraak — afspraakvelden en fixes voor fotokiezer-lock
- **Taak 4:** Feest — SVG-spin, stickers, schermkleuren, confetti en fotostrip

Chromium-tests slagen in NL/EN op 390×844, 360×640 en 1280×900. Echte telefoons en Safari blijven handmatig te toetsen. Versie 10 met Bagel Fat One en Pretendard fonts.

## Systemplot 0.1 — taak 3

Gebouwd op `codex/f3-telefoon`, ter beoordeling. iPhone/iPad tonen bij een uitnodiging zonder identiteit instructies voor het beginscherm en een kleine browseruitwijkroute met waarschuwing. Beide standalone-detecties slaan dit over; de uitnodiging wordt weggegooid. Service worker versie 8; update tijdens gebruik alleen na Vernieuw. Zie `verslagen/f3-3-telefoon.md`, `testen/f3-3-telefoon.cjs` en de nieuwe negenstappenhandleiding `testen/TWEE-TELEFOONS.md`. Echte telefoons en Safari blijven handmatig te toetsen op HTTPS; er is niet gepusht of gepubliceerd.

## Systemplot 0.1 — taak 2

Gebouwd op `codex/f3-scan`, ter beoordeling. Uitnodigen en terugscannen werken met QR-URLs, camera of afbeelding; open codes verdwijnen op de achtergrond en na vijf minuten volgt vergrendeling. Twee geïsoleerde Chromium-profielen doorlopen de volledige flow offline in NL/EN op mobiel en desktop. Bestaande opslag-/reservekopietests slagen. Zie `verslagen/f3-2-scan.md` en `testen/f3-2-scan.cjs`. Echte telefoons en Safari blijven te toetsen; installatie is een placeholder voor taak 3.

## Systemplot 0.1 — taak 1

De vereenvoudigde app staat op de taakbranch, ter beoordeling. Zie `verslagen/f3-1-eenvoud.md`. Scan en Nodig uit zijn tot taak 2 verborgen. Oude proefopslag wordt niet gemigreerd en kan na ontgrendelen met bevestiging worden gewist. De onderstaande fase-2-telefoontest beschrijft de vorige versie en geldt niet voor taak 1.

## Voor de eigenaar

### B1: Test fase 2 met twee telefoons

Fase 2 is gebouwd en getoetst. Voordat je besluit te pushen, test zelf met twee telefoons:

1. Push de commits naar GitHub en wacht tot Pages live is op HTTPS.
2. Open Tafel op telefoon A. Stel een wachtzin in. Maak een eigen kring met naam, symbool, afspraken en een SimpleX-groepslink.
3. Kies een schuilnaam en maak de identiteit. Open de kring en kies 'Deel de kring via QR'.
4. Op telefoon B: open Tafel, stel een wachtzin in, kies 'Ik heb een uitnodiging'. Scan de QR van A of maak een foto en upload die. Voer het wachtwoord in dat A toont.
5. Controleer dat B dezelfde kringnaam, symbool, afspraken en SimpleX-link ziet.
6. Test offline: zet beide telefoons in vliegtuigmodus, herlaad en ontgrendel. De kring moet openen.
7. Open de SimpleX-link. Controleer dat de SimpleX-app opent of de juiste pagina verschijnt.
8. Kies 'Alles wissen' op beide telefoons. Controleer dat de app leeg is.

Opmerkingen uit de toets:
- Service-worker-updatecontroles veroorzaken netwerkverkeer bij online herladen, ook zonder gebruikersactie. Dit is een beperking van de browserlevenscyclus; de app-code zelf doet geen verzoeken.
- De QR en het wachtwoord staan samen op één scherm. Een foto van dat scherm geeft volledige toegang tot de kring.
- Na ontgrendelen blijft de toestand in geheugen tot herladen; er is geen automatische vergrendeling.

Zie `verslagen/f2-8-toets-codex.md` en `verslagen/f2-8-toets-agy.md` voor de volledige toetsverslagen.

---

### Stap 1: Pushen en GitHub Pages aanzetten

De lokale repo is klaar. Om de testversie online te zetten:

1. Push de commits naar GitHub:
   ```
   git push origin main
   ```

2. Ga naar https://github.com/wiard/systemplot/settings/pages

3. Onder "Build and deployment":
   - Source: Deploy from a branch
   - Branch: main
   - Folder: / (root)
   - Klik Save

4. Zet "Enforce HTTPS" aan (verschijnt zodra de site beschikbaar is)

5. Wacht tot de site live is op https://systemplot.com (kan een paar minuten duren)

### Stap 2: Uitnodiging naar de eerste tester

**Nederlands:**

> Ik werk aan een idee voor een app: Tafel. Die brengt gelijkgestemden bij elkaar, eerst aan tafel, daarna in een kring die langzaam groeit. Dit is een proefversie: je ziet alleen wat op je eigen telefoon staat.
>
> Je opent hem gewoon in je browser, zonder account. De groepen en leden zijn verzonnen, en er gaat geen geld om. In de oranje kaders speel je na wat anderen zouden doen.
>
> Open https://systemplot.com en vertel me daarna:
> 1. Waar twijfelde je?
> 2. Wat begreep je niet?
> 3. Wat zou je ervan weerhouden om mee te doen?
> 4. Wat miste je?
> 5. Zou je het een vriend aanraden, en waarom?

**English:**

> I'm working on an idea for an app: Tafel. It brings like-minded people together, first at a table, then in a circle that grows slowly. This is a test version: you only see what's on your own phone.
>
> Just open it in your browser, no account needed. The groups and members are made up, and no real money is involved. In the orange boxes you act out what others would do.
>
> Open https://systemplot.com and then tell me:
> 1. Where did you hesitate?
> 2. What didn't you understand?
> 3. What would stop you from joining?
> 4. What did you miss?
> 5. Would you recommend it to a friend, and why?

Zie ook testen/TESTERS.md voor de volledige uitnodiging en testen/OBSERVATIE.md voor het observatieformulier.

---

## Fase 2, taak 6: offline

Gebouwd op `codex/f2-offline`; review en samenvoegen zijn nog niet gedaan. Service worker, manifest, lokale QR-bestanden en iconen zijn toegevoegd. Offline heropenen en bevestigde updates zijn in Chromium gecontroleerd op mobiel- en desktopformaat, zonder consolefouten. Zie `verslagen/f2-6-offline.md`. Nog te toetsen: installatie op echte telefoons. Een wachtende worker kan na sluiten van alle vensters volgens de browserlevenscyclus vanzelf actief worden; tijdens gebruik ververst de app alleen na de updateknop.

## Fase 2, taak 3: wallet als identiteit

Gebouwd op `codex/f2-wallet`; review en samenvoegen zijn nog niet gedaan. De bestaande ECDSA-sleutel blijft behouden. Reservekopieën zijn nu versleutelde `.tafel`-bestanden met een aparte reservewachtzin (Web Crypto, PBKDF2-SHA256/600.000 en AES-256-GCM). Herstel in een schone Chrome-context, verkeerde wachtzin, gewijzigde ciphertext en opslagfout zijn gecontroleerd. Safari moet nog handmatig worden gecontroleerd. Zie `verslagen/f2-3-wallet.md` voor uitvoering en lokale verificatie.

## Fase 2, taak 4: kring zonder dossier

Gebouwd op `codex/f2-kring`; review en samenvoegen zijn nog niet gedaan. Elke kring heeft een willekeurige 256-bits sleutel en een AES-GCM-payload voor naam, symbool, afspraken en SimpleX-link. De sleutel en payload vallen onder de bestaande versleutelde opslag en reservekopie. Relatieboom, uitnodigingsdossier, aanwezigheids- en betaalregistratie zijn verwijderd; uitnodigingscodes bestaan alleen tijdens de sessie, zonder gastnamen of toelatingsstatus. Oude kringproefgegevens worden bij openen of herstel verwijderd, met behoud van identiteit. Chrome-controles slagen op 390 en 1280 pixels breed, zonder consolefouten of externe verzoeken. Safari WebDriver weigert een sessie omdat ‘Allow remote automation’ uitstaat; handmatige Safari-controle blijft open. De bestaande leesbare proeflinks blijven een beperking tot taak 5. Zie `verslagen/f2-4-kring.md` voor details en verificatie.

## Laatste stand

Fase 1 is klaar met tien taken. Taak 10 paste de teksten aan: "instaan" is nu duidelijk als nagespeeld, en de app verstuurt nooit zelf geld. Taak 11 (denkronde fase 2) vergeleek drie geheugenplekken; Codex en agy adviseren beide telefoons plus Signal zonder eigen administratie. De SHA-256-controle in uitnodigingslinks is nu beschreven als controle op beschadiging, niet bescherming tegen wijzigen. Zie plan/fase-1.md voor de statustabel.

## Codex-aanroep

De aanroep `codex exec --full-auto` werkte niet in Codex CLI 0.180.0. De juiste aanroep is `codex exec --approve-for-me`. Dit is gecorrigeerd in CLAUDE.md. Taak 2 is door de dirigent zelf uitgevoerd, taak 3 en 4 met de correcte aanroep door Codex.

## Vastgelopen taken

Geen.

## Voorstellen voor de eigenaar

Geen nieuwe voorstellen.

## Fase 2, taak 5: uitwisseling aan tafel

Gebouwd op `codex/f2-uitwisseling`; review en samenvoegen staan open. Leesbare proeflinks vervangen door een twee minuten geldige AES-GCM-QR met een apart mondeling te delen wachtwoord. Ontvangst via lokale camera- of afbeeldingsscanner behoudt de kringsleutel en versleutelde kringgegevens. Geen overdrachtsrelaties of netwerkfunctie toegevoegd. Chrome-controles in twee profielen slagen, inclusief verkeerde wachtwoorden, verlopen codes, herladen, synthetisch camerabeeld en NL/EN op mobiel-/desktopformaat; geen overdrachtsverzoeken of JavaScript-fouten. Safari en fysieke telefooncamera’s blijven te toetsen. Grote kringteksten passen niet in één QR en geven een melding. Verlooptijd gebruikt de lokale toestelklok; geen eenmaligheidsregistratie of intrekking na ontvangst. Zie `verslagen/f2-5-uitwisseling.md`. Niet gepusht.


## Fase 3, taak 6: alleen camera en QR-verversing

Gebouwd op `codex/f3-camera-only`; review en samenvoegen staan open. Alleen de camera scant nog. Uitnodigingen verversen elke 90 seconden; de vorige terugcode blijft geldig tot de oorspronkelijke twee minuten voorbij zijn. Blauw en druif onderscheiden de twee stappen. De uitnodigknop staat boven de afspraak, de vingerafdruk is verborgen en de nieuwe iconen tonen de spin op roze. Opslagsleutel en -formaat zijn behouden; appversie 0.1.1 en offline-cache 13. Zie `verslagen/f3-6-camera-only.md` voor tests en lokale verificatie. Niet gepusht.

## Fase 3, taak 10: afspraakkeuze

Gebouwd op `codex/f3-afspraakkeuze`. Briefjes en scans met afwijkende afspraken bieden dezelfde expliciete keuze, ongeacht afspraakversie. Overnemen geeft max(beide versies)+1; identieke inhoud en ongewijzigd bewaren verhogen niets. Cache 20; tests aangepast en uitgebreid. Zie `verslagen/f3-10-afspraakkeuze.md` voor verificatie. agy-review blijft open: automatische goedkeuringscontrole blokkeert onbeperkte rechten en codeoverdracht naar de onvoldoende geverifieerde bestemming; expliciete toestemming nodig. Niet gepusht of samengevoegd.

## Zes aan tafel

Gebouwd op `codex/zes-aan-tafel` (`3756391`): zes stoelposities, limiet zes, volle-tafelactie, confetti en lokaal stickerboek met totalen zonder herkomstrelaties. Verwijderen maakt uitnodigen weer mogelijk en behoudt de markering tegen dubbel tellen. Alle 14 Node-testbestanden slagen. Zie `verslagen/zes-aan-tafel.md` en `verslagen/zes-aan-tafel-review.md`.

Na review door agy zijn twee fixes toegevoegd:
- sw.js VERSION verhoogd naar 28
- Migratie voor bestaande opslag met 7-12 leden: leesToestand accepteert groepen met tot 12 leden

Niet gepusht.

### Besluit 23: fullCounted aanvaard

De `fullCounted`-vlag per groep voorkomt dat een tafel na verwijderen en opnieuw aanvullen dubbel telt in `tablesFull`. De eigenaar heeft bevestigd dat de vlag in de versleutelde opslag staat en aanvaardt dat lokaal zichtbaar is welke groep ooit vol was. De vlag gaat niet naar andere telefoons. Vastgelegd in BESLUITEN.md.

### Migratie 7-12 leden

Bij groepen uit versie 27 met 7-12 leden worden alle leden getoond en behouden. Uitnodigen is geblokkeerd bij 6+. Geen lid verdwijnt stil.


## Systemplot slank — versie 31

Gebouwd op `codex/systemplot-slank`; appcommit `30671ac`. Scanner als ingang, één scan om mee te doen, compacte boeking-QR’s, automatische bijwerkreeks en geheim bericht met bericht/afspraak/code rood. Opslagformaat 5, bestaande regels, reservekopieën en offline blijven behouden. App- en cacheversie 31.

Alle 15 `.cjs`-ingangspunten zijn geslaagd: 60 taal-/schermmaatcombinaties (NL/EN, 390×844 en 1280×900) en vijf offlinecontroles. De volledige suite is na de laatste correctie aan de sleutelbinding opnieuw groen. Geen app-JavaScript-fouten of horizontale overflow in de geteste schermen.

Restpunten: verversen kan offline geen nieuwe leden ophalen; bijwerken herhaalt alle regels omdat een ontvangstinventaris ontbreekt; uitzonderlijk grote regels passen niet in één QR onder 600 tekens. Ze blijven leesbaar, maar uitvoer via de compacte QR-route wordt met uitleg geweigerd. Geen afkappen of stil gegevensverlies. Fysieke telefoons en onafhankelijke review staan open. Zie `verslagen/systemplot-slank.md` en `testen/README.md`. Niet gepusht of samengevoegd.


## Slank herstel — versie 32

Uitgevoerd op `codex/systemplot-slank`, naar `opdrachten/slank-herstel.md`. Nieuwe boekingen gebruiken korte lidnummers en maximaal 40 tekens notitie. De 33-byte gecomprimeerde publieke sleutel, handtekening en reeksinformatie zitten binnen AES-GCM; buiten blijven uitsluitend versie, groeps-id en IV. Grote oude regels gaan als wisselende reeks. `importBook` wijzigt geen leden, Verrekend wisselt de richting vóór borgcontrole en camerascans hebben een debounce van één seconde.

Alle 15 `.cjs`-ingangspunten slagen: 60 taal-/schermmaatcombinaties en vijf offlinecontroles; de zes herstelregressies zijn groen. `node --check` en `git diff --check` slagen. Verslag: `verslagen/slank-herstel.md`.

Agy-goedkeuring staat open: de headless review kon geen leescommando toestaan. De automatische goedkeuringscontrole blokkeerde zowel alle toolrechten uitschakelen als het delen van de volledige broncode met de externe agy-dienst zonder expliciete toestemming. Nog geen onafhankelijke goedkeuring. Niet gepusht of samengevoegd.


## Slank herstel 2 — versie 33

De twee fixes uit `opdrachten/slank-herstel-2.md` zijn uitgevoerd op `codex/systemplot-slank`: P-256-decompressie naar 65 bytes vóór raw import en borgcontrole vanuit het getekende saldo, met overslaan van de uitgavenbetaler. App en cache staan op 33.

De volledige `testen/systemplot-slank.cjs`-suite slaagt: NL/EN op 390×844 en 1280×900, plus offline installatie, expliciete update 32→33 en offline herladen. Nieuwe regressies controleren beide sleutelpariteiten, 65-byte import met nagebootste Safari-beperking, en aflossing bij borg voor schuldenaar én schuldeiser zonder bevestiging. Syntaxcontrole en `git diff --check` slagen. Geen andere testingangspunten uitgevoerd. Native Safari en fysieke telefoons blijven te toetsen; onafhankelijke review staat open. Zie `verslagen/slank-herstel-2.md`. Niet gepusht of samengevoegd.


## Slank 2 — versie 34

Gebouwd op `codex/slank-2`, vanaf de samengevoegde versie 33 en het al vastgelegde besluit 29. Alle zes punten zijn uitgevoerd: UTC-verzendminuut binnen de vaste berichtenvelop, ouderdomsmelding en geen alarm bij oude code rood, stille dubbele boekingen en afspraakvolgnummers, eindafrekening vóór sleutelwisseling, voorstel voor de tweede bijwerkbeurt en code-roodinstelling met volgnummer in uitnodiging en bijwerkreeks. App en cache staan op 34.

De eindafrekening gebruikt normale boeking-QR’s voor `Verrekend` en `Borg verrekend`. Een daadwerkelijk vertrokken id met open tekort krijgt een minimale versleutelde markering die met de groepscode meegaat; een onbekend actief boekingslid krijgt geen vertreklabel. Ontbrekende boekingen wissen de markering niet: na later bijwerken wordt een werkelijk tekort zichtbaar. Bij herintreden verdwijnt de markering. Er staat geen verwijderaar of vertrekmoment bij.

De volledige `systemplot-slank.cjs`-suite is na reviewcorrecties groen: NL/EN op 390×844 en 1280×900, plus offline installatie, expliciete update 33→34 en offline herladen. Syntax en `git diff --check` zijn groen. De afsluitende herhaling van alle 15 `.cjs`-ingangspunten is na alle reviewcorrecties geheel groen: 60 taal-/schermmaatcombinaties en vijf offlinecontroles. Geen app-JavaScript-fouten, onverwachte appnetwerkverzoeken of horizontale overflow in de geteste schermen. Implementatiecommit `4f86cae`; zie `verslagen/slank-2.md`.

De automatische goedkeuringscontrole blokkeerde de externe agy-review wegens mogelijke overdracht van lokale broncode. De afzonderlijke interne dirigent-beoordelaar heeft de functionele diff na herstel goedgekeurd; diens verslag staat in `verslagen/slank-2-review.md`. Native Safari en fysieke telefoons blijven buiten deze ronde. Niet gepusht of samengevoegd.

## Versie 37 — busy-wrapper en vertreknotitie (samengevoegd)

Twee kleine verbeteringen uit de review van versie 36:

1. `A.settlePayment` zit nu in de `busy`-wrapper zodat dubbel tikken maar één boeking geeft
2. `A.departureBook` vult de notitie vooraf in met "Eindafrekening {codenaam}" / "Final settlement {codename}"

Nieuwe tests controleren de busy-status en memo-inhoud. Alle 15 testingangspunten groen. agy akkoord. Samengevoegd op main en gepusht.

---

## Versie 36 — Kas (samengevoegd)

Besluit 30 vastgelegd in BESLUITEN.md. Kerfstok en huishoudboekje worden één scherm: Kas / Money.

Wijzigingen:
- Betaalvoorstellen per eenheid bovenaan, met Geregeld via bestaande boeking-QR
- Eén kort uitgavenformulier met Meer (deelnemers, eenheid, categorie, borg)
- Ingeklapte uitgaven met categorietotalen
- Ruimte en tekorten in de uitleg bij betaalvoorstellen
- Open bericht op scanner en Mijn tafels
- Scanner start alleen na tik (behouden uit v35)

Alle 15 `.cjs`-ingangspunten groen (60 taal-/schermmaatcombinaties, vijf offlinecontroles). agy akkoord. App en cache 36; boekingsformaat, handtekeningen, QR-structuur en opslagformaat ongewijzigd. Samengevoegd op main en gepusht; sw.js toont versie 36 op systemplot.com.

## Versie 38 — geheim bericht: voor wie?

Gebouwd op `codex/geheim-bericht-voor-wie` volgens besluit 31 en `opdrachten/geheim-bericht-voor-wie.md`. Geheim bericht vraagt eerst Voor wie?: één persoon, één tafel, meer tafels met Al mijn tafels, met een woord of openbaar. Blauw/oranje onderscheid, precieze lezerszin, extra openbare bevestiging en drie losse woorden zijn aanwezig. Afspraak alleen naar één tafel; code rood alleen besloten. De lezer probeert persoonlijk, tafels en openbaar, en vraagt daarna naar het woord. Labels, verzendmoment en ouderdom blijven zichtbaar zonder berichten op te slaan.

Afzonderlijk ECDH P-256-paar per identiteit, automatisch toegevoegd bij oude opslag. Publieke sleutels gaan als 33 bytes mee binnen uitnodiging, ondertekende boeking en bijwerkcode; vóór import volgt de bestaande 65-byte decompressie. Inhoud één keer AES-GCM, sleutel per ontvanger verpakt met ECDH/HKDF, groepssleutel, PBKDF2 of vaste openbare appsleutel. Drie ongetagde envelopmaten: 4124/4636/8220 bytes voor één, maximaal zes en maximaal 24 ontvangers. Een meertafelbericht deelt geen namen of identifiers van andere tafels. Oude berichten uit versie 35–37 blijven leesbaar; oude boekingformaten blijven inleesbaar. App/cache staan op 38; opslagformaat blijft 5.

Alle 15 `.cjs`-ingangspunten zijn groen: 60 taal-/schermmaatcombinaties (NL/EN, 390×844 en 1280×900), vijf offlinecontroles inclusief 37→38. De gezamenlijke volledige suite is ook na de laatste codewijziging groen. Geen app-JavaScript-fouten, onverwachte appnetwerkverzoeken of horizontale overflow in de geteste schermen. Syntax en `git diff --check` slagen. Nieuwe routes zijn visueel gecontroleerd op beide maten; screenshots uitsluitend buiten de repository. Zie `verslagen/geheim-bericht-voor-wie.md` voor bestanden en lokaal herhalen.

Native Safari en fysieke telefoons blijven te toetsen; de geautomatiseerde Safari-nabootsing controleert ook ECDH-importen. Geen onafhankelijke review, merge of push uitgevoerd. Het vooraf aanwezige ongetrackte opdrachtbestand is niet gewijzigd of aan de commit toegevoegd.

## Versie 38 — herstel Code rood

Blokkerende bevinding uit `verslagen/geheim-bericht-review.md` hersteld volgens `opdrachten/v38-fix-codered.md`. Tafelberichten versturen bij Code rood uitsluitend `red`; de ontvanger gebruikt de lokale betekenis van de gematchte tafel. Persoonlijke berichten behouden de betekenis van de gedeelde tafel. Regressies voor twee verschillende tafelbetekenissen, één tafel, lokale terugvaltekst en persoonlijke Code rood toegevoegd in `testen/systemplot-slank.cjs`.

Alle 15 `.cjs`-ingangspunten groen: 60 taal-/schermmaatcombinaties en vijf offlinecontroles, inclusief update 37→38. Gerichte berichttests, syntaxcontrole en `git diff --check` groen. Geen appconsolefouten, onverwachte appnetwerkverzoeken of horizontale overflow in deze tests. Native Safari en fysieke toestellen niet getest. VERSION blijft 38. Op verzoek als amendement op de vorige commit; geen push. Zie `verslagen/v38-fix-codered.md` voor lokaal herhalen. Vooraf aanwezige ongetrackte opdrachten en review blijven buiten de commit.
