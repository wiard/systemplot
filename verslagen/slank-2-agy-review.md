# Slank 2 — agy-beoordeling

Beoordeeld op branch `codex/slank-2`, commit `7d20bad` (implementatiecommit `4f86cae`, versie 34), tegen `opdrachten/slank-2-open-vragen.md` en besluit 29 in `BESLUITEN.md`. Er is geen code gewijzigd.

## Oordeel

**Grotendeels goed gebouwd en alle tien scenario's zijn aanwezig en groen, maar herstel aanbevolen voor twee concrete gedragsfouten** (punt 3: foutieve afspraakmelding bij gewone scans zonder afspraak; punt 4: achterblijvende `departing`-status na afbreken van vertrek).

## Controle van de zes punten uit besluit 29

### 1. Verzendmoment (UTC, minuten) binnen de versleutelde envelop
**Akkoord.**
- `envelope()` (`index.html:467`) voegt `sent: Math.floor(Date.now()/60000)` toe in de JSON-payload vóór de opvulling naar `ENVELOPE_SIZE = 2048` en de AES-GCM-versleuteling.
- De uitvoer blijft exact 2076 bytes (12 bytes IV + 2048 bytes plaintext + 16 bytes GCM-tag), zonder leesbare kop of tijdstip buiten de versleuteling (besluit 20).
- `sent` wordt nergens opgeslagen in `st`, `kringGegevens` of `localStorage`; `clearMessage()` wist `#messageAge` bij verlaten van het scherm en bij `hideSensitive`.
- Oudere berichtformaten zonder `sent` blijven leesbaar zonder verzonnen ouderdom.

### 2. Oud bericht melding (>24 uur), code rood ouder dan 24 uur: geen alarm
**Akkoord (met kleine taalopmerking).**
- `A.readNote()` (`index.html:517`) berekent `age = Math.floor(Date.now()/60000) - result.sent` en markeert een bericht als oud bij `age > 1440`.
- Bij oude berichten toont `#messageAge` `"Oud bericht, verstuurd {n} dagen geleden"` / `"Old message, sent {n} days ago"` met `Math.floor(age/1440)`.
- Bij oude code rood blijft `#messageBody` leeg (geen alarmtekst); bij een gewoon oud bericht blijft de inhoud wel leesbaar (apart geverifieerd voor 49 uur oud: toont `"Oud bericht, verstuurd 2 dagen geleden"` en de tekst).
- **Kleine opmerking:** bij 25 tot 47 uur oud toont de tekst `"1 dagen geleden"` / `"1 days ago"`. Dat volgt letterlijk de sjabloonregel uit de opdracht, maar enkelvoud ("1 dag geleden" / "1 day ago") leest netter.

### 3. Boeking met bekend id: stil negeren. Afspraak met lager volgnummer: melding
**Deels akkoord — één concrete gedragsfout bij afspraken.**
- **Bekende boeking:** werkt goed. `importBook()` (`index.html:689`) herkent een boeking met bekend `id` en identieke `sig` en bekende sleutel zonder de versleutelde opslag te herschrijven. `receiveBookQR()` (`index.html:781`) keert bij een losse boeking (`known && !r.sync`) stil terug zonder toast of statusmelding, terwijl dezelfde boeking binnen een bijwerkreeks (`r.sync`) nog wel meetelt voor de voortgang. Een vervalste boeking met bestaand `id` maar andere `sig`/inhoud wordt door `mergeBook()` nog steeds geweigerd met `bookInvalid`.
- **Afspraakvolgnummer (fout):** `processCode()` (`index.html:574` en `590`) doet:
  ```js
  if(b.versie<=a.versie){g.afspraak=a;same=true}else g.afspraak=b;
  ...
  if(same)toast(t('newerAppointment'));
  ```
  Een nieuwe groep zonder afspraak heeft `versie: 0`. Daardoor is `0 <= 0` altijd waar. Bij elke gewone wederzijdse uitnodigingsscan en elke sleutelvernieuwing zonder afspraak verschijnt onterecht de toast `"Je hebt al een nieuwere afspraak."` / `"You already have a newer appointment."` (geverifieerd in headless Chromium: `#toast` wordt direct zichtbaar na wederzijdse scan zonder afspraken). Hetzelfde gebeurt als beide telefoons exact dezelfde afspraak met gelijk volgnummer hebben. De melding hoort niet te verschijnen wanneer beide versies 0 zijn (geen afspraak) of beide afspraken inhoudelijk gelijk zijn.
- **Kleine opmerking:** `chooseAppointment` en `appointmentDialog` (`index.html:520-529`) zijn nu ongebruikte restcode.

### 4. Vertrek: eindafrekening eerst, dan pas nieuwe groepssleutel. Open tekort als 'vertrokken'
**Deels akkoord — één concrete gedragsfout en twee inhoudelijke kanttekeningen.**
- **Volgorde en werking:** tikken op een lid opent eerst `S.departure` (`index.html:618`) met borg, schuld, ruimte en `"krijgt terug"` / `"tekort"`. `Verrekend` (`departureBook`) en `Borg verrekend` (`departureDeposit`) openen het gewone boekingsformulier voor het vertrekkende lid en maken echte ondertekende boeking-QR's zonder de groepssleutel aan te raken. Pas `Verder met vertrek` (`finishDeparture`) met bevestigingsdialoog vernieuwt de groepssleutel (`seq + 1`) en toont de nieuwe uitnodigings-QR.
- **Markering `'vertrokken'`:** na de interne review is terecht een expliciete `departed`-lijst binnen de versleutelde groepsgegevens ingevoerd, zonder vertrekdatum of verwijderaar (in lijn met besluit 18). Een onbekend actief boekingslid krijgt geen label `'vertrokken'`, ontbrekende boekingen wissen de markering niet (zodat een derde telefoon na uitnodiging + later bijwerken het tekort met `'vertrokken'` toont) en bij herintreden verdwijnt de markering.
- **Concrete fout (`departing` lekt bij teruggaan):** `departing` wordt gezet in `A.removeMember`, maar alleen gewist in `A.finishDeparture` (`index.html:632`) en `hideSensitive` (`index.html:808`), niet bij `ga(...)` of `A.erase`. Als een gebruiker het vertrekscherm opent, zonder te verwijderen op `Terug` klikt en later een gewone boeking-QR of bijwerkcode toont (`showQRs`), blijft daar onbedoeld de knop `Eindafrekening` (`resumeDeparture`) staan (geverifieerd in headless Chromium).
- **Kanttekening 1 (naam van vertrokken lid in kerfstok):** omdat compacte boekingen vanaf versie 32 volgnummers (`"1"`, `"2"`, ...) in `r.names` zetten (`index.html:715, 720`) en `departed` alleen 8-byte `memberId`'s bewaart, valt `memberName(id)` na verwijdering uit `leden` terug op dat nummer. In headless Chromium toont de kerfstok na het verwijderen van `Maanlicht` met € 10 schuld: `2 · vertrokken: tekort € 10,00`. Dat spaart metadata (besluit 18), maar maakt bij meerdere vertrokken leden niet meer zichtbaar wie bedoeld wordt.
- **Kanttekening 2 (tekort pas later bekend):** `finishDeparture` (`index.html:627`) voegt `lidId` alleen aan `departed` toe als `memberHasShortfall(g.boek||[], lidId)` op dat moment lokaal waar is. Als de verwijderaar een openstaande schuldboeking van een ander lid nog niet had bijgewerkt, blijft dat tekort na later bijwerken wel zichtbaar in de kerfstok, maar zonder het label `'vertrokken'`.

### 5. Na bijwerken: 'Laat nu jouw bijwerkcode zien'
**Akkoord (met kleine HTML-opmerking).**
- Na ontvangst van de volledige bijwerkreeks zet `receiveBookQR()` (`index.html:793-795`) `st.cur = r.group` en toont in `#scan-status` de melding `"Laat nu jouw bijwerkcode zien"` / `"Now show your update code"` met één primaire knop (`Laat zien` / `Show`) naar `showCurrent`.
- In headless Chromium geverifieerd: klikken op `[data-a=showCurrent]` schakelt direct naar `showQRs` met de eigen bijwerkcode van die groep.
- **Kleine HTML-opmerking:** `#scan-status` in `S.scan` (`index.html:595`) is een `<p>`-element. Daarin via `innerHTML` nog een `<p>` en `<button>` plaatsen levert ongeldige geneste `<p>`-markup op; een `<div id="scan-status" role="alert">` is netter.

### 6. Code rood: groepsinstelling met volgnummer, mee in uitnodiging en bijwerkreeks
**Akkoord.**
- `codeRedSeq` wordt gevalideerd met `readSeq`, versleuteld opgeslagen in `kringPak`/`kringLees` (standaard `0` voor oudere opslag) en bij opslaan via `#codeRed` in `S.group` verhoogd met 1 (`index.html:378`). Geheime berichten kunnen de instelling niet wijzigen.
- De instelling reist versleuteld mee in de uitnodiging (`A.invite` / `processCode`) en als eigen geauthenticeerd record (pakkettype 4) in elke bijwerkreeks (`syncQRs`, `index.html:759-770`), ook wanneer er nog geen boekingen zijn.
- Alleen een strikt hoger `codeRedSeq` overschrijft de lokale waarde; gelijke of lagere volgnummers laten de opslag ongemoeid. Lange betekenissen worden via pakkettype 3 in fragmenten onder 600 tekens gesplitst en in willekeurige volgorde weer samengevoegd.
- **Kleine opmerking:** `A.invite()` fragmenteert lange `codeRedText` (tot 500 tekens) niet, waardoor de uitnodigings-QR bij zeer lange teksten dicht wordt (bestond ook al in versie 33).

### Overige controles
- **Startscherm en complexiteit:** het startscherm (`scan`) is ongewijzigd; geen nieuwe startschermknoppen toegevoegd.
- **Veiligheid en XSS:** alle gebruikersinvoer in de gewijzigde en nieuwe templates gebruikt `esc()` of `.textContent`.
- **Versiebeheer en service worker:** `index.html` staat op `VERSION=34`, `sw.js` op `VERSION = '34'`, alle assets bestaan, en de offline-updateproef test 33 naar 34.

## Controle van de tests voor de 10 scenario's

Alle tien scenario's uit `opdrachten/slank-2-open-vragen.md` zijn aanwezig in `testen/systemplot-slank.cjs`. De 14 overige `.cjs`-bestanden in `testen/` roepen de passende deelmodi (`scanner`, `lifecycle`, `messages`, `legacy`, `ledger`) van dezelfde suite aan.

| # | Scenario | Status | Opmerking |
|---|---|---|---|
| 1 | Dezelfde boeking twee keer scannen verandert niets | Aanwezig en correct (`r. 49`) | Controleert boeklengte, identieke versleutelde `localStorage` en ongewijzigde `#toast`. |
| 2 | Oude afspraak overschrijft geen nieuwere | Aanwezig, deels onvolledig (`r. 54-59`) | Test 7 vs 8, 8 overnemen en 8 vs 8. Mist controle op twee afwijkende afspraken met gelijke versie en mist controle dat er geen afspraakmelding verschijnt wanneer er geen afspraak is. |
| 3 | Code rood van 25 uur geleden: melding "Oud bericht", geen alarm | Aanwezig en correct (`r. 109-111`) | Controleert `#messageAge` (`Oud bericht` / `Old message`) en leeg `#messageBody`. |
| 4 | Bericht van 1 uur geleden: geen melding | Aanwezig en correct (`r. 112-113`) | Controleert leeg `#messageAge` en leesbare inhoud. (Gewoon oud bericht >24 uur niet apart getest in suite; wel handmatig bevestigd.) |
| 5 | Berichtenvelop nog steeds even lang | Aanwezig en correct (`r. 124, 128`) | Controleert 2076 bytes voor alle drie berichtsoorten en gelijke base64url-lengte. |
| 6 | Vertrek met borg: eindafrekening voor terugkrijgen en tekort | Aanwezig en correct (`r. 161-175`) | Controleert terugkrijgen (€ 2), tekort (€ 5), boeking-QR's voor `depositSettled` en `settled` vóór sleutelwisseling, en overflow op 390/1280 px. |
| 7 | Vertrek met open tekort: zichtbaar als "vertrokken" na nieuwe groepssleutel | Aanwezig en sterk (`r. 44, 176-185`) | Controleert nieuwe sleutel, behoud van boekingen, `vertrokken` + `tekort € 5,00` bij verwijderaar én derde telefoon na uitnodiging + bijwerken, en geen label bij onbekend actief boekingslid. Controleert niet op herkenbare lidnaam. |
| 8 | Twee leden met verschillende missende boekingen werken om beurten bij | Aanwezig, kleine lacune (`r. 61-68`) | Controleert voorsteltekst in `#scan-status` en gelijke eindsaldi na twee beurten, maar klikt de knop `[data-a=showCurrent]` niet daadwerkelijk aan. |
| 9 | Nieuw lid kent betekenis van code rood na één scan | Aanwezig en sterk (`r. 30, 62-73`) | Controleert directe overdracht via één uitnodigingsscan, bijwerken zonder boekingen, lange tekst met omgekeerde fragmenten (<600 tekens) en negeren van lagere `codeRedSeq`. Controleert bij `connect(b)` niet expliciet `codeRedSeq === 1`. |
| 10 | Alle bestaande tests groen; NL/EN, 390 en 1280 px | Aanwezig en groen (`r. 11-208`) | Bevat NL/EN, 390×844 en 1280×900, nul appfouten/netwerkverzoeken/overflow en offline update 33 naar 34. |

## Zelf uitgevoerde verificatie

- `lsof -i :8000 -i :8001`: beide poorten vrij.
- `git diff --check db85d4f..7d20bad`: groen.
- `node --check testen/systemplot-slank.cjs` en inline-JS-syntaxcontrole met `vm.Script`: groen.
- Volledige suite zelf gedraaid:
  `SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer gtimeout 240 node testen/systemplot-slank.cjs < /dev/null`
  Uitkomst: `PASS all` voor `nl 390×844`, `nl 1280×900`, `en 390×844`, `en 1280×900` en `PASS offline installation, explicit update and offline reload` (26s).
- Gerichte aanvullende proeven in headless Chromium (zonder codewijziging) bevestigden:
  - wederzijdse scan zonder afspraak toont onterecht toast `"Je hebt al een nieuwere afspraak."`;
  - gewoon bericht van 49 uur oud toont `"Oud bericht, verstuurd 2 dagen geleden"` met behoud van berichttekst;
  - klikken op `[data-a=showCurrent]` in `#scan-status` na bijwerken opent `showQRs`;
  - teruggaan vanaf `S.departure` laat `departing` staan waardoor `[data-a=resumeDeparture]` verschijnt op latere `showQRs`-schermen;
  - een vertrokken lid met tekort wordt in `S.ledger` getoond als `2 · vertrokken: tekort € 10,00`.
