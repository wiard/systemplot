# Opdracht taak 4: Feest

Bouwer: Codex. Beoordelaar: agy.

## Doel

Geef de app een feestelijk uiterlijk volgens CODEX-PROMPT.md hoofdstuk 6. De functionaliteit uit taak 1 tot en met 3b blijft werken.

## 1. Mascotte

Een kleine, ronde, vrolijke spin met feesthoed. Eigen ontwerp in SVG, met vier standen:
- **Zwaait** (startscherm)
- **Zoekt** (scanscherm)
- **Juicht** (succes)
- **Slaapt** (slot)

Schattig, niet eng. Geen bestaande figuren of logo's.

## 2. Kleuren

| Naam | Code | Gebruik |
|---|---|---|
| Roze | #FF4F9A | Achtergrond |
| Limoen | #CCFF33 | Achtergrond |
| Blauw | #3B4DFF | Achtergrond |
| Druif | #7A2BFF | Achtergrond |
| Wit | #FFFBF2 | Achtergrond |
| Inkt | #17112B | Tekst |

Tekst op roze en limoen is altijd inkt. Tekst op blauw en druif is altijd wit. Elk scherm krijgt één dominante achtergrondkleur.

## 3. Letters

- **Koppen:** Bagel Fat One
- **Rest:** Pretendard

Beide bevatten Hangul. Download de lettertypen en zet ze in de repo. Laad niets van Google Fonts of een CDN. Controleer de licenties (OFL).

## 4. Stickers

Groepen, leden en afspraken zijn stickers met een dikke witte rand, licht gedraaid, alsof je ze zelf hebt geplakt. Dit is de dakku-stijl.

## 5. Knoppen

Groot, dik en rond, met een harde inktrand en schaduw. Ze zakken zichtbaar in als je drukt. Minstens 56 px hoog.

## 6. QR-code

Zwart op wit, met een ruime witte rand. Versier eromheen, nooit erin.

## 7. Feest

Bij "Je bent binnen!" en "De draad zit vast!":
- Springt een draad van de ene naar de andere sticker
- Vliegt er confetti
- Juicht de spin

Maximaal twee seconden en over te slaan met een tik. Volg `prefers-reduced-motion`.

## 8. Fotostrip

Het voltooide moment verschijnt als een fotostrip van vier vakjes met emoji, codenamen en datum. Dit is getekend; er wordt geen foto gemaakt en er is geen deelknop.

## Wat NIET

- Geen externe fonts of CDN
- Geen bestaande figuren, logo's of merken
- Geen paarse verlopen, glazen kaartjes of grijze randjes
- Geen geluid

## Responsief

Ontwerp voor 390 × 844, controleer op 360 × 640. Op een breed scherm staat de app gecentreerd op telefoonbreedte.

## Toegankelijkheid

- Zichtbare focus
- Labels bij alle velden
- Contrast minstens 4,5:1

## Klaar als

1. De mascotte staat op elk scherm in de juiste stand
2. Elk scherm heeft een dominante kleur uit de set
3. Koppen gebruiken Bagel Fat One, rest Pretendard
4. Knoppen zijn groot, dik en zakken in bij drukken
5. QR-code is leesbaar met ruime witte rand
6. Feest speelt bij "binnen" en "draad vast", max 2 sec
7. Fotostrip toont na succesvolle connectie
8. Alles uit taak 1 tot en met 3b werkt nog
9. Van elk scherm is een afbeelding bekeken op 390 × 844 en 360 × 640
10. Geen consolefouten

## Oplevering

Commit op je branch. Schrijf `verslagen/f3-4-feest.md` met wat je hebt gedaan, de letterlicenties, en wat je hebt getest.
