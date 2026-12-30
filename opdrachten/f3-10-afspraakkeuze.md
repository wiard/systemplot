# Taak F3-10: Afspraakkeuze bij conflict

## Doel

Conflicterende afspraken niet meer weigeren, maar de gebruiker laten kiezen. Het volgnummer wordt alleen verhoogd als er echt iets verandert.

## Wat te bouwen

### 1. Keuzescherm bij conflict

Wanneer een briefje of scan een afspraak bevat met andere inhoud dan de huidige:

- Toon beide versies:
  - "Jij hebt:" / "You have:" gevolgd door de huidige afspraak
  - "Dit briefje:" of "Deze scan:" / "This note:" of "This scan:" gevolgd door de binnenkomende afspraak
- Twee knoppen:
  - "Houd de mijne" / "Keep mine" — sluit zonder wijziging
  - "Neem deze over" / "Use this one" — neem de binnenkomende afspraak over

Dit geldt voor:
- Een briefje met een lager volgnummer en andere inhoud (was: direct geweigerd)
- Een briefje met een gelijk volgnummer en andere inhoud
- Een briefje met een hoger volgnummer en andere inhoud (was: overnamebevestiging)
- Het scannen van een groep waar je al in zit met een andere afspraak

### 2. Gelijke inhoud

Bij gelijke inhoud, ongeacht het volgnummer:
- Toon alleen: "Deze afspraak heb je al." / "You already have this appointment."
- Geen keuzescherm, alleen een melding

### 3. Volgnummer bij overnemen

Bij overnemen wordt het nieuwe volgnummer:
```
max(huidigeSeq, binnenkoменdeSeq) + 1
```

Dit voorkomt dat een eerder geweigerd briefje later alsnog wordt geaccepteerd zonder dat de ontvanger het merkt.

### 4. Bewaar afspraak

De knop "Bewaar afspraak" op het groepsscherm verhoogt het volgnummer alleen als de afspraak daadwerkelijk is gewijzigd ten opzichte van de opgeslagen versie. Als de tekst identiek is, blijft het nummer hetzelfde.

### 5. Teksten

Voeg toe of wijzig in het `t`-object:

| Sleutel | NL | EN |
|---|---|---|
| youHave | Jij hebt: | You have: |
| thisNote | Dit briefje: | This note: |
| thisScan | Deze scan: | This scan: |
| keepMine | Houd de mijne | Keep mine |
| useThis | Neem deze over | Use this one |
| alreadyHave | Deze afspraak heb je al. | You already have this appointment. |

Verwijder `alreadyNewer` als die niet meer nodig is.

### 6. Cache

Verhoog VERSION in sw.js.

## Bronnen

- `index.html`: bestaande `A.readNote`, `A.saveAppointment`, scanlogica
- `testen/f3-7b-briefje.cjs`: bestaande briefjestests

## Wat niet mag

- Geen automatisch weigeren van lagere volgnummers
- Geen netwerkverzoeken

## Klaar als

1. Een briefje met lager volgnummer en andere inhoud toont het keuzescherm
2. Een briefje met gelijk volgnummer en andere inhoud toont het keuzescherm
3. Gelijke inhoud toont alleen "Deze afspraak heb je al."
4. Bij overnemen is het nieuwe nummer max(beide) + 1
5. "Bewaar afspraak" verhoogt het nummer alleen bij echte wijziging
6. Test: B bewaart vijf keer (seq 5), A bewaart één keer (seq 1). Het briefje van A (seq 1) is bij B over te nemen → seq wordt 6. Daarna wint een nieuw briefje van A (seq 2) ook zonder weigering → seq wordt 7.
7. Scannen van een groep waar je al in zit met andere afspraak toont hetzelfde keuzescherm
8. Alle bestaande tests in `testen/*.cjs` slagen (na aanpassing)
9. agy goedgekeurd

## Oplevering

- Commits op branch `codex/f3-afspraakkeuze`
- Verslag in `verslagen/f3-10-afspraakkeuze.md`
- Aangepaste tests waar nodig
