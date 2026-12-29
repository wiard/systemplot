# Startopdracht voor de dirigent: fase 3, "De eerste draad"

Jij bent de dirigent. Werk volgens `CLAUDE.md`: Codex bouwt in een eigen worktree, agy beoordeelt, jij test, beslist en voegt samen. Niemand pusht.

Dit bouwt voort op fase 2 (stand `7feead9`). De versleutelde opslag, de wallet, de kringsleutels, de QR-overdracht en het offline werken bestaan en zijn getoetst. **Bouw die niet opnieuw.** Deze fase maakt de app veel eenvoudiger en geeft hem een feestelijk uiterlijk.

`CODEX-PROMPT.md` beschrijft het gewenste resultaat, vooral de schermen (3), teksten (4), installatie (5) en vormgeving (6). Het is geschreven zonder kennis van fase 2. Bij verschil gaat dit bestand voor, daarna `BESLUITEN.md`, daarna `CODEX-PROMPT.md`.

## Wat afwijkt van CODEX-PROMPT.md

| In CODEX-PROMPT.md | Hier geldt |
|---|---|
| Nieuwe kluis in IndexedDB | De bestaande versleutelde opslag blijft |
| Nieuw groepskenmerk, nieuwe structuur | De bestaande kringsleutel en het bestaande kenmerk blijven |
| Uitnodiging bevat de bekende leden | Nooit een ledenlijst meesturen |
| Status "ontmoet" of "nog niet ontmoet" bij leden | Vervalt. Dat legt aanwezigheid vast en botst met besluit 9 |
| Terugcode wordt één keer geaccepteerd | Alleen in het geheugen bijhouden zolang het uitnodigingsscherm open is. Niets daarvan bewaren |
| Leden samenvoegen tussen telefoons | Vervalt. Een telefoon toont alleen de codenamen die hij zelf heeft gescand, zonder wie wie binnenbracht en zonder tijdstip |
| Link op afstand | Niet bouwen voordat vraag 2 hieronder is beantwoord |

Een gewijzigde afspraak reist wel mee: wie de code van een eigen kring opnieuw scant, krijgt de laatst gewijzigde afspraak.

## Nieuwe wensen van de eigenaar

Uitgesproken op 27 tot en met 29 december, na `BESLUITEN.md`:

- De naam is Systemplot. "Tafel" verdwijnt uit alles wat de gebruiker ziet.
- Eerst alleen de groep en de wallet. SimpleX is voor deze versie niet nodig. Betalen en berichten ook niet.
- Eén knop, een QR-code tonen, de ander scant en zit erin.
- Alles ontstaat op de telefoon. Geen server, geen kosten.
- Heel eenvoudig, in het Nederlands en Engels, met een feestelijk uiterlijk dat jongvolwassenen in Zuid-Korea aanspreekt.

## Eerst voorleggen

Leg je plan en deze vragen samen voor. Vul de antwoorden niet zelf in en laat Codex nog niet beginnen.

1. **Besluiten.** Klopt het dat voor deze versie vervallen: besluit 2 (twee instemmers vanaf drie leden), besluit 8 (betalen in de app) en het SimpleX-deel van besluit 11? En dat besluit 6 (de naam) nu Systemplot is?
2. **Link.** Komt er naast de scan ook een link voor op afstand? De eigenaar vroeg daar op 28 december om. Zo'n link gaat altijd via een andere app, zoals WhatsApp of mail, en die ziet dan wie met wie contact heeft. Dat botst met besluit 11.
3. **Wachtwoord bij de QR.** Nu staat er een wachtwoord naast de QR-code op hetzelfde scherm. De toets van fase 2 noemt al dat een foto daarvan alles weggeeft. Weglaten maakt "scan en je zit erin" mogelijk en kost weinig bescherming. Akkoord?

Leg de antwoorden daarna vast in `BESLUITEN.md`.

## Taken

Schrijf `plan/fase-3.md` en per taak een opdrachtbestand. Een taak begint pas als de vorige is samengevoegd.

| # | Taak | Bouwer | Beoordelaar | Klaar als |
|---|---|---|---|---|
| 1 | **Eenvoud.** Alleen de schermen uit hoofdstuk 3, met de teksten uit hoofdstuk 4. Voorbeeldgroepen, instaan, SimpleX-veld, betalen, berichten en nagespeelde stappen eruit. Sober opgemaakt. | Codex | agy | Een nieuwe gebruiker maakt in hooguit vier schermen na Welkom een groep; beide talen compleet; geen dode knoppen |
| 2 | **Eén scan.** Uitnodigen, scannen, terugcode tonen en terugscannen. De QR blijft kort geldig. Automatisch op slot na vijf minuten op de achtergrond. | Codex | agy | Twee browserprofielen tonen dezelfde groep en elkaars codenaam, ook offline; verlopen, beschadigde en vreemde codes veranderen niets |
| 3 | **Op de telefoon.** iPhone-route naar het beginscherm uit hoofdstuk 5, bestaande service worker bijgewerkt, `testen/TWEE-TELEFOONS.md` met hooguit tien stappen. | Codex | agy | Offline-tests slagen; een update wacht op toestemming |
| 4 | **Feest.** Stickerboek, mascotte, confetti en fotostrip uit hoofdstuk 6. | Codex | agy | Alles uit taak 1 tot en met 3 slaagt nog; van elk scherm is een afbeelding bekeken op 390 × 844 en 360 × 640 |

De vormgeving komt als laatste, zodat de eigenaar na taak 3 al kan testen of het idee werkt.

## Waar de beoordelaar op let

- Is er iets bewaard over wie wie uitnodigde, wie aanwezig was of wanneer?
- Staat er iets van de gebruiker leesbaar buiten de versleutelde opslag?
- Doet de app zelf een verzoek, of komt de inhoud van een code in een verzoek terecht?
- Kan een naam uit een QR-code als HTML worden uitgevoerd?
- Belooft een tekst meer dan de code doet? Geen "100% anoniem".
- Is de QR-code na de versiering nog goed te scannen, ook door een andere telefoon?

Een bevinding over beveiliging of gegevensverlies houdt samenvoegen tegen.

## Rustpunten

Wacht op de eigenaar:

1. na je plan en de drie vragen;
2. na taak 3, voor de proef met twee telefoons. Die vraagt een https-adres. Leg voor of systemplot.com vervangen mag worden of dat er een aparte plek moet komen;
3. na taak 4.

## Begin

1. Controleer dat de werkmap schoon is, afgezien van `CODEX-PROMPT.md` en dit bestand. Staat er ander werk, meld dat en wacht.
2. Leg deze twee bestanden vast in een lokale commit, zodat ze in elke worktree staan.
3. Lees `CLAUDE.md`, `BESLUITEN.md`, `HANDOFF.md`, `plan/fase-2.md`, beide toetsverslagen `verslagen/f2-8-*` en de code.
4. Leg je plan en de drie vragen voor. Bouw nog niets.
