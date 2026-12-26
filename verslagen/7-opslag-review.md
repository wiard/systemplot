# Beoordeling taak 7: Opslag

- Branch: `codex/opslag`
- Commit: `1d997fe` ("Centraliseer opslag en voeg direct wissen toe")
- Vergelijking: `git diff main`, basis `ba77f62`
- Getoetst tegen: `opdrachten/7-opslag.md` en `BESLUITEN.md`

## Eindoordeel

**Goedgekeurd.** De diff voert alle gevraagde punten uit `opdrachten/7-opslag.md` correct en minimaal uit, zonder externe bibliotheken, zonder nieuwe opslagsleutels en zonder regressies in bestaande functies.

## Controle per punt

### 1. Opslagmodule met `store.get()`, `store.set(st)` en `store.clear()`

**Voldoet.**

In `index.html` (regels 56-60) is één compacte module `store` toegevoegd met exact de drie gevraagde functies:
- `store.get()`: leest `KEY` uit `localStorage`, parseert JSON en geeft `null` terug bij ongeldige JSON of opslagfouten.
- `store.set(st)`: serialiseert en schrijft naar `KEY`, met `try/catch` voor opslagfouten.
- `store.clear()`: roept `localStorage.removeItem(KEY)` aan binnen `try/catch`, zodat gegevens van andere apps op dezelfde origin behouden blijven.

### 2. Alle directe `localStorage`-aanroepen vervangen

**Voldoet.**

Een zoekopdracht op `localStorage` in `index.html` geeft uitsluitend regels 57, 58 en 59 (binnen `store`). Alle drie de eerdere directe aanroepen zijn vervangen:
- Opstarten (regel 62): gebruikt `store.get()` met dezelfde geldigheidscontrole (`opgeslagen && opgeslagen.s && opgeslagen.k`) en behoud van `proef:true` voor bestaande opgeslagen toestanden.
- Bewaren (regel 66): `const save=()=>store.set(st);`.
- Wissen (regel 136): `A.wis` roept `store.clear()` aan.

### 3. Sleutel `tafel-proef-1` blijft behouden

**Voldoet.**

`KEY='tafel-proef-1'` op regel 54 is ongewijzigd. Er worden geen andere sleutels gelezen, geschreven of verwijderd.

### 4. Aparte knop "Alles wissen" in tabblad "ik" (`T.ik`)

**Voldoet.**

- In `T.ik` (regel 109) is `<button class="lnk" data-a="alleswissen">Alles wissen</button>` buiten de `conf`-tak geplaatst. De knop is daardoor direct zichtbaar zodra het tabblad "Ik" wordt geopend, en niet pas na het openen van de bestaande wisbevestiging.
- De actie `alleswissen` (regel 135) roept `confirm('Alles wissen?')` aan: exact één bevestiging met de gevraagde tekst.
- Bij annuleren gebeurt niets; toestand en opslag blijven ongewijzigd.
- Bij bevestigen wordt `A.wis()` aangeroepen, dat de toestand en `bk` leegt, `store.clear()` aanroept, naar het startscherm gaat en de melding "Alles is gewist" toont.

### 5. Beperkingen en oplevering

**Voldoet.**

- Geen externe bibliotheken toegevoegd.
- Geen wijzigingen aan de werking van bestaande functies.
- Diff bevat alleen `index.html` (14 toevoegingen, 4 verwijderingen) en `verslagen/7-opslag.md` (38 regels). `git diff --check` geeft geen waarschuwingen.
- Wijzigingen zijn gecommit op `codex/opslag` en `verslagen/7-opslag.md` beschrijft nauwkeurig wat is aangepast en hoe is getest.

## Uitgevoerde controles

- **Functioneel (Node `vm` met het appscript uit `index.html` en nagebootste DOM, `confirm` en `localStorage`):**
  - Hoofdroute met uitnodiging, sleutel aanmaken, reservekopie bewaren, afspraak, toelating en berichten sturen.
  - Knop "Alles wissen" direct aanwezig in `T.ik` (ook bij `conf='wis'` en `conf='uit'`).
  - Annuleren bij `confirm('Alles wissen?')` laat toestand en opslag ongemoeid; bevestigen vraagt één keer, roept `removeItem('tafel-proef-1')` aan, laat andere sleutels intact en keert terug naar het startscherm.
  - Herladen na wissen toont het startscherm met proefmelding zonder oude persoonsgegevens.
  - Reservekopie terugzetten na wissen herstelt schuilnaam en kringen.
  - Bestaande wisroute (`conf='wis'` en `wis`), afwijzing en eigen groep werken zonder fouten.
  - Ongeldige JSON en geblokkeerde `localStorage` veroorzaken geen uitvoeringsfouten.
- **Browser (headless Google Chrome op `index.html`):**
  - Pagina laadt en rendert `#app` met startscherm en proefmelding zonder consolefouten.

## Opmerkingen (niet blokkerend)

1. **Twee wisknoppen onder elkaar in tabblad Ik:** Door de bestaande wisroute intact te laten staan nu `"Wis alles van dit toestel"` en `"Alles wissen"` direct onder elkaar in `T.ik`. Tijdens `conf='wis'` blijft `"Alles wissen"` bovendien zichtbaar onder het inline bevestigingskaartje met dezelfde kop. Dit volgt strikt de opdracht ("aparte knop" en "geen wijzigingen aan bestaande functies"), maar voor een volgende stap is het logisch om beide wisroutes samen te voegen.
2. **Native `confirm()`-dialoog:** De nieuwe knop gebruikt `window.confirm('Alles wissen?')`, terwijl de rest van de app eigen bevestigingskaarten gebruikt. Het voldoet aan de opdracht, maar wijkt visueel af en gedraagt zich in geautomatiseerde browsertests anders dan een HTML-knop.
3. **Lege begintoestand teruggeschreven na `store.clear()`:** In `A.wis()` verwijdert `store.clear()` de sleutel `tafel-proef-1`, waarna `ga('start')` via `draw()` direct `save()` aanroept en de lege begintoestand (`leeg()`) opnieuw opslaat. Dat is ongewijzigd ten opzichte van `main`; alle gebruikersgegevens zijn gewist en na herladen verschijnt de proefmelding opnieuw, maar de sleutel zelf blijft dus wel aanwezig met een lege toestand.
4. **Interactieve browsercontrole:** De volledige interactieve doorloop (inclusief `confirm()`-dialoog) op 390 × 844 en 1280 × 900 blijft zoals gebruikelijk aan de dirigent vóór samenvoegen naar `main`.
