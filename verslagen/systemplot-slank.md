# Systemplot slank — versie 31

Uitvoering van `opdrachten/systemplot-slank.md` (appcommit `30671ac`), volgens besluiten 27 en 28. Eerst het startscherm omgebouwd, daarna boeken via QR, daarna het geheime bericht. Geen push of samenvoeging uitgevoerd.

## Gewijzigde bestanden

- `index.html`: scanner als ingang, één scan om mee te doen, één Kerfstok met boekingsformulier, compacte ondertekende boeking-QR’s, automatische bijwerkreeks, drie soorten geheim bericht en vertalingen. Appversie 31.
- `sw.js`: cacheversie 31; de bestaande expliciete updateknop en lokale offlinebestanden blijven behouden.
- `testen/systemplot-slank.cjs`: gezamenlijke browserregressies.
- De veertien bestaande `testen/*.cjs`: ingangspunten voor de passende actuele scenario’s uit die suite. De vervallen flows worden niet meer als gewenst gedrag getest.
- `testen/README.md`: testcommando’s en afbakening.
- `verslagen/systemplot-slank.md`, `HANDOFF.md` en `plan/fase-3.md`: oplevering en status.

De al aanwezige wijzigingen aan `BESLUITEN.md` en het opdrachtbestand zijn niet aangepast of meegenomen in commits.

## Gedrag en UX

De camera staat vooraan, met Laat zien, Open bericht en een kleine Mijn tafels-knop. Ook bij geweigerde cameratoegang blijven de twee hoofdbedieningen boven de uitleg staan. Na het eerste instellen en na ontgrendelen opent de scanner. Toetreden vraagt geen terugcode. Een boekingsscan bewaart de regel direct en blijft in de scanner.

Kerfstok heeft één formulier voor uitgave, schuld, borg en verrekend. Uitgaven houden categorie en verdeling per lid; bedragen blijven gehele honderdsten. Verrekend boekt in de tegengestelde schuldrichting. Borgen, tegenboekingen, eenheden, saldi en eindafrekening blijven beschikbaar. De afzonderlijke bevestigingsknop, het Huishoudboekje, de plakinvoer voor boekingen en de losse sleutelscan zijn uit de bediening verwijderd.

Laat zien buiten een groep vraagt welke tafel. In een groep toont Bijwerken één boeking per QR, met een wisselinterval van 3,5 seconden. Dubbele scans veranderen de geschiedenis niet en schrijven de versleutelde opslag niet opnieuw. Reeksinformatie toont de voortgang en vervolgens Bijgewerkt.

Geheim bericht biedt bericht, afspraak en code rood. Code rood versleutelt direct bij de keuze. De betekenis wordt als `codeRedText` in de versleutelde groepsgegevens opgeslagen; ontvangst toont de lokaal afgesproken betekenis. Gewone berichten en afspraken tonen de codenaam van de afzender. Delen en kopiëren gebruiken uitsluitend de versleutelde tekst. Open bericht leest het klembord bij de tik, met een tekstvak als dat niet lukt. Geen ontvangen of geschreven bericht wordt aan de opslag toegevoegd.

## Formaten en behoud

Boeking-QR’s gebruiken `https://systemplot.com/#b=<base64url>`. De versie-1-header heeft 168 bytes: formaatbyte, groeps-id van 16 bytes, IV, publieke P-256-sleutel van 65 bytes, ECDSA-handtekening van 64 bytes en tien bytes voor reeksinformatie. AES-GCM authenticeert ook die header. De boekingsinhoud gebruikt een compacte veldvolgorde en standaard DEFLATE-compressie. Web Crypto voert ondertekenen, controleren en versleutelen uit; er is geen eigen cryptografisch algoritme of externe dienst toegevoegd.

De reeksruimte zit ook in een losse QR. Daardoor wordt dezelfde boeking niet groter wanneer die later deel uitmaakt van een bijwerkreeks. Iedere uitgegeven URL is korter dan 600 tekens. De sleutel reist mee met de boeking; een eerder bekende sleutel voor dezelfde maker mag niet ongemerkt veranderen.

Berichten gebruiken de bestaande envelop met 2048 bytes opgevulde inhoud. Inclusief IV en AES-GCM-tag zijn dat 2076 bytes, of 2768 base64url-tekens. Er is geen URL, zichtbare groepskop of appnaam toegevoegd aan de export. De groep wordt gevonden door de eigen groepssleutels te proberen.

Opslagsleutel en toestandsformaat 5 zijn behouden. De testfixture gebruikt de groepsserializer van versie 30, inclusief een bestaande ondertekende bevestiging. Groepen, oude regels en bevestigingen blijven leesbaar; ontbrekend `codeRedText` wordt een lege tekst. Versleutelde reservekopieën en de bestaande migratie voor oudere groepen met meer dan zes leden blijven bestaan.

## Testresultaten

Alle 15 `.cjs`-ingangspunten zijn uitgevoerd en geslaagd: 60 taal-/schermmaatcombinaties en vijf offlinecontroles. De volledige suite is daarnaast na de laatste correctie aan de sleutelbinding opnieuw groen.

De volledige suite is uitgevoerd met drie gescheiden Chromium-browsercontexten in Nederlands en Engels, op 390×844 en 1280×900. Alle vier combinaties slagen. Ook de echte service-workercontrole voor installeren, wachten op de updateknop, activeren en offline herladen slaagt.

Gecontroleerd zijn de twaalf scenario’s uit de opdracht: scannerbediening; toetreden zonder terugcode; QR-lengte en herkenning van een werkelijk gerenderde QR; gelijke saldi na scannen; afwijzing van gewijzigde versleutelde inhoud en van een ongeldige ECDSA-handtekening in een verder geldig AES-GCM-pakket; zeven boekingen met verwisselde volgorde en dubbele scans; borg, verrekend en andere eenheden; de drie berichtsoorten en codenaam; vaste exportlengte zonder link; melding bij een vreemde groep; versie-30-opslag en reservekopie; beide talen en schermmaten.

Aanvullend gecontroleerd: opslagfouten laten geen spookregel achter, te grote QR-inhoud blijft bewerkbaar, leden verwijderen vernieuwt de sleutel zonder de geschiedenis te wissen, zes stoelen blijven de grens, het stickerboek telt opnieuw aanvullen niet dubbel, en vergrendelen wist de actieve sleutels en groepsgegevens uit het geheugen. Geen app-JavaScript-fouten of horizontale overflow in de geteste schermen. Schermafbeeldingen van scanner, boekingsformulier, groep en bericht zijn visueel bekeken; naar aanleiding daarvan staan camerafout-instructies onder de primaire knoppen en hebben tekstvakken de bestaande vormgeving gekregen.

## Grenzen en afwijkingen van de opdracht

1. Verversen kan zonder server of ander transport geen nieuwe naam van een andere telefoon ophalen. De naam komt mee met de eerste boeking-QR die de uitnodiger scant. De app belooft geen synchronisatie door alleen te verversen.
2. Zonder ontvangstinventaris weet de tonende telefoon niet welke regels ontbreken. Bijwerken toont daarom de volledige geschiedenis; de scanner slaat reeds bekende regels over. Dit levert dezelfde samengevoegde geschiedenis op, maar kan meer scans kosten.
3. Niet iedere combinatie van de bestaande maximale veldlengtes past in minder dan 600 tekens, ook niet met compressie. De app weigert zo’n nieuwe boeking vóór opslag met een uitleg; er wordt niets afgekapt. Een bestaande uitzonderlijk grote versie-30-regel blijft leesbaar, maar kan niet met deze compacte QR-route worden uitgegeven. De opdracht is op dit uiterste geval dus niet volledig afgedekt. Een wijziging van veldgrenzen of toestemming voor een meerdelige regel is een vervolgbesluit.
4. Fysieke iPhone-/Android-camera’s, native deelmenu’s en hun toestemmingsvensters zijn niet op echte toestellen getest. Chromium test de toestemmingsfallbacks en de inhoud van delen/kopiëren. Een onafhankelijke review staat nog open.

## Lokaal verifiëren

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000` in drie browserprofielen. Maak een groep, scan de uitnodiging op de andere profielen, boek en scan de boeking-QR’s, toon de bijwerkreeks en probeer de drie berichtsoorten. Controleer ook een herlaadactie met de bestaande toegangscode en offline herladen na installatie.

Automatisch:

```sh
SYSTEMPLOT_PUPPETEER=/pad/naar/node_modules/puppeteer node testen/systemplot-slank.cjs
```

Zie `testen/README.md` voor alle testingangspunten en optionele schermafbeeldingen.
