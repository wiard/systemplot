# Verslag taak 1: Nulmeting

Datum: 26 december 2026

## Testomgeving

Headless Chromium via Puppeteer, getest op:
- 390 × 844 (mobiel)
- 1280 × 900 (desktop)

## Doorlopen routes

| Route | Resultaat |
|---|---|
| Hoofdroute (uitnodiging → lid) | Werkt, geen consolefouten |
| Afwijzing | Werkt |
| Eigen groep → direct lid | Werkt |
| Wissen | Werkt |
| Terugzetten | Werkt, komt terug in afspraakscherm (correcte staat voor wie nog geen lid is) |

## Controle gebreken (hoofdstuk 5 OVERDRACHT.md)

| Gebrek | Omschrijving | Status |
|---|---|---|
| 1 | Privésleutel leesbaar in localStorage | Bevestigd, buiten scope fase 1 |
| 2 | Gedeelde browseropslag op subdomeinen | Bevestigd, opgelost door eigen domein systemplot.com |
| 3 | Google Fonts ziet IP | Bevestigd, op te lossen in taak 2 |
| 4 | Momenten niet op datumvolgorde | Bevestigd (zie test hieronder) |
| 5 | "Tweede lid meebesliste" bij nieuwe groep | Bevestigd, tekst in uitnodigen-scherm klopt niet voor oprichter alleen |
| 6 | Eigen groep vóór uitnodigingskring | Bevestigd (zie test hieronder) |

### Test gebrek 4

Vandaag: zaterdag 26 december.

Momenten zoals getoond:
1. do 31 december
2. za 2 januari
3. zo 27 december (morgen!)

Zondag staat onderaan maar is de eerste beschikbare dag.

### Test gebrek 6

Stappen: code invoeren → eigen groep maken → verder.
Resultaat: `cur` wordt `'own'` (eigen groep) in plaats van `'a'` (uitnodigingskring).

De functie `eerste()` checkt `st.eigen && st.kies.includes('own')` en kiest dan `'own'`, ongeacht of er een uitnodiging was.

## Controle tabel hoofdstuk 3 OVERDRACHT.md

| Onderdeel | Gedocumenteerd | Code |
|---|---|---|
| Schermen en navigatie | Werkt | Bevestigd |
| Sleutel maken (ECDSA P-256) | Werkt | Bevestigd, `maakKey()` in regel 68 |
| Reservekopie maken/terugzetten | Werkt | Bevestigd, `backup()` en herstel actie |
| Eigen groep, kringen, verlaten, wissen | Werkt | Bevestigd |
| Uitnodigingscodes | Willekeurig, niet gecontroleerd | Bevestigd, `rnd()` maakt codes, geen validatie |
| Instaan, ontmoeten, toelaten | Nagespeeld | Bevestigd, via proef-knoppen |
| Berichten | Lokaal, onversleuteld | Bevestigd, in `st.k[id].msgs` |
| Betalen | Alleen notitie | Bevestigd, zet alleen `betaald` flag |
| Uitwisseling tussen toestellen | Bestaat niet | Bevestigd |

## Afwijkingen van OVERDRACHT.md

Geen afwijkingen gevonden. De documentatie klopt met de code.

## Conclusie

De code werkt zoals beschreven. De gebreken 3 t/m 6 zijn bevestigd en worden in taken 2, 3 en 4 opgelost.
