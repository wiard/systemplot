# Opdracht: Versleutelde opslag

**Taak 2 van plan fase-2.md. Bouwer: Codex.**

## Doel

De opslagmodule versleutelt alle gegevens met AES-GCM. De sleutel komt uit een wachtzin van de gebruiker (PBKDF2-SHA256, minstens 600.000 rondes, eigen zout per gebruiker). Zonder wachtzin is de opslag onleesbaar. "Alles wissen" blijft werken. Oude proefgegevens mogen weg.

## Bronnen

- `index.html` regel 213-217: de huidige `store` module
- `verslagen/f2-1-nulmeting.md`: Web Crypto werkt overal

## Wat mag

- De `store` module aanpassen zodat opslaan en ophalen via AES-GCM gaat
- Een scherm toevoegen waar de gebruiker een wachtzin invoert (minstens 12 tekens)
- PBKDF2-SHA256 met minstens 600.000 iteraties en 32-byte zout
- Het zout onversleuteld bewaren in localStorage (het beschermt de wachtzin, niet de gegevens)
- De versleutelde gegevens als base64 bewaren in localStorage

## Wat niet mag

- De wachtzin bewaren (ook niet gehashd)
- Een CDN of externe bron gebruiken
- Netwerkverkeer
- Bestanden buiten `index.html` behalve fonts en `lib/`
- Eigen cryptografie schrijven: alleen Web Crypto

## Klaar als

1. In localStorage staat alleen versleutelde tekst (en het zout)
2. Een verkeerde wachtzin geeft niets prijs (de app toont een foutmelding)
3. Met de juiste wachtzin werkt alles zoals voorheen
4. "Alles wissen" werkt
5. Geen consolefouten in Chrome of Safari

## Oplevering

Commit op je branch. Schrijf `verslagen/f2-2-opslag.md` met:
- Wat je hebt gedaan
- Hoe de wachtzin naar de sleutel komt
- Wat er in localStorage staat
