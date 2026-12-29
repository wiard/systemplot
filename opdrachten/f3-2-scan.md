# Opdracht taak 2: Eén scan

Bouwer: Codex. Beoordelaar: agy.

## Doel

Uitnodigen, scannen, terugcode tonen en terugscannen. De QR is een URL zodat iemand zonder app de code met de gewone camera kan openen.

## Hoe het werkt

1. A opent een groep en kiest "Nodig uit".
2. A's telefoon toont een QR-code met URL `https://systemplot.com/#...`.
3. B scant de QR met de gewone camera of met de Systemplot-app.
   - **Zonder app:** de browser opent systemplot.com en toont hoe je de app op het beginscherm zet. Daarna scant B opnieuw vanuit de app.
   - **Met app:** B komt binnen en ziet de groep.
4. B's telefoon toont een terugcode.
5. A scant de terugcode en ziet B als lid.

## QR-inhoud

De QR-code bevat een URL: `https://systemplot.com/#i=...`

Het deel achter `#` gaat niet naar de server. Inhoud:
- Versie
- Versleutelde kringgegevens (naam, emoji, afspraken)
- Verlooptijd (twee minuten)

Versleutel met de bestaande kringsleutel. Geen wachtwoord (besluit 15). Geen ledenlijst meesturen.

Bij openen:
1. Lees het fragment direct uit `location.hash`.
2. Wis het fragment uit de adresbalk met `history.replaceState`.
3. Als de app nog niet is geïnstalleerd (geen bestaande identiteit): toon eerst de iPhone-installatiewijzer uit taak 3 (of een placeholder daarvoor).
4. Als de app al draait: verwerk de uitnodiging.

## Terugcode

De terugcode is `https://systemplot.com/#r=...` met:
- Lid-ID (willekeurig 8 bytes)
- Codenaam
- Emoji
- Een eenmalig nummer van 16 bytes dat bij de uitnodiging hoort

Versleutel met een sleutel afgeleid van de kringsleutel via HKDF (of PBKDF2 als HKDF niet beschikbaar is in Web Crypto).

De uitnodiger accepteert de terugcode alleen als het nummer bij een openstaande uitnodiging hoort. Houd dit alleen in het geheugen bij zolang het uitnodigingsscherm open is; bewaar niets over de terugcode.

## Validatie

- Verlopen QR (> 2 minuten): "Deze code is verlopen." / "This code has expired."
- Beschadigde of ongeldige QR: "Deze code is ongeldig." / "This code is invalid."
- Terugcode van een andere groep: "Deze code hoort niet bij deze groep." / "This code doesn't belong to this group."
- Terugcode met onbekend nummer: "Deze code is niet herkend." / "This code was not recognized."

## Auto-lock

Vergrendel automatisch na vijf minuten op de achtergrond. Gebruik `visibilitychange` om te detecteren wanneer de app naar de achtergrond gaat. Als de pagina langer dan vijf minuten verborgen is geweest, wis `opslagKey` en toon het slotscherm bij terugkeer.

Wis ook een open QR-code en terugcode bij `visibilitychange` (niet alleen bij `pagehide`).

## Camera

Gebruik de bestaande jsQR-bibliotheek in `lib/`. Zorg dat de camera stopt zodra:
- Een geldige code is gescand
- Het scanscherm wordt gesloten
- De app naar de achtergrond gaat

Bied ook een knop "Kies een afbeelding" voor wie geen cameratoestemming geeft of een screenshot wil scannen.

## Schermen

Maak de knoppen "Scan" en "Nodig uit" zichtbaar (ze zijn nu verborgen).

**Nodig uit (uitnodigen)**
- QR-code zo groot mogelijk, zwart op wit met ruime witte rand
- Tekst: "Laat de ander dit scannen" / "Let them scan this"
- Waarschuwing: "Wie deze code ziet, kan erin. Deel er geen foto van." / "Anyone who sees this code can get in. Don't share a photo of it."
- Onder de QR: "Geldig tot {tijd}" / "Valid until {time}"

**Scan**
- Camera beeldvullend
- Daaronder: "Of kies een afbeelding" / "Or choose an image"

**Je bent binnen!**
- Korte feestmelding (placeholder, taak 4 maakt het mooi)
- Direct daarna de terugcode met tekst: "Laat dit aan {naam} zien" / "Show this to {name}"

**Groep**
- Toon de leden als kaarten met codenaam en emoji
- Maximaal 12 leden (als constante in de code)

## Teksten

Voeg toe aan `L.nl` en `L.en`:

| Plek | Nederlands | English |
|---|---|---|
| Uitnodigen | Laat de ander dit scannen | Let them scan this |
| Waarschuwing | Wie deze code ziet, kan erin. Deel er geen foto van. | Anyone who sees this code can get in. Don't share a photo of it. |
| Scan terug | Laat dit aan {naam} zien | Show this to {name} |
| Binnen | Je bent binnen! | You're in! |
| Compleet | De draad zit vast! | You're connected! |
| Verlopen | Deze code is verlopen. | This code has expired. |
| Ongeldig | Deze code is ongeldig. | This code is invalid. |
| Andere groep | Deze code hoort niet bij deze groep. | This code doesn't belong to this group. |
| Niet herkend | Deze code is niet herkend. | This code was not recognized. |
| Kies afbeelding | Of kies een afbeelding | Or choose an image |
| Geldig tot | Geldig tot {tijd} | Valid until {time} |

## Technisch

- Gebruik de bestaande QR-bibliotheek in `lib/qrcode.js` voor genereren en `lib/jsQR.js` voor scannen.
- Gebruik de bestaande crypto-functies (`kringPak`, `kringLees`, `from64`, `bytes64`).
- Geen nieuwe bibliotheken toevoegen.
- De kringsleutel blijft ongewijzigd; gebruik die voor versleuteling.
- Maximaal 12 leden als constante `MAX_MEMBERS = 12`.

## Niet bouwen

- iPhone-installatieroute (taak 3) — toon een placeholder als de app via een link wordt geopend zonder bestaande identiteit
- Vormgeving, confetti (taak 4)
- Link op afstand (besluit 14)

## Klaar als

1. Twee browserprofielen (A en B) tonen dezelfde groep en elkaars codenaam na de volledige uitnodigings- en terugcoderoute.
2. Dit werkt ook volledig offline nadat de app één keer is geladen.
3. Verlopen, beschadigde en vreemde codes veranderen niets en tonen een begrijpelijke melding.
4. De inhoud achter `#` komt in geen enkel netwerkverzoek voor.
5. Auto-lock werkt na vijf minuten op de achtergrond.
6. Geen consolefouten op 390 × 844 en 1280 × 900.

## Oplevering

Commit op je branch. Schrijf `verslagen/f3-2-scan.md` met wat je hebt gedaan en wat je hebt getest.
