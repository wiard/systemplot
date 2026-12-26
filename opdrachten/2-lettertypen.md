# Opdracht 2: Lettertypen lokaal

## Doel

Haal de lettertypen Inter en Space Grotesk van Google Fonts en zet ze lokaal in de repo. Geen verbinding meer met Google.

## Bronnen

- `index.html` regel 6: de huidige Google Fonts link
- Google Fonts: Inter (400, 500, 600) en Space Grotesk (600, 700)

## Wat te doen

1. Download Inter (woff2, latin subset, gewichten 400, 500, 600) en Space Grotesk (woff2, latin subset, gewichten 600, 700).
2. Zet de bestanden in `fonts/`.
3. Voeg de OFL-licentiebestanden toe (beide lettertypen gebruiken SIL Open Font License).
4. Vervang de Google Fonts link in `index.html` door lokale `@font-face` declaraties in de `<style>`.
5. Verwijder de hele `<link rel="stylesheet" href="https://fonts.googleapis.com/...">` regel.

## Wat niet mag

- Geen verbinding met fonts.googleapis.com of fonts.gstatic.com.
- Geen andere wijzigingen aan de code of vormgeving.
- Geen build tools of npm packages voor de fonts zelf.

## Klaar als

- Geen enkel verzoek naar fonts.googleapis.com of fonts.gstatic.com in het netwerkverkeer.
- Letters zien er hetzelfde uit (zelfde font-family, zelfde gewichten).
- De app laadt en werkt zonder fouten.

## Oplevering

Commit op je branch met bericht "Lettertypen lokaal (taak 2)".
