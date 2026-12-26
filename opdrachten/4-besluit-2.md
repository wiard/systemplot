# Opdracht 4: Besluit 2 verwerken

## Doel

Implementeer besluit 2 uit BESLUITEN.md: in een groep met minder dan drie leden beslist de oprichter alleen; vanaf drie leden zijn twee instemmers nodig.

Dit lost ook gebrek 5 op: de proefteksten mogen niet zeggen dat "een tweede lid" meebesliste als er nog geen tweede lid is.

## Bronnen

- `index.html`
- `BESLUITEN.md` (besluit 2)
- `verslagen/1-nulmeting.md` (gebrek 5)

## Wat te doen

1. Bepaal het aantal leden in een kring. Voor een eigen groep: 1 (oprichter) + het aantal gasten met status 'lid'.
2. Pas de proeftekst in het uitnodigen-scherm aan:
   - Nu: "Jij en een tweede lid zeiden allebei ja."
   - Bij minder dan 3 leden: "Jij besliste alleen, want de kring heeft nog geen drie leden."
   - Bij 3+ leden: "Jij en een ander lid zeiden allebei ja." (of behoud huidige tekst)
3. Controleer of er andere plekken zijn waar "twee instemmers" of "een tweede lid" wordt genoemd en pas die ook aan.

## Wat niet mag

- Geen andere wijzigingen aan de code of vormgeving.
- Bestaande routes moeten blijven werken.

## Klaar als

- Bij een eigen groep met alleen de oprichter: de proeftekst zegt dat de oprichter alleen besliste.
- Bij een groep met 3+ leden: de proeftekst zegt dat twee leden meebeslisten.
- De teksten kloppen in elke stap van het doorlopen van een eigen groep tot het derde lid.
- Geen beloften die de code niet waarmaakt.

## Oplevering

Commit op je branch met bericht "Besluit 2 verwerkt, oprichter beslist alleen (taak 4)".
