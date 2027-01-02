# Plan fase 3: Systemplot 0.1, "De eerste draad"

*Plan, versie 1 (29 december 2026). Uitgevoerd door de dirigent volgens CLAUDE.md.*

Fase 3 vereenvoudigt de app en geeft hem een feestelijk uiterlijk. De versleutelde opslag, wallet, kringsleutels, QR-overdracht en offline werken uit fase 2 blijven behouden.

## Doel

Een groep ontstaat op telefoons en nergens anders. Eén scan om binnen te komen, een terugcode om de draad vast te maken. Geen server, geen account, geen chat, geen betaling. Na de eerste installatie werkt alles in vliegtuigstand.

## Geldende besluiten

Besluit 12 tot en met 15 zijn op 29 december vastgelegd:

- **Besluit 12:** voor deze versie vervallen besluit 2 (twee instemmers), besluit 8 (betalen) en het SimpleX-deel van besluit 11.
- **Besluit 13:** de naam is Systemplot.
- **Besluit 14:** nog geen link op afstand; alleen scan.
- **Besluit 15:** geen wachtwoord naast de QR-code.

De rest van besluit 11 blijft gelden: offline, geen server, geen metadata naar buiten.

## Wat wijzigt ten opzichte van fase 2

| Was | Wordt |
|---|---|
| Tafel | Systemplot |
| Zes voorbeeldgroepen, nagespeelde stappen, instaan, betalen, berichten, SimpleX-veld | Alleen de groep en de wallet |
| Wachtwoord naast de QR | Vervalt (besluit 15) |
| Nederlands en Engels | Nederlands en Engels, met ruimte voor Koreaans |

## Wat uit CODEX-PROMPT.md afwijkt

| In CODEX-PROMPT.md | Hier geldt |
|---|---|
| Nieuwe kluis in IndexedDB | De bestaande versleutelde opslag in localStorage blijft |
| Nieuw groepskenmerk, nieuwe structuur | De bestaande kringsleutel en het bestaande kenmerk blijven |
| Uitnodiging bevat de bekende leden | Nooit een ledenlijst meesturen |
| Status "ontmoet" of "nog niet ontmoet" bij leden | Vervalt. Dat legt aanwezigheid vast en botst met besluit 9 |
| Terugcode wordt één keer geaccepteerd | Alleen in het geheugen bijhouden zolang het uitnodigingsscherm open is |
| Leden samenvoegen tussen telefoons | Vervalt. Een telefoon toont alleen de codenamen die hij zelf heeft gescand |
| Link op afstand | Niet bouwen (besluit 14) |
| Wachtwoord naast de QR | Niet bouwen (besluit 15) |

Een gewijzigde afspraak reist wel mee: wie de code van een eigen kring opnieuw scant, krijgt de laatst gewijzigde afspraak.

## Taken

Een taak begint pas als de vorige is samengevoegd. Elke taak heeft een eigen opdrachtbestand in `opdrachten/`.

| # | Taak | Bouwer | Beoordelaar | Klaar als |
|---|---|---|---|---|
| 1 | **Eenvoud.** Alleen de schermen uit hoofdstuk 3 van CODEX-PROMPT.md, met de teksten uit hoofdstuk 4. Voorbeeldgroepen, instaan, SimpleX-veld, betalen, berichten en nagespeelde stappen eruit. Sober opgemaakt. | Codex | agy | Een nieuwe gebruiker maakt in hooguit vier schermen na Welkom een groep; beide talen compleet; geen dode knoppen |
| 2 | **Eén scan.** Uitnodigen, scannen, terugcode tonen en terugscannen. De QR is een URL (`https://systemplot.com/#...`) zodat iemand zonder app de code met de gewone camera kan openen. De inhoud staat achter het #, wordt direct gelezen en uit de adresbalk gewist. Op iPhone toont de browser eerst hoe je Systemplot op het beginscherm zet; daarna scant de ander opnieuw vanuit de app. De QR blijft kort geldig. Automatisch op slot na vijf minuten op de achtergrond. | Codex | agy | Twee browserprofielen tonen dezelfde groep en elkaars codenaam, ook offline; verlopen, beschadigde en vreemde codes veranderen niets |
| 3 | **Op de telefoon.** iPhone-route naar het beginscherm uit hoofdstuk 5, bestaande service worker bijgewerkt, `testen/TWEE-TELEFOONS.md` met hooguit tien stappen. | Codex | agy | Offline-tests slagen; een update wacht op toestemming |
| 4 | **Feest.** Stickerboek, mascotte, confetti en fotostrip uit hoofdstuk 6 van CODEX-PROMPT.md. | Codex | agy | Alles uit taak 1 tot en met 3 slaagt nog; van elk scherm is een afbeelding bekeken op 390 × 844 en 360 × 640 |

De vormgeving komt als laatste, zodat de eigenaar na taak 3 al kan testen of het idee werkt.

## Waar de beoordelaar op let

- Is er iets bewaard over wie wie uitnodigde, wie aanwezig was of wanneer?
- Staat er iets van de gebruiker leesbaar buiten de versleutelde opslag?
- Doet de app zelf een verzoek, of komt de inhoud van een code in een verzoek terecht?
- Kan een naam uit een QR-code als HTML worden uitgevoerd?
- Belooft een tekst meer dan de code doet? Geen "100% anoniem".
- Is de QR-code na de versiering nog goed te scannen, ook door een andere telefoon?

Een bevinding over beveiliging of gegevensverlies houdt samenvoegen tegen.

## Rustpunten

Wacht op de eigenaar:

1. na dit plan;
2. na taak 3, voor de proef met twee telefoons (vraagt een HTTPS-adres);
3. na taak 4.

## Status

| # | Status | Branch | Opmerking |
|---|---|---|---|
| 1 | klaar | main | verslagen/f3-1-eenvoud.md |
| 2 | klaar | main | verslagen/f3-2-scan.md |
| 3 | klaar | main | verslagen/f3-3-telefoon.md |
| 3b | klaar | main | verslagen/f3-3b-afspraak.md |
| 4 | klaar | main | verslagen/f3-4-feest.md |
| 5 | klaar | main | verslagen/f3-5-qr-compact.md |
| 6 | klaar | main | verslagen/f3-6-camera-only.md |
| 7B | klaar | main | verslagen/f3-7b-briefje.md |
| 7C | klaar | main | verslagen/f3-7c-briefje-herstel.md |
| 7D | klaar | main | verslagen/f3-7d-plak-scherm.md |
| 8 | klaar | main | verslagen/f3-8-boodschap.md |
| 9 | klaar | main | verslagen/f3-9-deelmenu.md |
| 10 | klaar | main | verslagen/f3-10-afspraakkeuze.md |
| 11 | klaar | main | verslagen/f3-11-compact.md |
| 11b | klaar | main | verslagen/f3-11b-herstel.md |
| Kerfstok | klaar | main | versie 27; verslagen/kerfstok.md |

## Vervolg: zes aan tafel

| Taak | Status | Branch | Opmerking |
|---|---|---|---|
| Zes aan tafel | gebouwd en lokaal getest | codex/zes-aan-tafel | Alle 14 Node-testbestanden groen; verslagen/zes-aan-tafel.md; niet gepusht |


## Vervolg: Systemplot slank

| Taak | Status | Branch | Opmerking |
|---|---|---|---|
| Systemplot slank | gebouwd en lokaal getest; grenzen expliciet vastgelegd | codex/systemplot-slank | Versie 31; 15 `.cjs`-ingangspunten groen (60 taal-/schermmaatcombinaties, vijf offlinecontroles); volledige suite na laatste sleutelbindingcorrectie opnieuw groen. Zie verslagen/systemplot-slank.md voor de QR-groottegrens, offline ledenontdekking en herhalen van regels. Fysieke telefoons en onafhankelijke review open; niet gepusht. |


## Herstel: Systemplot slank

| Taak | Status | Branch | Opmerking |
|---|---|---|---|
| Slank herstel | gebouwd en lokaal getest; agy-goedkeuring geblokkeerd | codex/systemplot-slank | Versie 32; zes herstelregressies en alle 15 `.cjs`-ingangspunten groen (60 taal-/schermmaatcombinaties, vijf offlinecontroles). Externe agy-herbeoordeling wacht op expliciete toestemming voor codedeling na afwijzing door automatische goedkeuringscontrole. Zie verslagen/slank-herstel.md. Niet gepusht of samengevoegd. |


## Herstel 2: Systemplot slank

| Taak | Status | Branch | Opmerking |
|---|---|---|---|
| Slank herstel 2 | gebouwd en lokaal getest | codex/systemplot-slank | Versie 33; volledige systemplot-slank-suite groen (NL/EN, mobiel/desktop, offline/update). Regressies voor 65-byte P-256-import en aflossing met borg bij beide leden. Native Safari en onafhankelijke review open. Zie verslagen/slank-herstel-2.md. Niet gepusht of samengevoegd. |


## Slank 2: de vier open vragen

| Taak | Status | Branch | Opmerking |
|---|---|---|---|
| Slank 2 | gebouwd, lokaal getest en intern goedgekeurd | codex/slank-2 | Versie 34; alle zes punten en tien scenario’s. Alle 15 testingangen na reviewcorrecties groen: 60 NL/EN-schermmaatcombinaties op 390/1280 px en vijf offlinecontroles, inclusief update 33→34. Commit 4f86cae. Agy extern geblokkeerd door automatische goedkeuringscontrole; interne dirigent-review goedgekeurd na herstel. Zie verslagen/slank-2.md en verslagen/slank-2-review.md. Geen push of merge. |
