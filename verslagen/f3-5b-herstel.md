# F3-5b: herstel invited-bugs

Gewijzigd: `index.html`, `testen/f3-5b-herstel.cjs` en dit verslag.

Deelname ruimt bij fouten, verloop en afbreken de volledige tijdelijke sessie op, met behoud van de taal. Ook na het voorbereiden van de identiteit wordt gecontroleerd of de uitnodiging nog actief is. Sleutelgeneratie schrijft naar de oorspronkelijke toestand zodat een late afronding geen vervangende toestand vervuilt.

De opslag controleert de actieve deelname zowel vóór als na het versleutelen, direct vóór de synchrone localStorage-mutatie. Na een geslaagde schrijfoperatie wordt de deelname afgerond zonder een tweede epoch-controle die de gebruiker tussen opslag en scherm kon laten vastlopen. Gewone opslagaanroepen behouden hun standaardgedrag.

De timer wordt opnieuw gepland bij een vroege trigger. `joinedFromInvite` wordt per deelname ingesteld en via `clearQR()` ook bij wissen en auto-lock teruggezet. De ongebruikte sleutels `installHelp`, `installStep3` en `tryHere` zijn uit beide talen verwijderd.

UX: geen onverwachte sprong naar verlopen na accountaanmaak, geen onbedoelde opslag door taalwisselen, en alleen bij deelname via een uitnodigingslink direct de terug-QR.

De opdracht noemt bij ongeldige invoer zowel behoud van het invited-scherm als altijd wissen van de uitnodiging. Omdat dat scherm de uitnodiging nodig heeft, wordt na het wissen het gewone invoerscherm getoond; de gekozen taal blijft behouden.

## Lokaal controleren

- `node testen/f3-5b-herstel.cjs`: geslaagd. Deterministische tests met nagebootste browser/opslag voor timerherplanning, taalbehoud, verloop/tabwissel tijdens lezen en versleutelen, opslagfout, geslaagde deelname en daaropvolgende gewone scan.
- `node testen/f3-5-qr-compact.cjs`: geslaagd.
- `node --check` op het inline script en `sw.js`: geslaagd.
- `git diff --check`: geslaagd.

Voor handmatige controle: `python3 -m http.server 8000`, open een verse browseropslag met een uitnodigingslink, wissel taal en dien een naam met alleen spaties in. De taal blijft behouden, de uitnodiging wordt opgeruimd en de gewone invoer verschijnt. Controleer daarnaast verloop en afbreken tijdens indienen: een taalwissel mag daarna geen opslag aanmaken. Browser-/schermcontroles zijn niet uitgevoerd: Puppeteer is niet lokaal geïnstalleerd.

Bestaande wijzigingen in `BESLUITEN.md` en de aangeleverde opdracht-/reviewbestanden zijn buiten de commit gehouden. Geen push uitgevoerd.
