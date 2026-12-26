# Review opdracht 2: Lettertypen lokaal

- **Branch:** `codex/lettertypen`
- **Commit:** `aee2fc8` (`Lettertypen lokaal (taak 2)`) vergeleken met `main` (`d7b316d`)
- **Oordeel:** Afgekeurd op twee concrete punten (licentiebestand Space Grotesk en ontbrekende latin-subsetting). Functioneel en qua `index.html` is de wijziging wel in orde.

## 1. `fonts/`: woff2-bestanden en OFL-licenties

Aanwezige bestanden:
- `fonts/Inter-latin.woff2` (228.376 bytes)
- `fonts/SpaceGrotesk-latin.woff2` (41.436 bytes)
- `fonts/OFL-Inter.txt` (92 regels)
- `fonts/OFL-SpaceGrotesk.txt` (92 regels)

Wat goed is:
- Beide `.woff2`-bestanden zijn geldige WOFF2-bestanden (`wOF2`, TrueType-outlines).
- Beide zijn variable fonts met een `fvar`-tabel (`wght`-as): Inter 100–900 (v4.001) en Space Grotesk 300–700 (v2.000). De gewichten 400, 500, 600 voor Inter en 600, 700 voor Space Grotesk zijn dus echt aanwezig in de bestanden.
- `fonts/OFL-Inter.txt` bevat de volledige SIL Open Font License 1.1 met de juiste copyrightvermelding (`The Inter Project Authors`, `https://github.com/rsms/inter`).

Bevindingen:
1. **Foutieve copyrightvermelding in `fonts/OFL-SpaceGrotesk.txt` (moet hersteld):**
   Regel 1 vermeldt `Copyright 2020 The Space Grotesk Project Authors (https://github.com/nicholashubbard/SpaceGrotesk)`. De officiële repository en de copyrightvermelding in `fonts/SpaceGrotesk-latin.woff2` zelf (`name` ID 0) luiden echter `Copyright 2020 The Space Grotesk Project Authors (https://github.com/floriankarsten/space-grotesk)`. Onder voorwaarde 2 van OFL 1.1 moet de oorspronkelijke copyrightvermelding bij het lettertype behouden blijven. Het bestand lijkt niet direct uit de bron gedownload.
2. **Geen `latin` subset ondanks bestandsnaam en opdracht (moet hersteld):**
   De opdracht vraagt expliciet om de `latin subset` (en `plan/fase-1.md`: *"Alleen de Latijnse tekens"*). In werkelijkheid bevatten beide bestanden veel meer dan Latijn:
   - `fonts/Inter-latin.woff2` bevat 2.849 codepoints / 2.871 glyphs, waaronder Cyrillisch en Grieks, en is daardoor 228 KB groot (een echte Google Fonts `latin` subset van Inter is circa 45–50 KB).
   - `fonts/SpaceGrotesk-latin.woff2` bevat 735 codepoints / 818 glyphs, waaronder Grieks (41 KB; een Google Fonts `latin` subset is circa 15–20 KB).
   - Alle gebruikte Nederlandse tekens (`é, ë, è, ï, ö, ü, €, ‹, –, ·, …`) zijn wel aanwezig, maar de bestandsnamen en omvang kloppen niet met de opdracht.

## 2. `index.html`: `@font-face` en geen Google Fonts link

- De oorspronkelijke `<link rel="stylesheet" href="https://fonts.googleapis.com/...">` op regel 6 is volledig verwijderd.
- Er staan geen verwijzingen meer naar `fonts.googleapis.com`, `fonts.gstatic.com` of enige andere `http://`- of `https://`-URL in `index.html`.
- In `<style>` (regels 7–8) staan twee geldige lokale `@font-face`-declaraties voor `'Inter'` (`font-weight:400 600`) en `'Space Grotesk'` (`font-weight:600 700`) met `font-display:swap` en relatieve paden naar `fonts/Inter-latin.woff2` en `fonts/SpaceGrotesk-latin.woff2`.
- Doordat beide bestanden variable fonts zijn, werken de opgegeven gewichtsbereiken zoals bedoeld en komen de familie- en gewichtsnamen overeen met de oorspronkelijke Google Fonts link.

## 3. Geen andere wijzigingen

Gewijzigde bestanden in `main..HEAD`:
- `fonts/Inter-latin.woff2` (nieuw)
- `fonts/SpaceGrotesk-latin.woff2` (nieuw)
- `fonts/OFL-Inter.txt` (nieuw)
- `fonts/OFL-SpaceGrotesk.txt` (nieuw)
- `index.html` (1 regel verwijderd, 2 regels toegevoegd)
- `opdrachten/2-lettertypen.md` (nieuw)

Opmerkingen:
- Er zijn geen andere wijzigingen aan de HTML, CSS of JavaScript in `index.html`, en er zijn geen build tools of npm packages toegevoegd.
- `opdrachten/2-lettertypen.md` is meegecommit in `aee2fc8` omdat het nog niet op `main` stond. Dat is geen codewijziging, maar de dirigent moet controleren of de opdracht mee naar `main` hoort.
- Het commitbericht (`Lettertypen lokaal (taak 2)`) klopt exact met de opdracht.
- `verslagen/2-lettertypen.md` (genoemd in `CLAUDE.md`, niet in `opdrachten/2-lettertypen.md`) ontbreekt.

## Aanbevolen herstelacties

1. Vervang `fonts/OFL-SpaceGrotesk.txt` door het originele `OFL.txt`-bestand van `floriankarsten/space-grotesk` met de juiste copyrightregel.
2. Vervang `fonts/Inter-latin.woff2` (en bij voorkeur ook `fonts/SpaceGrotesk-latin.woff2`) door de echte `latin` subset in WOFF2-formaat (met de gevraagde gewichten 400–600 en 600–700).
