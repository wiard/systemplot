# Opdracht: Kerfstok en Huishoudboekje

## Doel

Twee tabbladen toevoegen aan elk groepsscherm: Huishoudboekje (uitgaven met verdeling) en Kerfstok (wie wat aan wie schuldig is). Feestelijk en eenvoudig, NL en EN.

## Bronnen

- index.html (huidige code, stijl, `esc()`, `store`, `kringLees/kringPak`, bestaande ECDSA P-256 sleutels)
- BESLUITEN.md besluit 20 (grenzen)
- WebCrypto API (ECDSA P-256 voor handtekeningen)

## Specificatie

### Huishoudboekje
- Invoer: betaler, bedrag, eenheid (EUR of vrij zoals "liter water"), categorie (geld, eten, water, brandstof, overig), notitie, datum, gedeeld met welke leden
- Maakt automatisch kerfstokregels: gelijke verdeling over geselecteerde leden
- Totaal per categorie, per eenheid

### Kerfstok
- Regels: van/aan/bedrag/eenheid/notitie/datum/id
- Saldo per lid per eenheid in gewone taal ("Jan moet Erik €10")
- "Verrekend" is een gewone regel (geen speciale status); betaalmethode hooguit vrij woord in notitie ("contant")
- Alleen toevoegen; fouten via tegenboeking

### Handtekeningen
- Maker ondertekent met bestaande ECDSA P-256 sleutel (st.key)
- Ontvanger bevestigt door te ondertekenen; anders status "open"
- Ongeldig of gewijzigd: weigeren en melden

### Delen
- Via QR aan tafel of via het geheime briefje (bestaande structuur)
- Samenvoegen op id (duplicaten overslaan)
- Na verwijderen lid: nieuwe regels alleen met nieuwe sleutel

### Opslag
- Lokaal en versleuteld in groepsgegevens
- Mee in reservekopie en "Wis alles"

### UI
- Op beide schermen: "Systemplot houdt bij, maar verplaatst geen geld."
- Geen links naar wallets/banken/beurzen, geen href of deep link naar betaalpartijen
- Export in dezelfde envelop als briefje: geen kop, geen groeps-id, vaste lengte, niet te onderscheiden van briefje
- Bij export: "Dit verlaat Systemplot, versleuteld. Waar je het plakt, is jouw keuze."

## Wat mag niet

- href of deep link naar wallets, banken, beurzen
- Eigen cryptografie buiten WebCrypto
- Gebruikersgegevens in repo
- Verzonnen testresultaten
- Pushen naar remote

## Klaar als

1. A boekt €30 gedeeld door drie; saldi A +20, B −10, C −10
2. Delen via briefje geeft zelfde stand
3. Bevestigen haalt "open" weg
4. Gemanipuleerd briefje geweigerd
5. Tegenboeking werkt, geschiedenis blijft
6. "Liter water" telt apart van EUR
7. Verwijderd lid leest nieuwe regels niet
8. Reservekopie herstelt alles
9. Nul netwerkverzoeken
10. 390 px breed zonder horizontaal scrollen
11. Geen betaallinks
12. Kerfstokexport en briefje even lang en niet te onderscheiden
13. Geen consolefouten op 390×844 en 1280×900

## Oplevering

- Commits op branch codex/kerfstok
- Verslag in verslagen/kerfstok.md
