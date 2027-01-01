# Opdracht: Zes aan tafel

Spel-element voor de groepslimiet en het stickerboek.

## Doel

Een groep heeft hoogstens zes leden (besluit 22). Het groepsscherm toont een tafel met zes stoelen. Als alle stoelen gevuld zijn, krijgt de gebruiker een sticker en de optie om een nieuwe groep te beginnen.

## Bronnen

- `index.html`: de volledige app
- Besluit 22 in BESLUITEN.md: groepslimiet is zes
- Besluit 9 en 20: geen metadata over relaties tussen groepen

## Wat te bouwen

### 1. Groepslimiet naar 6

Wijzig `MAX_MEMBERS` van 12 naar 6.

### 2. Tafel met stoelen op het groepsscherm

Op `S.group` een tafel met zes stoelen:
- Een stoel toont de emoji en codenaam van een lid dat deze telefoon kent.
- Lege stoelen zijn zichtbaar als lege kaarten met een stippellijn.
- Onder de tafel de tekst: "Zes is genoeg. Iedereen heeft iedereen gezien." (NL) / "Six is enough. Everyone has seen everyone." (EN)
- De huidige `.members` grid blijft de basis; pas de weergave aan voor precies zes posities.

### 3. Uitnodigen stopt bij zes

De knop "Nodig uit" verdwijnt bij zes leden. In plaats daarvan:
- Tekst: "Deze tafel is vol. Begin een nieuwe." (NL) / "This table is full. Start a new one." (EN)
- Knop: "Begin een nieuwe tafel" (NL) / "Start a new table" (EN) die naar het Maak groep-scherm gaat.

### 4. Confetti en sticker bij vol

Als alle zes stoelen gevuld zijn:
- Toon confetti via de bestaande `celebrate()` functie.
- Zet een sticker "Zaadje" in het stickerboek.
- De sticker is een badge die lokaal wordt opgeslagen (in `st`).

### 5. Stickerboek

Voeg een simpel stickerboek toe aan het instellingenscherm of een eigen tabblad:
- Telt alleen wat deze telefoon zelf deed:
  - Hoeveel tafels je begon (`st.tablesStarted`)
  - Hoeveel tafels vol raakten (`st.tablesFull`)
- Toon de "Zaadje"-sticker als die is verdiend.
- Geen verwijzing naar welke groep van welke kwam.

### 6. Verwijderen maakt stoel vrij

De bestaande `A.removeMember` maakt een stoel weer vrij. Geen extra code nodig, maar test dat de "Nodig uit"-knop terugkomt.

## Wat niet mag

Uit besluit 9 en 20:
- Niets vastleggen over uit welke groep een zaadje of nieuwe groep kwam.
- Geen stamboom, geen teller over groepen heen.
- Geen aanwezigheid of tijdstip van wie erbij kwam.
- Het zaadje geeft geen recht en blokkeert niets: iedereen kan altijd een groep beginnen.

## Teksten

Nederlands:
- `tableLimit`: "Zes is genoeg. Iedereen heeft iedereen gezien."
- `tableFull`: "Deze tafel is vol. Begin een nieuwe."
- `newTable`: "Begin een nieuwe tafel"
- `seed`: "Zaadje"
- `stickers`: "Stickers"
- `tablesStarted`: "Tafels begonnen"
- `tablesFull`: "Tafels vol"
- `emptySeat`: (alleen visueel, geen tekst)

Engels:
- `tableLimit`: "Six is enough. Everyone has seen everyone."
- `tableFull`: "This table is full. Start a new one."
- `newTable`: "Start a new table"
- `seed`: "Seed"
- `stickers`: "Stickers"
- `tablesStarted`: "Tables started"
- `tablesFull`: "Tables full"

## Klaar als

1. Tafel toont stoelen gevuld met bekende leden, rest leeg (max 6).
2. Bij zes leden verdwijnt "Nodig uit" en verschijnt de tekst en knop voor nieuwe tafel.
3. Vol: confetti en sticker Zaadje.
4. "Begin een nieuwe tafel" opent Maak groep.
5. In opslag staat geen verwijzing van nieuwe naar oude groep.
6. Verwijderen van een lid maakt een stoel weer vrij.
7. Alle bestaande tests in `testen/*.cjs` blijven groen.
8. NL/EN, 390 en 1280 px breed, geen horizontaal scrollen.

## Oplevering

Commit op de branch, schrijf `verslagen/zes-aan-tafel.md` met wat je deed, de testuitslag en welke tests je handmatig hebt gecontroleerd.
