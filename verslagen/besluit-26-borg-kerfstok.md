# Verslag: Besluit 26 — borg in de kerfstok

Stand: 1 januari 2027.

## Besluit

Besluit 26: een groep kan per lid een borg bijhouden als garantie. Systemplot bewaart nooit geld: de borg ligt buiten de app, bijvoorbeeld contant bij een penningmeester. De app houdt alleen bij hoeveel ieder inlegde en waarschuwt bij te veel schuld. Er is geen partij die borgen van meerdere groepen bewaart.

## Wijzigingen

### Nieuw regeltype "borg"

Type `deposit` toegevoegd aan `checkBook` validatie. Een borg bevat:
- `payer`: wie de borg inlegt
- `total`: bedrag in centen
- `unit`: eenheid (EUR, liter water, etc.)
- `memo`: vrije notitie
- `type: 'deposit'`
- `direction: 1` (of -1 bij tegenboeking)

Ondertekend door de inlegger, bevestiging door een ander lid.

### Berekeningen

Drie nieuwe functies:
- `depositBalances(entries)`: berekent totale borg per lid per eenheid
- `memberRoom(deposits, debts, id, unit)`: retourneert `{deposit, debt, room}` waar `room = deposit - debt`
- `checkOverDeposit(entries, newDebt, memberId, unit)`: retourneert negatief getal als nieuwe schuld de borg overschrijdt

### Waarschuwing bij overschrijding

Vóór opslaan van een expense of debt: als `checkOverDeposit` negatief retourneert, verschijnt een waarschuwingsdialoog: "{naam} staat dan {bedrag} boven zijn borg." De gebruiker kan annuleren of doorgaan.

### Status per lid

`memberStatusHtml(entries)` toont per lid met borg of schuld: borg, schuld en ruimte. Staat onder het schuldenoverzicht op het Kerfstok-tabblad.

### Eindafrekening

`settlementHtml(entries, memberId)` berekent per eenheid: `deposit - debt`. Positief is "krijgt terug", negatief is "tekort". Toont voor alle leden onderaan het Kerfstok-tabblad.

### Tegenboeking

Borg-intrekking via `A.reverseBook(id)` met `direction: -1`. Geen verwijdering; alleen tegenboekingen.

### Formulier

Nieuw formulier `#deposit` op het Kerfstok-tabblad met velden: wie legt in, bedrag, eenheid, notitie, datum.

### Teksten (NL/EN)

- `deposit`: Borg / Deposit
- `depositNotice`: Systemplot bewaart geen geld. Spreek samen af waar de borg ligt. / Systemplot does not hold money. Agree together where the deposit is kept.
- `depositMember`: Wie legt in? / Who deposits?
- `addDeposit`: Borg boeken / Add deposit
- `deposits`: Borgen / Deposits
- `debt`: Schuld / Debt
- `room`: Ruimte / Room
- `finalSettlement`: Eindafrekening / Final settlement
- `refund`: krijgt terug / gets back
- `shortfall`: tekort / shortfall
- `overDeposit`: {naam} staat dan {bedrag} boven zijn borg. / {naam} will then be {bedrag} over their deposit.

## Tests

### kerfstok.cjs — PASS

Alle vier combinaties (nl/en × 390/1280) geslaagd:

- Borg van 50 boeken en bevestigen; deposit toont 5000 centen
- Ruimte = deposit - bestaande schuld
- Expense gemaakt: b's balans daalt
- Waarschuwing bij overschrijding: `checkOverDeposit` retourneert negatief
- Eindafrekening toont iets
- Tegenboeking borg: deposit wordt 0
- Borg in andere eenheid: EUR deposit blijft gescheiden van liter water
- Export even lang als briefje (2048 bytes)

## Besluit 20 compliance

- Geen `href` of deep link naar betaalpartijen
- Geëxporteerde borg-envelope is 2048 bytes, gelijk aan briefje

## Versie

Cache: 30. App: 0.1.6.
