# Tafel

Tafel (werknaam) is een ontwerp voor een app die gelijkgestemden bij elkaar brengt: eerst aan een echte tafel op een openbare plek, daarna in een kring die langzaam groeit. Meedoen is vrijwillig en gebeurt onder een schuilnaam. Twee leden staan voor een nieuwkomer in na een kennismaking; in een nieuwe groep met minder dan drie leden beslist de oprichter alleen.

## Dit is een proef

Deze repository bevat een klikbare proefversie voor één toestel.

- Alle groepen, leden, afspraken, berichten en bedragen zijn verzonnen.
- Er zijn geen echte mensen gekoppeld en er is geen server.
- Er gaat geen geld om en er is geen wallet aangesloten.
- Berichten blijven alleen lokaal in je eigen browser en zijn nog niet versleuteld.
- Oranje stippelkaders in de app geven aan waar het gedrag van anderen wordt nagespeeld.
- Gegevens worden alleen opgeslagen in `localStorage` van je browser en zijn op elk moment te wissen via het tabblad Ik.

## Lokaal openen

Er is geen bouwstap en er zijn geen externe afhankelijkheden. Alle code staat in `index.html` en de lettertypen staan lokaal in `fonts/`.

1. Clone de repository:

```sh
git clone https://github.com/wiard/systemplot.git
cd systemplot
```

2. Open `index.html` in je browser.
3. Blokkeert je browser het aanmaken van een sleutel via `file://`, start dan een lokale webserver in de hoofdmap en open `http://localhost:8000`:

```sh
python3 -m http.server
```

## Wat er nog komt

- **Fase 2: uitwisseling tussen telefoons.** Twee telefoons wisselen een eenmalige, ondertekende uitnodiging uit via een kleine server. Die server geeft alleen versleutelde pakketjes door en bewaart ze kort. De server weet niet wie voor wie instond. Die relaties staan alleen versleuteld op de telefoons van de betrokkenen, zodat er geen relatiekaart op de server kan ontstaan.
- **Fase 3: versleutelde berichten.** Versleutelde groepsberichten met een bestaande, onderzochte bibliotheek (geen eigen cryptografie), samen met melden, blokkeren en een lid uitzetten.
- **Fase 4: betalen.** Rechtstreekse betalingen van wallet naar wallet, pas na verdere keuzes en een juridische toets.

## Testen

- `testen/TESTERS.md`: uitnodiging en vijf vragen voor testers.
- `testen/OBSERVATIE.md`: formulier om per tester te noteren wat er tijdens het testen gebeurt.

## Offline en installeren

Open Tafel via HTTPS of lokaal via `python3 -m http.server 8000` en `http://localhost:8000`. Na de eerste volledige installatie bewaart de service worker de app, lettertypen, QR-bibliotheken en iconen lokaal. Daarna kun je zonder verbinding herladen. Via `file://` werkt deze installatie niet. Gebruik op een telefoon de browseroptie om Tafel op het beginscherm te zetten.

Tijdens gebruik verschijnt bij een beschikbare update een melding met een knop om te verversen. De app ververst alleen na die klik. Als alle Tafel-vensters gesloten zijn, kan de browser de wachtende update bij de volgende start zelf activeren.

Bij een release: verhoog `VERSION` in `sw.js` en werk `ASSETS` bij als er bestanden bijkomen. Controleer offline herladen en een update met twee versies. Zie `verslagen/f2-6-offline.md` voor de controleprocedure.
