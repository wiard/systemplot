# Opdracht: SimpleX in plaats van Signal

**Taak 7 van plan fase-2.md. Bouwer: agy.**

## Doel

Het veld voor de gesprekslink accepteert alleen SimpleX-uitnodigingen. Signal- en WhatsApp-links worden geweigerd. Teksten aangepast in NL en EN.

## Bronnen

- `index.html`: de huidige app
- `verslagen/f2-1-nulmeting.md`: SimpleX-linkformaat is `https://smpX.simplex.im/g#...` of `https://simplex.chat/invitation#/...`

## Wat mag

- De validatie van `signalGeldig()` vervangen door `simplexGeldig()`
- Het invoerveld, labels en placeholders aanpassen voor SimpleX
- De teksten in `L.nl` en `L.en` aanpassen:
  - `signalLabel` → `simplexLabel`
  - `signalPh` → `simplexPh`
  - `signalFout` → `simplexFout`
- De kring-gegevens `signal` hernoemen naar `simplex`

## Wat niet mag

- De werking van de app veranderen
- Signal of WhatsApp als optie behouden
- Beloften doen over versleuteling of privacy die de code niet waarmaakt
- Een CDN of externe bron gebruiken

## Linkformaten die geldig zijn

- `https://smp1.simplex.im/g#...` tot en met `https://smp99.simplex.im/g#...`
- `https://simplex.chat/invitation#/...`
- Leeg (optioneel veld)

## Klaar als

1. Signal-links worden geweigerd met een duidelijke foutmelding
2. Geldige SimpleX-links worden geaccepteerd
3. De knop toont de SimpleX-link (als er een is ingevuld)
4. Teksten kloppen in NL en EN
5. Geen consolefouten

## Oplevering

Commit op je branch. Schrijf `verslagen/f2-7-simplex.md` met:
- Welke teksten je hebt aangepast
- Hoe de validatie werkt
