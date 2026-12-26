# Beoordeling taak 4: Besluit 2 verwerken

- Branch: `codex/besluit-2`
- Commit: `f3072ef` ("Besluit 2 verwerkt, oprichter beslist alleen (taak 4)")
- Basis: `main` (`d7b316d`)
- Getoetst tegen: `opdrachten/4-besluit-2.md` en `BESLUITEN.md` (besluit 2)

## Eindoordeel

**Goedgekeurd.** De wijziging voert besluit 2 correct en minimaal uit zonder ongevraagde aanpassingen.

## Controles

### 1. Minder dan 3 leden: proeftekst zegt dat de oprichter alleen besliste

**Voldoet.**

In `index.html` (regel 96, scherm `uitnodigen`) wordt `alleen` berekend als:

```js
alleen=G().own&&1+k.inv.filter(i=>i.st==='lid').length<3
```

Doorloop voor een eigen groep (`G().own === true`):
- 1 lid (alleen de oprichter, 0 gasten lid): `1 + 0 < 3` is `true`. De proeftekst toont: `"Jij besliste alleen, want de kring heeft nog geen drie leden."`
- 2 leden (oprichter + 1 gast lid): `1 + 1 < 3` is `true`. De proeftekst toont opnieuw: `"Jij besliste alleen, want de kring heeft nog geen drie leden."`
- 3 leden (oprichter + 2 gasten lid): `1 + 2 < 3` is `false`. Omdat beide uitnodigingsplekken dan bezet zijn (`k.inv.some(i=>i.st!=='lid')` is `false`), verdwijnt het proefkader en toont het scherm `"Je twee plekken zijn vol"`.

Dit volgt besluit 2 uit `BESLUITEN.md` en de opgegeven tekst in `opdrachten/4-besluit-2.md`.

### 2. 3+ leden: proeftekst noemt twee instemmers

**Voldoet.**

- Bij bestaande groepen (`!G().own`, alle voorbeeldkringen hebben meer dan 3 leden) is `alleen` falsy. De proeftekst toont: `"Jij en een ander lid zeiden allebei ja."` Dat noemt twee instemmers en volgt de formulering in de opdracht.
- Controle op andere plekken in `index.html`:
  - `"een tweede lid"` komt nergens anders meer voor.
  - Schermen `afspraak` (regel 92) en `wacht` (regel 93) spreken over twee leden (`g.A` en `g.B`), maar zijn alleen bereikbaar voor bestaande groepen; een eigen groep start direct met `status: 'lid'` (`nieuw`, regel 63) en slaat deze schermen over.
  - Het startscherm (regel 83) noemt `"Twee leden staan voor je in"` als algemene regel voor toetreding. De uitzondering voor een nieuwe groep onder 3 leden staat daar niet bij; dat is verdedigbaar omdat het startscherm de algemene werking samenvat en de opdracht niet vraagt het startscherm uit te breiden.

### 3. Geen andere wijzigingen

**Voldoet.**

- `git diff main...HEAD` bevat uitsluitend 1 gewijzigde regel in `index.html` (`1 file changed, 1 insertion(+), 1 deletion(-)`).
- Geen wijzigingen aan CSS, andere schermen, routes, `localStorage`-formaat (`tafel-proef-1`) of overige bestanden.
- JavaScript-syntaxis is gecontroleerd en foutloos.
- Commitbericht komt exact overeen met `opdrachten/4-besluit-2.md`.

## Opmerkingen (niet blokkerend)

- Het bouwverslag `verslagen/4-besluit-2.md` (genoemd in `CLAUDE.md` stap 3, niet in `opdrachten/4-besluit-2.md`) is niet aangemaakt door de bouwer.
- Visuele en functionele test in headless Chromium (stap 5 in `CLAUDE.md`) is de taak van de dirigent vóór het samenvoegen naar `main`.
