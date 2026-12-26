# Taak 10: eerlijke teksten

Uitgevoerd op branch `codex/eerlijke-teksten`.

## Bestanden en implementatie

- `index.html`: in `L.nl.punten` staat nu “Twee leden staan voor je in (nagespeeld)”; in `L.en.punten` staat “Two members vouch for you (simulated)”.
- `index.html`: aan `geldTekst` toegevoegd: “De app verstuurt nooit zelf geld.” en “The app never sends money itself.”
- `verslagen/10-eerlijke-teksten.md`: dit verslag.

Hiermee ziet de gebruiker dat instaan in de proef wordt nagespeeld en dat de app zelf geen geld verstuurt. Alleen de vier gevraagde teksten zijn aangepast; geen functionele wijzigingen.

De opdracht ontbrak in deze worktree en is gelezen uit `/Users/wiardvasen/tafel/opdrachten/10-eerlijke-teksten.md` in de main-worktree.

## Controle

- Startscherm en betaalscherm gecontroleerd in headless Google Chrome via Puppeteer, in beide talen op 360 × 844, 390 × 844 en 1280 × 900 pixels.
- Alle vier gewijzigde teksten verschijnen op het juiste scherm.
- Geen horizontale overflow, consolefouten of pagina-exceptions op de gecontroleerde schermen.
- `git diff --check` zonder fouten.

## Lokaal verifiëren

Open `index.html` in de browser. Controleer punt 2 op het startscherm in NL en EN via de taalknop. Doorloop daarna de proef tot in een kring en open betalen: de toelichting vermeldt in beide talen dat de app nooit zelf geld verstuurt.
