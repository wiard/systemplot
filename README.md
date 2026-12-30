# Systemplot

Systemplot 0.1 begint met een groep op je eigen telefoon. Deze versie bevat Welkom, Jij, Thuis, Maak groep, Groep en Instellingen, in Nederlands en Engels. Eén scan van de uitnodigings-QR geeft toegang; terugscannen is optioneel om je naam te tonen. Uitnodigingen gelden vijf minuten en verversen automatisch. Toegang werkt alleen met de camera. Na vijf minuten op de achtergrond gaat de app op slot.

Je kiest een codenaam, emoji en toegangscode van minstens twaalf tekens. De app bewaart je identiteit en groepen versleuteld in lokale browseropslag. Bij herladen open je die met dezelfde code. In Instellingen staan uitleg, reservekopieën en de mogelijkheid alles te wissen. Er is geen server of account.

## Lokaal openen

Er is geen bouwstap en er zijn geen externe afhankelijkheden. Start vanuit deze map:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. WebCrypto vereist localhost of HTTPS. Lettertypen en bibliotheken staan lokaal.

## Controleren

1. Kies Nederlands of Engels op Welkom en kies Begin / Start.
2. Vul een codenaam, emoji en code van minstens twaalf tekens in.
3. Maak twee groepen; controleer dat beide op Thuis verschijnen.
4. Herlaad. Controleer dat een verkeerde code niets opent en de juiste code beide groepen terugbrengt.
5. Maak in Instellingen een reservekopie met een aparte code van minstens twaalf tekens en bewaar het bestand.
6. Wis alles met bevestiging. Doorloop Jij opnieuw met een nieuwe toegangscode en zet via Instellingen de reservekopie terug met de reservecode. De nieuwe toegangscode opent voortaan de lokale opslag.
7. Herhaal in de andere taal en op 390 × 844 en 1280 × 900.

Oude proefgegevens worden niet gemigreerd. Na ontgrendelen van oude opslag biedt de app aan die met bevestiging te wissen. Bewaar zo nodig vooraf een kopie in de oude versie; oude reservekopieën worden in deze versie niet geïmporteerd.

## Offline en updates

De service worker bewaart de app en lokale bestanden. Na de eerste installatie kun je offline herladen. Een beschikbare update wacht op de knop Vernieuw. Bij een release: verhoog `VERSION` in `sw.js` en werk `ASSETS` bij als bestanden bijkomen.
