# Taak 7: Opslag

Uitgevoerd op branch `codex/opslag`.

## Gewijzigd

- `index.html`: één kleine opslagmodule met `store.get()`, `store.set(st)` en `store.clear()`. Alleen deze module gebruikt `localStorage`; de sleutel blijft `tafel-proef-1`. Lezen, bewaren en wissen gebruiken de module. Ongeldige JSON en geblokkeerde opslag worden net als voorheen opgevangen.
- `index.html`: aparte knop **Alles wissen** in het tabblad Ik, ook zichtbaar zonder eerst de bestaande wisroute te openen. De knop vraagt één keer **Alles wissen?**. Annuleren verandert niets; bevestigen gebruikt de bestaande wisactie met `store.clear()`.
- `verslagen/7-opslag.md`: dit verslag.

De bestaande wisroute blijft werken. Na wissen verschijnt de begintoestand, die zoals voorheen door het tekenen van het scherm wordt opgeslagen. Oude persoonsgegevens, sleutel, kringen en berichten verdwijnen; gegevens van andere apps blijven behouden. Er zijn geen bibliotheken of opslagsleutels toegevoegd.

## UX

Alles wissen is rechtstreeks vindbaar in Ik, met één bevestiging voordat de gegevens verdwijnen. De overige routes houden hun bestaande werking.

## Controle

Geslaagd met het echte appscript in Node `vm`, met nagebootste DOM, bevestigingsdialoog en localStorage:

- Hoofdroute via uitnodiging, sleutel maken, reservekopie, afspraak en toelating.
- Nieuwe wisknop direct aanwezig; annuleren bewaart de toestand; bevestigen vraagt precies één dialoog en wist via de opslagmodule.
- Andere opslagsleutels blijven behouden.
- Reservekopie terugzetten na wissen.
- Afwijzing en eigen groep.
- Bestaande wisroute en zichtbaarheid van de nieuwe knop tijdens die route.
- Lezen, schrijven, verwijderen, ongeldige JSON en opslagfouten.

`git diff --check` slaagt. De controles geven geen uitvoeringsfouten. Geen echte browsercontrole uitgevoerd; visuele weergave en browserconsole zijn daarmee nog niet bevestigd.

## Lokaal verifiëren

1. Start `python3 -m http.server` en open `http://localhost:8000`.
2. Doorloop de uitnodigingsroute, bewaar de reservekopie en speel toelating na.
3. Open Ik: **Alles wissen** staat direct in beeld. Annuleer eenmaal en controleer dat alles bewaard blijft.
4. Klik opnieuw en bevestig **Alles wissen?**. Het startscherm verschijnt zonder een tweede bevestiging. Herlaad: de oude gegevens blijven weg.
5. Zet de reservekopie terug via het startscherm; controleer schuilnaam en kring.
6. Doorloop ook een afwijzing en een eigen groep. Controleer de browserconsole op fouten, op mobiel en desktop.
