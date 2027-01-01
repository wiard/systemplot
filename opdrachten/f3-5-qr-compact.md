# Opdracht F3-5: QR compacter

## Doel

De QR-code is nu ~637 tekens en op afstand slecht scanbaar. Maak hem ~300 tekens, zodat hij met minder modules uitkomt en makkelijker te scannen is.

## Wat mag

- Korte veldnamen (één of twee letters)
- Binair formaat met MessagePack of eigen structuur
- Base64url van binaire data in plaats van JSON in base64
- Verwijder onnodige velden (v:1 kan weg als er maar één versie is)

## Wat niet mag

- Beveiliging verminderen
- Controles weglaten (verlopen, verkeerde groep, ongeldig lid)
- Externe bibliotheken toevoegen (alleen wat al in lib/ staat)

## Structuur nu

Invite: `https://systemplot.com/#i=<base64url(JSON)>`
```json
{v:1, gid, exp, n, host:{id, alias, sym}, kring:{naam, sym, afspraak:{...}}}
```

Return: `https://systemplot.com/#r=<base64url(JSON)>`
```json
{v:1, gid, iv:<base64>, data:<base64>}
```

## Mogelijke aanpak

1. Pak alle velden in een vaste volgorde binair: type(1) + gid(12) + exp(6) + n(12) + hostId(8) + aliasLen(1) + alias + symLen(1) + sym + kringData
2. Of: korte veldnamen + JSON (minder winst, maar eenvoudiger)
3. Of: MessagePack als die al beschikbaar is

## Extra taak: camera en scantip

1. Vraag de camera om `{ video: { width: { ideal: 1280 }, height: { ideal: 720 } } }` of vergelijkbaar
2. Voeg op het scanscherm een tip toe: "Houd de code groot in beeld" / "Fill the screen with the code"

## Klaar als

- QR-URL is korter dan 350 tekens voor een typische uitnodiging
- Alle bestaande tests slagen na aanpassing van de test-helpers
- Camera vraagt 1280x720 als voorkeur
- Scantip is zichtbaar in NL en EN

## Oplevering

Commit op `codex/f3-qr`, push niet, schrijf `verslagen/f3-5-qr-compact.md`.
