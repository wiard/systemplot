# Taak 9: Tweetalig

Uitgevoerd op branch `agy/tweetalig`.

## Bestanden en implementatie

- `index.html`: alle schermteksten ondergebracht in één tekstentabel `L` met sleutels `nl` en `en` (181 sleutels per taal). Een hulpfunctie `t(k, v)` haalt teksten op en vult tijdelijke variabelen in. Alle gebruikersinvoer blijft geëscaped via `esc()`.
- `index.html`: automatische taalkeuze bij eerste keer laden via `initTaal()` op basis van `navigator.language` (begint met `nl` geeft Nederlands, anders Engels). De keuze staat in `st.taal` en wordt via `store` bewaard in `localStorage` (`tafel-proef-1`). Bij elke render wordt ook `<html lang="...">` bijgewerkt.
- `index.html`: een `NL / EN`-knop toegevoegd bovenaan het startscherm en als taalkaart in het tabblad `Ik` (`Me`). Klikken wisselt direct tussen Nederlands en Engels en bewaart de keuze.
- `index.html`: dynamische proefgegevens (voorbeeldgroepen, voorbeeldleden, voorbeeldgasten, standaard chatberichten, datumnotatie met `nl-NL`/`en-GB` en bedragnotatie `5,00`/`5.00`) schakelen direct mee bij het wisselen van taal, met behoud van compatibiliteit voor eerder opgeslagen toestanden en reservekopieën.
- `index.html`: de naam **Tafel** is overal onvertaald gebleven. Geen externe bibliotheken of netwerkaanroepen toegevoegd.
- `verslagen/9-tweetalig.md`: dit verslag.

## Uitgevoerde controle

1. Statische controle met Node:
   - `L.nl` en `L.en` bevatten exact dezelfde 181 sleutels, gelijke geneste sleutels, gelijke arraylengtes en gelijke placeholders.
   - Geen ontbrekende of ongebruikte sleutels in `index.html`.
   - Enige URL's in het script blijven `https://signal.group/` voor validatie; geen externe verzoeken.
2. Browsertest in headless Chrome (via Playwright) tegen een lokale HTTP-server:
   - Automatische taalkeuze getest voor `nl-NL`, `nl-BE` (Nederlands) en `en-US`, `fr-FR` (Engels), inclusief controle op `document.documentElement.lang` en `localStorage`.
   - `NL / EN`-knop getest op het startscherm en in het tabblad `Ik`/`Me`, inclusief behoud van de keuze na herladen.
   - Volledige gebruikersroute doorlopen in zowel Nederlands als Engels op 360 × 800 px (en gecontroleerd op 390 × 844 px en 1280 × 900 px): startscherm (met en zonder proefmelding), code, herstel, groepen (inclusief eigen groep en Signal-validatie), schuilnaam, reservekopie, afspraak, wachten, afwijzing (`nee`), alle vier tabbladen (`kring`, `tafels`, `berichten`, `ik` met bevestigingskaarten), uitnodigen (open en vol), betalen (open en betaald), geldige en gewijzigde uitnodigingslink.
   - Layoutcontrole op 360 px: geen horizontale overflow op document- of elementniveau, geen afgekapt tekstveld, alle knoppen minstens 44 px hoog. Schermafbeeldingen van de schermen op 360 px visueel gecontroleerd.
   - Geen consolefouten, geen pagina-exceptions en geen externe netwerkverzoeken.
3. `git diff --check` zonder fouten.

## Grenzen

- Eigen groepsnamen, schuilnamen, eigen chatberichten en persoonlijke uitnodigingsberichtjes zijn door de gebruiker ingevoerd en worden niet vertaald.
- Bij het volledig wissen van het toestel (`Alles wissen`) wordt ook `localStorage` geleegd en valt de taal terug op `navigator.language`.
- Een onafhankelijke review staat nog open.
