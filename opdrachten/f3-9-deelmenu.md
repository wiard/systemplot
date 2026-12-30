# Taak F3-9: Deelmenu en tekstwijzigingen

## Doel

Versturen via het systeemdeelmenu vereenvoudigen, thuisknop hernoemen, en oudere afspraken direct afwijzen.

## Wat te bouwen

### 1. Deelmenu na versleutelen

Na het versleutelen van een boodschap (`S.message`) of briefje (`S.note`):

- Uitleg erboven (NL): "Systemplot verstuurt niets zelf. Kies WhatsApp, mail of iets anders. De ander plakt de tekst in Systemplot."
- Uitleg erboven (EN): "Systemplot doesn't send anything itself. Pick WhatsApp, mail or anything else. They paste the text into Systemplot."
- Hoofdknop "Verstuur via…" / "Send via…" die `navigator.share({ text: versleuteldeTekst })` aanroept
- Daaronder de bestaande Kopieer-knop

Detecteer of `navigator.share` beschikbaar is. Zo niet, toon alleen Kopieer zonder de uitleg en zonder "Verstuur via…".

### 2. Thuisknop hernoemen

Op het thuisscherm (`S.home`):
- Was: "Plak geheim briefje" / "Paste secret note"
- Wordt: "Lees iets geheims" / "Read something secret"

Tekstsleutel `pasteNote` hernoemen naar `readSecret` (of nieuwe sleutel toevoegen en oude verwijderen).

### 3. Oudere afspraak direct melden

Bij het lezen van een briefje met een oudere afspraak (lagere versie dan de huidige):
- Toon direct een melding dat er al een nieuwere afspraak is
- Vraag niet eerst "Overnemen?" met de oude afspraak
- Bijvoorbeeld: "Je hebt al een nieuwere afspraak." / "You already have a newer appointment."

### 4. Teksten

Voeg toe of wijzig in het `t`-object:

| Sleutel | NL | EN |
|---|---|---|
| sendVia | Verstuur via… | Send via… |
| shareHelp | Systemplot verstuurt niets zelf. Kies WhatsApp, mail of iets anders. De ander plakt de tekst in Systemplot. | Systemplot doesn't send anything itself. Pick WhatsApp, mail or anything else. They paste the text into Systemplot. |
| readSecret | Lees iets geheims | Read something secret |
| alreadyNewer | Je hebt al een nieuwere afspraak. | You already have a newer appointment. |

Verwijder `pasteNote` als die niet meer nodig is.

### 5. Cache

Verhoog VERSION in sw.js.

## Bronnen

- `index.html`: bestaande `S.note`, `S.message`, `S.home`, `A.readNote`
- `testen/f3-7b-briefje.cjs`: bestaande briefjestests met versiecontroles

## Wat niet mag

- Geen netwerkverzoeken buiten `navigator.share`
- `navigator.share` alleen aanroepen na gebruikersactie (klik)

## Klaar als

1. Na versleutelen verschijnt "Verstuur via…" boven Kopieer (als share beschikbaar is)
2. Klikken op "Verstuur via…" opent het systeemdeelmenu met de versleutelde tekst
3. Zonder share-API verschijnt alleen Kopieer, zonder de uitleg
4. Op Thuis staat "Lees iets geheims"
5. Een oudere afspraak in een briefje toont direct "Je hebt al een nieuwere afspraak." zonder overnameoptie
6. Alle bestaande tests in `testen/*.cjs` slagen (na aanpassing)
7. agy goedgekeurd

## Oplevering

- Commits op branch `codex/f3-deelmenu`
- Verslag in `verslagen/f3-9-deelmenu.md`
- Aangepaste tests waar nodig
