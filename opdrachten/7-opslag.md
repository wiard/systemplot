# Opdracht 7: Opslag

## Doel

Maak alle `localStorage`-toegang in `index.html` via één kleine opslagmodule. Voeg een "Alles wissen"-knop toe met één bevestiging.

## Bronnen

- `index.html`: het volledige prototype
- `BESLUITEN.md`: besluit 1 en 2 zijn al bijgewerkt

## Wat te doen

1. Maak een opslagmodule met drie functies:
   - `store.get()`: leest de toestand uit localStorage
   - `store.set(st)`: schrijft de toestand naar localStorage
   - `store.clear()`: wist de toestand uit localStorage

2. Vervang alle directe `localStorage.getItem`, `localStorage.setItem` en `localStorage.removeItem` aanroepen door de opslagmodule.

3. De bestaande sleutel `tafel-proef-1` blijft behouden.

4. Voeg in het tabblad "ik" (de `T.ik` functie) een aparte knop "Alles wissen" toe die:
   - Direct zichtbaar is (niet pas na bevestiging van "wis alles")
   - Bij klikken één bevestiging vraagt ("Alles wissen?")
   - Bij bevestiging alles wist via de opslagmodule

## Wat niet mag

- Geen externe bibliotheken
- Geen wijzigingen aan de werking van bestaande functies
- Geen nieuwe localStorage-sleutels

## Klaar als

- Alle localStorage-aanroepen lopen via de module
- De "Alles wissen"-knop werkt met één bevestiging
- De hoofdroute, een afwijzing, een eigen groep, wissen en terugzetten werken nog steeds
- Geen consolefouten

## Oplevering

- Commit de wijzigingen op je branch
- Schrijf `verslagen/7-opslag.md` met wat je hebt gedaan
