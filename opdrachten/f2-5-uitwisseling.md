# Opdracht: Uitwisseling aan tafel

**Taak 5 van plan fase-2.md. Bouwer: Codex.**

## Doel

Een lid draagt een kring over aan een nieuwe telefoon via een QR-code, rechtstreeks en zonder internet. De QR-code bevat geen leesbare groepsnaam of schuilnaam en is kort geldig. Dit vervangt de bestaande proeflinks.

## Bronnen

- `lib/qrcode.js`: QR-code maken (qrcode-generator, MIT)
- `lib/jsQR.js`: QR-code scannen (jsQR, Apache 2.0)
- `verslagen/f2-1-nulmeting.md`: bibliotheken gekozen, Web Crypto beschikbaar
- `verslagen/f2-4-kring.md`: kringsleutel en versleutelde kringgegevens

## Wat moet gebeuren

1. Vervang de bestaande proeflinks door een QR-code overdracht.
2. De overdrachts-QR bevat de versleutelde kringgegevens en kringsleutel. De versleuteling gebruikt een kort geldig wachtwoord of sleutel die mondeling wordt gedeeld.
3. De ontvanger scant de QR, voert het wachtwoord in en krijgt de kring.
4. De QR-code is kort geldig (bijvoorbeeld 2 minuten) en bevat geen leesbare groepsnaam of schuilnaam.
5. Er is geen netwerkverkeer tijdens de overdracht.
6. Teksten beschikbaar in NL en EN.

## Wat mag

- De QR-bibliotheken uit `lib/` gebruiken
- Een korte verlooptijd aan de QR-code toevoegen
- Een wachtwoord/PIN tonen dat mondeling wordt gedeeld
- De kringsleutel versleuteld in de QR opnemen
- De bestaande proeflink-route verwijderen of vervangen

## Wat niet mag

- Leesbare groepsnaam of schuilnaam in de QR
- Netwerkverkeer tijdens overdracht
- Externe bronnen of CDN
- Eigen cryptografie schrijven: alleen Web Crypto

## Klaar als

1. Twee browsers delen via QR dezelfde kring (scannen en wachtwoord invoeren)
2. Geen netwerkverkeer tijdens de overdracht
3. Een verlopen code werkt niet
4. De QR bevat geen leesbare groepsnaam of schuilnaam
5. Geen consolefouten in Chrome of Safari

## Oplevering

Commit op je branch. Schrijf `verslagen/f2-5-uitwisseling.md` met:
- Wat je hebt gedaan
- Hoe de QR-code is opgebouwd
- Hoe verlooptijd wordt afgedwongen
- Hoe de ontvanger de kring ontvangt
