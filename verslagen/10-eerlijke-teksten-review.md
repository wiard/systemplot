# Beoordeling taak 10: Eerlijke teksten

- Branch: `codex/eerlijke-teksten`, commit `172e4ec`
- Opdracht: `opdrachten/10-eerlijke-teksten.md` (gelezen uit de main-worktree `/Users/wiardvasen/tafel/opdrachten/10-eerlijke-teksten.md`, omdat dit bestand niet in deze worktree aanwezig is)
- Vergelijking: `git diff main..HEAD`

## Eindoordeel

**Goedgekeurd.** De diff voldoet aan alle vier gevraagde controlepunten en aan de randvoorwaarden uit de opdracht.

## Controle per punt

### 1. Beide talen aangepast

**Voldoet.** Zowel `L.nl` als `L.en` in `index.html` zijn bijgewerkt voor beide tekstpunten:

- `index.html:68` (`L.nl.punten[1]`): `'Twee leden staan voor je in'` → `'Twee leden staan voor je in (nagespeeld)'`
- `index.html:145` (`L.en.punten[1]`): `'Two members vouch for you'` → `'Two members vouch for you (simulated)'`
- `index.html:106` (`L.nl.geldTekst`): `'De app verstuurt nooit zelf geld.'` toegevoegd
- `index.html:183` (`L.en.geldTekst`): `'The app never sends money itself.'` toegevoegd

De naam `Tafel` is in het Engels onvertaald gebleven (`Tafel only records that it happened.`).

### 2. Instaan duidelijk als nagespeeld

**Voldoet.** Op het startscherm (punt 2 van `punten`) staat nu in het Nederlands `Twee leden staan voor je in (nagespeeld)` — exact het voorbeeld uit de opdracht — en in het Engels `Two members vouch for you (simulated)`. Samen met de bestaande proefmelding (`proefTekst`) en voettekst (`startVoet2`) op hetzelfde scherm is helder dat dit in de proef wordt nagespeeld.

### 3. App verstuurt nooit zelf geld vermeld

**Voldoet.** Aan `geldTekst` op het betaalscherm is in beide talen een korte, expliciete zin toegevoegd:

- NL: `Je betaalt rechtstreeks vanuit je eigen wallet aan de ander. Tafel noteert alleen dat het gebeurd is. De app verstuurt nooit zelf geld.`
- EN: `You pay directly from your own wallet to the other person. Tafel only records that it happened. The app never sends money itself.`

### 4. Geen functionele wijzigingen

**Voldoet.** `git diff main..HEAD` raakt precies twee bestanden:

- `index.html`: 4 regels gewijzigd (`4 insertions(+), 4 deletions(-)`), uitsluitend stringwaarden in tekstentabel `L`. Geen wijzigingen aan HTML-structuur, CSS, JavaScript-logica, sleutelnamen of placeholders.
- `verslagen/10-eerlijke-teksten.md`: het gevraagde opleververslag.

Er zijn geen wijzigingen of toevoegingen buiten de opdracht gedaan.

## Technische controle

- `git diff --check main..HEAD`: geen fouten.
- JavaScript-syntaxiscontrole op het `<script>`-blok van `index.html` via Node: geslaagd.
- Headless Google Chrome (`--dump-dom` op `index.html`): laadt zonder fouten en rendert het aangepaste punt `Twee leden staan voor je in (nagespeeld)` in de startlijst.
- Oplevering staat op de gevraagde branch `codex/eerlijke-teksten` inclusief `verslagen/10-eerlijke-teksten.md`.
