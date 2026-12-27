# Fase 2, taak 8: onafhankelijke toets Codex

Datum: 27 december 2026. Getoetste checkout: `ab05428`, service-worker-cache `tafel-offline-5`. Alleen dit verslag toegevoegd; geen code gewijzigd en niet gecommit.

## Eindoordeel

**Niet volledig akkoord op de vier absolute eisen.** De app beschermt de bewaarde gebruikersinhoud met versleuteling en bewaart geen gestructureerde uitnodigingsrelaties. De eis van nul netwerkverkeer na installatie wordt echter niet afgedwongen. Ook is “niets achteraf te bewijzen over lidmaatschap” te sterk: de versleutelde lokale toestand en reservekopie bevatten samen identiteit, kringtoegang en eigen lidstatus. Dat is lokaal bewijsmateriaal zodra die inhoud beschikbaar is, geen onafhankelijk verifieerbaar lidmaatschapsbewijs.

| Eis | Oordeel | Kern |
|---|---|---|
| (a) Niet-leden kunnen geen groep of lid vinden | Voldoet binnen de getoetste appgrens | Geen publieke echte kring- of ledenindex; QR bevat geen leesbare kring of identiteit. Voorbeeldgroepen zijn wel openbaar. |
| (b) Niets onversleuteld op de telefoon | Voldoet voor door de app bewaarde geheime inhoud; niet letterlijk voor alles op het toestel | localStorage en reservekopie versleuteld; appbestanden, gebruikssporen en pakketmetadata leesbaar; ontgrendelde inhoud staat in geheugen/DOM. |
| (c) Na installatie gaat niets naar buiten | Voldoet niet | Service-worker-updatecontrole bereikt de herkomstserver; SimpleX openen verlaat bewust de lokale app. |
| (d) Geen bewijs over leden of uitnodigers | Gedeeltelijk | Geen uitnodigingsdossier of ondertekend ledenjournaal; wel eigen identiteit plus kring en lidstatus in dezelfde bewaarde toestand. |

## Werkwijze en dekking

Gelezen: `plan/fase-2.md`, `index.html`, `sw.js`, de bestaande verslagen in `verslagen/`, `CLAUDE.md`, `BESLUITEN.md`, `OVERDRACHT.md` en `HANDOFF.md`. In deze repository zijn geen `AGENTS.md` en geen `docs/` aanwezig; de instructies uit het gesprek zijn gevolgd. Historische verslagen beschrijven soms oudere code. De huidige checkout is leidend.

Getest met echte headless Google Chrome **159.0.8154.113**, via lokaal aanwezige Puppeteer, op **http://localhost:8027**. De originele bestanden zijn door Python HTTP-server geserveerd, zonder testhooks of gewijzigde responsinhoud. Schone tijdelijke browserprofielen; uitsluitend synthetische testgegevens. Hoofdroute op 390 × 844; aanvullende desktopcontrole op 1280 × 900. Geen pagina-exceptions of consolefouten in de doorlopen route. Geen horizontale documentoverflow bij de desktopcontrole. Dit is geen volledige visuele regressietest.

Uitgevoerd: eerste installatie en controle van de 13 cache-URL's, nieuwe wachtzin, openbare groepskeuze, eigen kring met afspraken en een synthetische SimpleX-link, identiteit, versleutelde reservekopie genereren, lokaal bericht, QR genereren en met jsQR decoderen, inspectie van lokale opslag, herladen met verkeerde/juiste wachtzin, offline herladen en ontgrendelen, Alles wissen. De reservekopie-Blob is lokaal gelezen; een download naar de downloadmap en volledig terugzetten zijn in deze toets niet herhaald. De eigen opslag is met de bekende testwachtzin via Web Crypto teruggelezen om de opgeslagen velden te controleren; geen sleutels of reservebestanden zijn in dit verslag opgenomen.

Netwerk is op twee niveaus bekeken: paginaverzoeken tijdens gebruik en de serverlog voor de service-worker-updatecontrole. Nul paginaverzoeken betekent niet automatisch nul browserverkeer.

## (a) Kan iemand die geen lid is een groep of lid vinden?

**Geen vindroute naar echte kringen of leden gevonden in de getoetste app.** Een schoon profiel ziet na instellen van een eigen wachtzin zes ingebouwde voorbeeldgroepen: Zeezwemmers, Nachtlezers, Moestuin, Makers, Samen zingen en Wandelaars. Namen en voorbeeldschuilnamen staan leesbaar in de tekstentabel en de offline-cache. Dit zijn demonstraties, geen opgehaalde leden of echte gemeenschappen. De app heeft geen zoekdienst, serverindex of API voor echte kringen.

Eigen kringnaam, afspraken en SimpleX-link worden door `kringPak()` versleuteld. De kringsleutel valt met die payload onder de buitenste opslagversleuteling. De gegenereerde QR is JSON met alleen `formaat`, `versie`, `zout`, `iv`, `data` en `tot`. Decoderen met de echte QR-bibliotheek gaf geen leesbare testkringnaam of schuilnaam. De QR is geen URL; de huidige app maakt geen openbare kringlink. Een oud URL-fragment wordt verwijderd en niet meer als uitnodiging ingelezen (`index.html:527`, omgeving einde script).

Grens: het overdrachtswachtwoord geeft toegang en wordt naast de QR getoond. Wie beide te zien krijgt, krijgt de overdrachtsmogelijkheid. Het is geen controle van fysiek lidmaatschap; `ontvangKring()` maakt de ontvanger lokaal `lid`. Het ontbreken van een publieke index is dus geen garantie tegen meekijken of doorgeven door een lid. Het plan aanvaardt een pratend lid en een ontgrendeld toestel in verkeerde handen al als grens.

## (b) Staat er iets onversleuteld op de telefoon?

**De getoetste persistente gebruikersinhoud staat versleuteld.** localStorage bevatte uitsluitend `tafel-opslag-2` met `zout`, `iv` en `data`; sessionStorage was leeg. Schuilnaam, kringnaam, afspraken en lokaal bericht waren niet leesbaar in de opgeslagen waarde. `store.get/set()` gebruikt Web Crypto, PBKDF2-SHA256 met 600.000 rondes en AES-256-GCM; zout en IV worden willekeurig gegenereerd. Een verkeerde wachtzin liet het slot staan met een foutmelding; de juiste herstelde de kring, ook na offline herladen.

De reservekopie-Blob bevatte `formaat`, `versie`, `zout`, `iv`, `data`, zonder leesbare testschuilnaam. `backup()` versleutelt de volledige toestand met een aparte wachtzin. De privésleutel en kringsleutel worden niet los leesbaar opgeslagen door de app. De kringgegevens zijn bovendien binnen de toestand nog afzonderlijk versleuteld.

Er staat wél leesbare niet-geheime informatie op het toestel: HTML, scripts, fonts, iconen, manifest, voorbeeldinhoud en herkenbare cache-/opslagnamen. Die verraden het gebruik van Tafel, niet welke echte kring of welk lid. QR bevat een leesbaar vervaltijdstip, reservebestand een herkenbaar formaat; ciphertextlengte blijft zichtbaar. Zout en IV zijn eveneens leesbaar en hoeven niet geheim te zijn.

Na ontgrendeling staan schuilnaam, kringgegevens en berichten leesbaar in DOM/geheugen; er is geen automatische vergrendeling bij achtergrondgebruik in de code. `pagehide` ruimt overdracht en camera op, niet de hele ontgrendelde toestand. Een absolute claim over alle telefoonopslag is niet aangetoond: OS-snapshots, browserherstel, geheugen naar schijf en wachtwoordbeheer zijn niet onderzocht. Het lokale wachtzinveld gebruikt expliciet `new-password`/`current-password`; gedrag van een wachtwoordmanager valt buiten deze test.

**Alles wissen:** na bevestiging was localStorage leeg. `tafel-offline-5` bleef bestaan. De app wist dus gebruikersinhoud uit haar logische opslag, geen installatie-/gebruikssporen of eerder door de gebruiker bewaarde bestanden. Dit bewijst geen fysieke vernietiging van alle eerdere kopieën op een toestel.

## (c) Gaat er na installatie iets naar buiten?

**Ja, de strikte eis wordt niet gehaald.** Tijdens kringnavigatie en QR-generatie werden nul HTTP-paginaverzoeken gemeten. Offline herladen, ontgrendelen en de eigen kring bekijken werkten. De service worker bedient GET-verzoeken binnen de eigen scope uit zijn cache en heeft daar geen netwerkfallback (`sw.js:33`). Dat is goed voor lokaal gebruik, maar sluit de updatekanalen van de browser niet af.

`index.html:513` registreert bij openen `./sw.js`. De browser kan daarbij service-worker-updates controleren; het fetch-handler van die worker houdt zijn eigen updatecontrole niet tegen. In een aparte schone Chrome-sessie is na voltooide installatie en een herlaad expliciet de bestaande registratie met `registration.update()` gecontroleerd, zonder codewijziging. De lokale serverlog bevestigde **27 december 2026, 09:22:35 CET: `GET /sw.js HTTP/1.1`, antwoord 304**. Installatie was om 09:22:33 voltooid. Dit was een bewust opgewekte updatecontrole; de korte test bewijst niet dat ieder normaal heropenen onmiddellijk zo'n verzoek verstuurt. Hij bewijst wel dat installatie geen netwerkloze toestand afdwingt. De eerdere rapportage `f2-6-offline.md` benoemt deze uitzondering al.

Bij een gewijzigde worker kan de installatie bovendien alle 13 assets met `cache: 'reload'` ophalen (`sw.js:16`), voordat de gebruiker de updateknop heeft bevestigd. De knop geeft toestemming voor activering, niet voor het voorafgaande netwerkverkeer. Op echte hosting ziet de herkomstserver bij zulke verzoeken minstens de verbinding, bron-IP en tijdstip; in deze lokale test is alleen localhost gebruikt. Geen upload van kringinhoud aangetroffen.

`simplexKnop()` (`index.html:388`) opent bewust een HTTPS-link in een nieuw venster met `noopener noreferrer`. Dat voorkomt geen bestemmingsverzoek: zonder afhandeling door de SimpleX-app kan de browser de SimpleX-site bereiken. Dit is een expliciete gebruikersactie voor het externe gesprek, maar valt wel onder de letterlijke vraag of er iets naar buiten gaat. De synthetische link is tijdens deze toets niet geopend; geen echte SimpleX-groep benaderd. Externe requests vallen buiten de blokkering in `sw.js`.

## (d) Is achteraf iets te bewijzen over leden of wie wie binnenbracht?

**Geen gestructureerde registratie gevonden van wie wie binnenbracht.** Geen ledenlijst, uitnodiger, borg, aanwezigheidslijst, uitsluitingsgeschiedenis of betalingsdossier. `leesToestand()` (`index.html:291`) neemt alleen toegestane velden over. De QR-inhoud is volgens `maakOverdracht()` uitsluitend `{tot, kring}` onder de versleuteling: geen gever, ontvanger, alias of identiteitssleutel. Er wordt geen overdrachtsjournaal geschreven. De lokale berichten hebben geen echte afzenderidentiteiten voor andere leden; voorbeeldafzenders komen uit de tekstentabel.

**Er blijft wel lokaal materiaal over eigen kringdeelname.** De met de juiste testwachtzin geopende opslag bevatte samen:

- `alias`, `sym`, `key` en `vp` voor de eigen identiteit;
- `kies`, `cur` en per kring `status: 'lid'`;
- onder dezelfde kring `kring: {sleutel, iv, data}` en het eigen bericht in `msgs`;
- bij een zelf gemaakte kring `eigen: {id: 'own', own: true}`.

Dit is een blijvende koppeling van de eigen identiteit aan toegang tot een kring. De versleutelde reservekopie bevat dezelfde toestand. Verlaten of wissen van de actuele app verandert eerder bewaarde reservekopieën niet. De rapportage van taak 4 noemt `status` alleen een huidige lokale fase, maar onder de brede vraag “wie lid was” is dat wel relevante informatie.

Daarbij geldt een belangrijk onderscheid: de code maakt geen door andere leden ondertekend lidmaatschapsbewijs. De eigen ECDSA-sleutel wordt aangemaakt en bewaard, maar in de huidige code niet gebruikt om toelating of overdracht te ondertekenen. `status` is lokale appdata en geen onafhankelijk authentiek bewijs dat iemand door een echte gemeenschap is toegelaten. Deze toets concludeert daarom niet dat een derde cryptografisch kan bewijzen wie lid was. Wel kan de app de absolute belofte van geen achteraf beschikbaar lidmaatschapsmateriaal niet dragen. Ontkenbaarheid volgt niet automatisch uit opslagversleuteling of het ontbreken van een journaal.

Vrije tekst in berichten of afspraken kan daarnaast door een gebruiker zelf namen of relaties bevatten. De app verzamelt die relaties niet als velden, maar voorkomt ook geen vrijwillig geschreven dossier. Voor een gefotografeerd ontgrendeld scherm geldt dezelfde grens als bij een lid dat informatie deelt.

## Bevindingen voor de afronding door de dirigent

1. **Blokkerend voor eis (c):** service-worker-updateverkeer blijft mogelijk na installatie; het ophalen gebeurt vóór toestemming voor activering. De claim “geen enkel netwerkverzoek na de eerste keer” mag niet als gehaald worden aangemerkt.
2. **Niet gehaald als absolute eis (d):** de eigen identiteit, kringtoegang en lokale lidstatus blijven samen bewaard en komen in reservekopieën. Geen uitnodigingsrelaties gevonden, maar “geen dossier over andere leden” en “geen enkel materiaal over eigen lidmaatschap” zijn verschillende eisen.
3. **Begrenzing bij (b):** gebruikersinhoud is versleuteld in de getoetste appopslag; “niets onversleuteld op de telefoon” en “alles definitief gewist” zijn ruimer dan wat is geverifieerd. Cache en zelf bewaarde bestanden blijven achter.
4. **Reeds bekend uit taak 6, niet opnieuw nagebootst:** een wachtende worker kan na sluiten van alle vensters actief worden zonder de updateknop; de code biedt geen blijvende goedkeuringspoort over volledig afsluiten heen.

Deze punten moeten bij de afronding zichtbaar blijven in HANDOFF.md. Conform de expliciete opdracht zijn HANDOFF.md, OVERDRACHT.md en de statustabel hier niet gewijzigd. De afzonderlijke agy-toets en beslissing van de eigenaar worden niet vervangen door dit verslag.

## Lokaal herhalen

1. Start vanuit de repo `python3 -m http.server 8027 --bind 127.0.0.1`. Open `http://localhost:8027` in een schoon Chrome-profiel en wacht tot de service worker actief is. Controleer cache `tafel-offline-5` met 13 URL's.
2. Stel een testwachtzin in, maak een eigen kring met herkenbare testtekst, maak de identiteit en genereer een reservebestand. Open de kring en plaats een lokaal testbericht. Inspecteer localStorage en het reservepakket: alleen versleutelde inhoud en de genoemde pakketvelden.
3. Genereer een QR en decodeer die lokaal: geen leesbare kringnaam, identiteit of SimpleX-link. Controleer het netwerk tijdens deze handelingen.
4. Herlaad; probeer een verkeerde en daarna de juiste wachtzin. Zet het netwerk offline en herlaad opnieuw: de kring opent na ontgrendelen.
5. Ga online. Voer in de browserconsole `(await navigator.serviceWorker.getRegistration()).update()` uit en controleer ook de HTTP-serverlog op `/sw.js`; uitsluitend het paginanetwerkpaneel is onvoldoende.
6. Bekijk na ontgrendeling de eigen kringen in Ik. De opslagcode en, met uitsluitend de eigen testwachtzin, de ontcijferde eigen testtoestand tonen identiteit plus lokale lidstatus. Deel geen sleutels of reservebestanden.
7. Kies Alles wissen en bevestig. Controleer dat localStorage leeg is en de offline-cache blijft bestaan. Wis het tijdelijke browserprofiel en eventuele zelf bewaarde testbestanden afzonderlijk.

## Niet getest

Geen fysieke iOS-/Android-installatie, Safari, echte camerascans tussen telefoons, echte SimpleX-app of productiehosting. De tweebrowseroverdracht, verkeerde QR-wachtwoorden, verval en volledig bestandsherstel zijn beschreven in eerdere taakverslagen, maar hier niet opnieuw integraal uitgevoerd. Geen forensisch schijfonderzoek, garantie over OS-gedrag of formeel bewijs van onvindbaarheid/ontkenbaarheid.
