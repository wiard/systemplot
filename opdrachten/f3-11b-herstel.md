# Taak F3-11b: Herstel op versie 21

## Doel

Drie verbeteringen aan de compacte groepstoegang.

## Wat te bouwen

### 1. Nieuwe sleutel onderaan met bevestiging

Verplaats de knop "Nieuwe sleutel voor de groep" naar helemaal onderaan het groepsscherm, los van de rest (na de veiligheidstip).

Vraag altijd bevestiging voordat de actie wordt uitgevoerd:
- NL: "Iedereen ligt eruit en moet jouw code opnieuw scannen. Doorgaan?"
- EN: "Everyone is locked out and must scan your code again. Continue?"

Bij "Nee" / annuleren verandert er niets. Bij "Ja" wordt de sleutel vernieuwd zoals nu.

### 2. Camera-uitleg iPhone

Vervang de bestaande iPhone-stappen door:

**Nederlands (4 stappen):**
1. Open Instellingen
2. Tik op Apps en dan op Safari (oudere iPhone: direct op Safari)
3. Tik op Camera en kies Vraag of Sta toe
4. Kom terug en tik op Probeer opnieuw

**Engels (4 stappen):**
1. Open Settings
2. Tap Apps, then Safari (older iPhone: Safari directly)
3. Tap Camera and choose Ask or Allow
4. Come back and tap Try again

### 3. Cache

Verhoog VERSION naar 22 in sw.js.

## Bronnen

- `index.html`: `S.group`, `A.renewGroupKey`, `cameraInstructions`, `L.nl.cameraSteps`, `L.en.cameraSteps`
- `sw.js`: VERSION

## Wat niet mag

- Geen andere functionaliteit wijzigen
- Geen netwerkverzoeken

## Klaar als

1. "Nieuwe sleutel voor de groep" staat onderaan het groepsscherm
2. Klikken op de knop toont een bevestigingsvraag
3. Bij "Nee" verandert er niets
4. Bij "Ja" wordt de sleutel vernieuwd en het uitnodigscherm geopend
5. Camera-uitleg iPhone toont de vier nieuwe stappen in NL en EN
6. VERSION is 22
7. Alle bestaande tests in `testen/*.cjs` slagen (na aanpassing)
8. agy goedgekeurd

## Oplevering

- Commits op branch `codex/f3-herstel`
- Verslag in `verslagen/f3-11b-herstel.md`
