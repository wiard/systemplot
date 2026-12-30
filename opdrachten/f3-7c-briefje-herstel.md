# Taak F3-7C: Briefje herstel

## Doel

Herstel drie problemen met het plakken van briefjes en het overnemen van sleutels.

## Wijzigingen

### 1. Bevestiging bij plakken

Bij het plakken van een briefje ontbreekt de bevestiging. Pas `A.pasteNote()` aan:

1. Na succesvol ontsleutelen: toon altijd eerst de groepsnaam, plek, datum, tijd en terugvalzin in een `confirm()`:
   - NL: `"{groep}\n\nPlek: {plek}\nDatum: {datum}\nTijd: {tijd}\n{terugval}\n\nOvernemen?"`
   - EN: `"{group}\n\nPlace: {place}\nDate: {date}\nTime: {time}\n{fallback}\n\nAccept?"`
2. Bij nee: niets veranderen, geen foutmelding.
3. Als de afspraak precies gelijk is aan de lokale afspraak (alle velden inclusief versie): toon toast:
   - NL: `"Deze afspraak heb je al."`
   - EN: `"You already have this plan."`
   - Geen `confirm()` nodig.
4. Verwijder de bestaande logica die alleen bij conflict vraagt. Vraag nu altijd bevestiging (behalve bij exacte gelijkheid).

Voeg `noteConfirm` en `noteAlready` toe aan `L`.

### 2. Versieregels bij sleutelovername

Bij het overnemen van een nieuwe sleutel (via `processCode` bij hogere of gelijke `seq`) gelden voor de afspraak dezelfde versieregels als bij gewoon scannen:

1. Als de lokale afspraakversie hoger is dan de binnenkomende: behoud de lokale afspraak.
2. Als de versies gelijk zijn en de inhoud verschilt: vraag met `confirm()` welke te kiezen.
3. Als de binnenkomende versie hoger is: neem de binnenkomende afspraak over.

Dit is dezelfde logica als bij `match[1]==='i'` in `processCode`. Zorg dat de sleutelovername deze regels toepast op de afspraak uit de nieuwe kring, niet blindelings de nieuwe afspraak overneemt.

### 3. Briefje uit omringende tekst halen

Bij het plakken kan het briefje omgeven zijn door andere tekst (bijvoorbeeld een begeleidend bericht). Pas `A.pasteNote()` aan:

1. Zoek in de geplakte tekst het langste aaneengesloten stuk dat alleen uit geldige base64url-tekens bestaat (`A-Za-z0-9_-`).
2. Dit stuk moet minstens 379 tekens zijn (256 bytes plaintext + 12 bytes IV + 16 bytes tag = 284 bytes = 379 base64url-tekens zonder padding).
3. Probeer dit stuk te ontsleutelen. Als het niet werkt, probeer andere lange stukken niet (alleen het langste).
4. Als er geen stuk van minstens 379 tekens is, toon `noteWrong`.

### 4. Tests

Voeg tests toe aan `testen/f3-7b-briefje.cjs`:

| Test | Verwacht |
|------|----------|
| Plakken toont altijd bevestiging met groepsnaam en afspraak | `confirm()` bevat alle velden |
| Plakken bij exacte gelijkheid toont toast "al" | Geen confirm, toast verschijnt |
| Plakken met nee verandert niets | Opslag ongewijzigd |
| Briefje met omringende tekst wordt gevonden | Langste base64url-stuk wordt gebruikt |
| Sleutelovername met nieuwere eigen afspraak behoudt eigen afspraak | Lokale versie blijft |
| Sleutelovername met oudere eigen afspraak neemt over | Binnenkomende versie overgenomen |
| Sleutelovername met gelijke versie en andere inhoud vraagt | `confirm()` verschijnt |

Draai alle tests in `testen/*.cjs`.

## Klaar als

1. Plakken toont altijd bevestiging met groepsnaam en afspraakgegevens
2. Exacte gelijkheid toont "Deze afspraak heb je al"
3. Bij nee verandert er niets
4. Briefje wordt uit omringende tekst gehaald (langste stuk ≥379 tekens)
5. Sleutelovername respecteert afspraakversieregels
6. Alle tests slagen
7. Geen consolefouten op 390×844 en 1280×900

## Wat niet mag

- Bestaande functionaliteit breken
- Netwerkverzoeken

## Oplevering

Commit op de branch `codex/f3-verwijderen`. Schrijf `verslagen/f3-7c-briefje-herstel.md`.
