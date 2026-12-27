# Opdracht: Wallet als identiteit

**Taak 3 van plan fase-2.md. Bouwer: Codex.**

## Doel

Een sleutelpaar per gebruiker dat de schuilnaam is. De sleutel wordt versleuteld bewaard via de opslagmodule uit taak 2. De reservekopie wordt een versleuteld bestand dat de gebruiker zelf bewaart; terugzetten werkt in een schone browser. Geen geld, geen blockchain.

## Bronnen

- `index.html` regel 290: de huidige `maakKey` functie (ECDSA P-256)
- `index.html` regel 291: de huidige `backup` functie (onversleuteld base64)
- `verslagen/f2-2-opslag.md`: de versleutelde opslagmodule

## Wat moet gebeuren

1. De bestaande sleutelgeneratie (`maakKey`) blijft werken. De sleutel wordt al versleuteld opgeslagen via taak 2.
2. De reservekopiefunctie (`backup`) maakt een versleuteld bestand. Gebruik AES-GCM met een nieuw sleutel, afgeleid uit een aparte reservewachtzin (PBKDF2-SHA256, 600.000 iteraties, eigen zout).
3. Op het reservekopiescherm vraagt de app de gebruiker een reservewachtzin (minstens 12 tekens) en toont daarna de versleutelde reservekopie als downloadbaar bestand.
4. Op het herstelscherm kan de gebruiker een versleuteld reservekopiebestand kiezen en de bijbehorende wachtzin invoeren. Bij succes wordt de toestand hersteld.
5. De teksten voor reservekopie en herstel zijn beschikbaar in NL en EN.

## Wat mag

- De `backup` functie aanpassen zodat deze een versleuteld bestand maakt
- Een apart invoerveld voor de reservewachtzin toevoegen op het kopieerscherm
- Een bestandskiezer toevoegen op het herstelscherm
- De reservekopie als `.tafel`-bestand aanbieden (binair of base64)
- De bestaande ECDSA-sleutelgeneratie behouden

## Wat niet mag

- De reservekopie onversleuteld maken
- De reservewachtzin bewaren
- Externe bronnen of CDN
- Netwerkverkeer
- Eigen cryptografie schrijven: alleen Web Crypto

## Klaar als

1. De sleutel overleeft herladen (al werkend via taak 2)
2. De reservekopie is versleuteld; zonder de reservewachtzin is de inhoud onleesbaar
3. Terugzetten in een schone browser met het bestand en de juiste wachtzin werkt
4. De sleutel staat nooit onversleuteld op schijf (ook niet in de reservekopie)
5. Geen consolefouten in Chrome of Safari

## Oplevering

Commit op je branch. Schrijf `verslagen/f2-3-wallet.md` met:
- Wat je hebt gedaan
- Hoe de reservekopie versleuteld wordt
- Hoe herstel werkt
