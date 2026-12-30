# Taak F3-8: Geheime boodschap

## Doel

Groepsleden kunnen een korte versleutelde boodschap schrijven en delen. Ontvangers zien alleen de groepsnaam en de tekst, nooit de afzender.

## Wat te bouwen

### 1. Schrijfscherm

Op het groepsscherm (`S.group`) onder "Maak geheim briefje" een knop:
- NL: "Schrijf geheime boodschap"
- EN: "Write a secret message"

Die knop opent een nieuw scherm `S.message` met:
- Terugknop naar de groep
- Uitleg (NL): "Iedereen in je groep kan dit lezen. Je ziet niet wie het schreef."
- Uitleg (EN): "Everyone in your group can read this. You can't see who wrote it."
- Tekstvak, maximaal 500 tekens
- Teller die het resterende aantal tekens toont
- Knop "Versleutel" / "Encrypt"

Na versleutelen: toon de base64url-tekst met een Kopieer-knop, zoals bij briefjes.

### 2. Versleuteling

Zelfde opbouw als een briefje:
- AES-256-GCM met een nieuwe willekeurige IV
- Lengte van de boodschap vooraf (zoals bij briefjes)
- Opvullen tot een veelvoud van 256 bytes
- base64url-codering

Eigen HKDF-sleutel met info `"systemplot-message-v1"` (niet `"systemplot-note-v1"`).

Geen groepsnaam, afzender of voorvoegsel in de payload. Alleen de boodschaptekst.

### 3. Lezen via plakscherm

`A.readNote` herkent beide soorten:
- Een briefje (afspraak) werkt zoals nu
- Een boodschap toont:
  - "Uit {groepsnaam}" / "From {groupname}"
  - De ontsleutelde tekst, altijd als gewone tekst
  - Nooit als HTML, nooit als klikbare link

Probeer eerst als briefje, dan als boodschap. Als beide mislukken: bestaande foutmelding.

### 4. Veiligheid

- Bewaar boodschappen nergens (niet in opslag, niet in DOM na verlaten)
- Wis het tekstvak en de uitvoer bij:
  - Navigatie weg van het scherm
  - Vergrendeling
  - Achtergrond (visibilitychange, pagehide)
- Toon de ontsleutelde tekst altijd via `textContent`, nooit via `innerHTML`
- Een verwijderd lid (andere seq) kan de boodschap niet ontsleutelen

### 5. Teksten

Voeg toe aan het `t`-object:

| Sleutel | NL | EN |
|---|---|---|
| writeMessage | Schrijf geheime boodschap | Write a secret message |
| messageHelp | Iedereen in je groep kan dit lezen. Je ziet niet wie het schreef. | Everyone in your group can read this. You can't see who wrote it. |
| encrypt | Versleutel | Encrypt |
| messageFrom | Uit {0} | From {0} |
| messageEmpty | Schrijf eerst een boodschap. | Write a message first. |

### 6. Cache

Verhoog VERSION in sw.js.

## Bronnen

- `index.html`: bestaande `purposeKey`, `makeNote`, `readNote`, `S.paste`, `A.readNote`
- `verslagen/f3-7b-briefje.md`: lengteformaat en opvulling
- `testen/f3-7b-briefje.cjs`: bestaande briefjestests

## Wat niet mag

- Geen afzenderinformatie in de payload
- Geen opslag van boodschappen
- Geen `innerHTML` voor gebruikersinvoer
- Geen netwerkverzoeken

## Klaar als

1. Een lid schrijft een boodschap, kopieert, en een ander lid in dezelfde groep plakt en ziet de tekst
2. Een verwijderd lid (andere seq) ziet een foutmelding
3. Beschadigde tekst geeft een foutmelding
4. Emoji in de boodschap werkt correct
5. HTML-tekens in de boodschap verschijnen als tekst, niet als HTML
6. Een briefje (afspraak) blijft een briefje
7. Geen netwerkverzoeken tijdens schrijven, versleutelen, plakken of lezen
8. Alle bestaande tests in `testen/*.cjs` slagen
9. Tekstvak en uitvoer zijn leeg na teruggaan, vergrendelen of achtergrond

## Oplevering

- Commits op branch `codex/f3-boodschap`
- Verslag in `verslagen/f3-8-boodschap.md`
- Testbestand `testen/f3-8-boodschap.cjs`
