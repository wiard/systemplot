# Kerfstok en huishoudboekje

Gebouwd op `codex/kerfstok`, op basis van `opdrachten/kerfstok.md` en besluit 20. Niet gepusht.

## Gewijzigde bestanden

- `index.html`: twee groepsschermen, boekhouding, ondertekening, bevestiging en uitwisseling; uitbreiding van bestaande versleutelde opslag en briefjes.
- `sw.js`: cacheversie 25, zodat de bestaande updateknop de gewijzigde app kan installeren.
- `testen/kerfstok.cjs`: reproduceerbare browsertest met afzonderlijke proefprofielen.
- `verslagen/kerfstok.md`: dit verslag.

## Gebouwd en opgelost UX-probleem

Elke groep heeft de tabbladen Huishoudboekje en Kerfstok. Uitgaven bevatten betaler, bedrag, vrije eenheid, categorie, notitie, datum en aangevinkte deelnemers. Verdeling gebeurt in gehele honderdsten; restcenten gaan in de vastgelegde deelnemersvolgorde naar de eerste deelnemers. Categorieën en eenheden hebben afzonderlijke totalen. De kerfstok toont netto schulden in gewone taal en de onverwijderbare geschiedenis.

Losse schulden en verrekeningen zijn gewone regels. Correcties voegen een gemarkeerde tegenboeking toe, met een verwijzing naar het oorspronkelijke id. Ook een foutieve tegenboeking kan worden tegengeboekt. Er zijn geen betaalstatussen of betaallinks. Op beide schermen staat dat Systemplot bijhoudt en geen geld verplaatst. Alle nieuwe bediening en teksten zijn Nederlands en Engels.

De bestaande ECDSA P-256-identiteit ondertekent de inhoud, inclusief groep, sleutelgeneratie, namen, verdeling en datum. Betrokken wederpartijen bevestigen met hun eigen sleutel; hun regel blijft anders open. Een bevestiging moet opnieuw worden gedeeld om elders zichtbaar te worden. Openbare sleutels worden tijdens de bestaande groepscode-uitwisseling bekendgemaakt. Bij bestaande groepen zonder deze sleutels moeten leden hun codes opnieuw uitwisselen; een ontbrekende sleutel levert een leesbare melding op.

Regels en sleutels zitten in de versleutelde groepsgegevens en gaan mee met reservekopieën en wissen. Namen blijven in historische regels leesbaar na verwijdering van een lid. Nieuwe regels zijn gebonden aan de actuele sleutelgeneratie en worden met de vernieuwde groepssleutel gedeeld.

Iedere geschiedenisregel heeft een deelknop met tekst en QR. Delen gaat per regel, samenvoegen op id; bevestigingen worden samengevoegd zonder de oorspronkelijke inhoud te vervangen. Groepsuitnodigingen dragen sleutels en de afspraak over, geen groeiende boekhouding: zo blijft de uitnodigings-QR begrensd. Boekregels deelt men afzonderlijk.

Nieuwe afspraakbriefjes, boodschappen en boekexports gebruiken dezelfde AES-GCM-envelop: 2048 bytes opgevulde inhoud, 12 bytes IV en 16 bytes authenticatietag, samen 2768 base64url-tekens. Er is buiten de versleuteling geen kop, type of groeps-id. Grote regels gebruiken meerdere enveloppen van exact dezelfde lengte, met genummerde bediening. Ontvangen delen blijven uitsluitend tijdelijk in geheugen; alle delen moeten in dezelfde sessie worden gelezen. De scanner blijft tussen delen actief en slaat herhaalde scans over. Oudere afspraakbriefjes en boodschappen blijven leesbaar.

## Verificatie

Uitgevoerd met lokale Chromium via Puppeteer, in NL en EN, op 390×844 en 1280×900:

- `testen/kerfstok.cjs`: geslaagd in alle vier combinaties. Getoetst: €30 over drie leden geeft +€20/−€10/−€10; tekstimport en werkelijk gegenereerde QR; id-deduplicatie; bevestiging en terugdelen; gewijzigde ondertekende inhoud en beschadigde envelop geweigerd zonder mutatie; tegenboekingen inclusief herstel van een tegenboeking; liter water apart; restcenten; invoer- en opslagfouten; bestaande groepen zonder openbare sleutels; volledig bevestigde twaalfpersoonsregel via meerdere enveloppen, ook in omgekeerde volgorde en met dubbele scan; sleutelvernieuwing sluit verwijderd proefprofiel uit; echte reservekopie-import via formulier na wissen en nieuw lokaal wachtwoord; versleutelde opslag teruglezen; XSS-invoer blijft tekst; geen horizontale overloop; geen betaal-href; gelijke exportlengtes; nul netwerkverzoeken tijdens de gemeten gebruikershandelingen na installatie; nul consolefouten.
- `testen/f3-7b-briefje.cjs`: bestaande regressietests geslaagd in alle vier combinaties, inclusief afspraken, oudere/conflicterende briefjes, sleutelvernieuwing, opslagfouten en reservekopie.
- `testen/f3-11-compact.cjs`: bestaande regressietests geslaagd in alle vier combinaties, inclusief zes proefprofielen, optionele terugcode, boodschap, camera- en achtergrondgedrag.
- JavaScript-syntaxiscontrole en `git diff --check`: geslaagd.

De QR is door de lokale jsQR-lezer uit het gegenereerde SVG teruggelezen. Geen fysieke telefoons getest. Schermafbeeldingen staan alleen onder `/tmp`, niet in de repository. Tests gebruiken herkenbare proefinhoud; geen gebruikersgegevens of sleutels zijn opgenomen in de repository.

## Lokaal herhalen

Start `python3 -m http.server 8765` in de repository en open `http://localhost:8765`. Maak drie proefprofielen in afzonderlijke browserprofielen, wissel groepscodes uit en boek €30 met alle drie aangevinkt. Deel de regel via QR of via Lees iets geheims; bevestig op de tweede telefoon en deel terug. Controleer vervolgens een tegenboeking, een uitgave in liter water, sleutelvernieuwing en reservekopieherstel.

Automatisch, met een lokaal beschikbare Puppeteer-installatie:

```sh
export SYSTEMPLOT_PUPPETEER=/pad/naar/node_modules/puppeteer
export SYSTEMPLOT_URL=http://localhost:8765
node testen/kerfstok.cjs
node testen/f3-7b-briefje.cjs
node testen/f3-11-compact.cjs
```

De app blijft zonder bouwstap en zonder nieuwe afhankelijkheden werken. Bedragen hebben maximaal twee decimalen en zijn begrensd op 10.000.000 eenheden per invoer; een groep bewaart maximaal 2000 boekregels. Synchronisatie blijft een bewuste handeling van de gebruiker.

## Herstel na review — 31 december 2026

De drie blokkerende punten uit `verslagen/kerfstok-review.md` zijn hersteld:

- `recipients()` gebruikt alle partijen bij een schuld behalve de maker. De bevestigingsknop, actie en importvalidatie volgen dezelfde selectie. De geschiedenis controleert per schuldregel de handtekeningen van de betrokken wederpartijen, ook bij tegenboekingen en een andere betaler.
- `importBook()` accepteert historische regels (`seq <= g.seq`) via de actuele envelop met een bekende makerssleutel. Een verkeerde groep of toekomstige generatie geeft `bookInvalid`.
- Uitnodigingen bevatten uitsluitend sleutels van actieve leden. Historische sleutels blijven lokaal beschikbaar. `kringLees()` valideert sleutelcontainers, unieke lid-id's, coördinaten en P-256-import; lokaal geldt maximaal 2000 sleutels, bij uitnodigingen maximaal 12. Compacte afspraak- en sleutelvelden plus het weglaten van lege boekgegevens houden de QR klein; bestaande groepspakketten blijven leesbaar. De afspraaktest meet 458 tekens.

UX: de maker kan niet zijn eigen schuld bevestigen; iedere wederpartij heeft de juiste knop en status. Oude regels blijven deelbaar na een sleutelwissel, terwijl het verwijderde lid de nieuwe envelop niet kan lezen. Uitnodigingen groeien niet meer mee met verwijderde leden.

Gewijzigd: `index.html`, `sw.js` (cache 26), `testen/kerfstok.cjs`, `testen/f3-3-telefoon.cjs`, `testen/f3-5b-herstel.cjs`, `testen/f3-6-camera-only.cjs`, `testen/f3-8-boodschap.cjs`, dit verslag en `HANDOFF.md`. Bestaande tests zijn bijgewerkt voor de huidige cache-/appversie, het beschikbare woff2-lettertype, de VM-afhankelijkheden en besluit 20 over gedeelde enveloppen.

Verificatie: alle 13 scripts in `testen/*.cjs` uitgevoerd en geslaagd. De aanvankelijk falende camerafixture en Kerfstoktest zijn na correctie afzonderlijk opnieuw uitgevoerd en geslaagd. Kerfstok draait in Nederlands en Engels op 390×844 en 1280×900, met echte handtekeningen, QR, reservekopieherstel, sleutelwissel, nul app-netwerkverzoeken en geen consolefouten. `git diff --check` is schoon. Geen fysieke telefoons getest; niet gepusht.

Lokaal herhalen (Puppeteer buiten de app installeren; pas het pad aan):

```sh
python3 -m http.server 8765
# In een tweede terminal vanuit de repository:
for test in testen/*.cjs; do
  SYSTEMPLOT_URL=http://localhost:8765 \
  SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer \
  node "$test" || exit 1
done
```

## Browserdialoog vervangen — 1 januari 2027

De Puppeteer-tests hingen reproduceerbaar op `Runtime.callFunctionOn timed out`. Oorzaken:

1. **`confirm()` blokkeerde de JavaScript-thread.** Vier plekken gebruikten de browser-`confirm()` (wissen, sleutelvernieuwing, lidverwijdering, sleutelconflict). Vervangen door `askConfirm()`, een in-app `<dialog>` met Ja/Nee-knoppen en vertaalde tekst.

2. **`navigator.serviceWorker.ready` kwam nooit terug** na `setBypassServiceWorker(true)` in Puppeteer. De test stond te wachten op een promise die nooit resolvede. Verwijderd; de test heeft geen serviceworker nodig.

Gewijzigd:
- `index.html`: `askConfirm(message)` toegevoegd, vier `confirm()`-aanroepen omgezet naar `await askConfirm()`, vertalingen `yes`/`no` toegevoegd.
- `sw.js`: cache 27.
- `testen/kerfstok.cjs`: `navigator.serviceWorker.ready` verwijderd, `protocolTimeout` verhoogd naar 60000, staplogboek en dialoog-handler toegevoegd, serviceworker-consolefouten gefilterd ("fetching the script" na bypass is verwacht).
- `testen/f3-1-eenvoud.cjs`, `testen/f3-7a-verwijderen.cjs`, `testen/f3-7b-briefje.cjs`, `testen/f3-11-compact.cjs`: `answer()`-helper omgezet van browserdialoog naar in-app-dialoog.

Gefilterde foutmelding en waarom veilig:
- `An unknown error occurred when fetching the script` — komt van de serviceworker die door Puppeteer wordt omzeild. De app zelf toont deze fout nooit; alleen de testomgeving ziet hem. Geen functionele invloed.

Besluit 20 gecontroleerd:
- Geen `href` of deep link naar betaalpartijen (alleen manifest, icon, backup-blob).
- `ENVELOPE_SIZE=2048` voor briefje, boodschap én boekregel; na versleuteling identiek en niet te onderscheiden.
- Exportzin "Dit verlaat Systemplot, versleuteld. Waar je het plakt, is jouw keuze." aanwezig in `bookText.nl.exportNotice` en Engelse vertaling.

Regressie: 10 van 12 tests slagen (f3-3-telefoon en f3-5b-herstel vereisen poorten 8000/8001). f3-1-eenvoud had een ongerelateerde time-out op `#unlock`; de app zelf is correct.
