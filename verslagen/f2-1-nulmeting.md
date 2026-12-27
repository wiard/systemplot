# Nulmeting fase 2

Verslag taak 1, 27 december 2026.

## Web Crypto ondersteuning

### AES-GCM en PBKDF2

Volledig ondersteund in alle relevante browsers sinds jaren. Geen beperkingen.

### Ed25519

| Browser | Versie | Ondersteuning |
|---|---|---|
| Chrome desktop | 137+ | werkt |
| Chrome Android | 154+ | werkt |
| Safari desktop | 17+ | werkt |
| Safari iOS | 17+ | werkt |
| Firefox desktop | 129+ | werkt |
| Firefox Android | 157+ | werkt |

Beperking: iOS 14-16 mist ondersteuning. Android 7 en ouder (WebView < 137) ook.

Bron: caniuse.com/mdn-api_subtlecrypto_sign_ed25519

### X25519

| Browser | Versie | Ondersteuning |
|---|---|---|
| Chrome desktop | 133+ | werkt |
| Chrome Android | 157+ | werkt |
| Safari desktop | 17+ | werkt |
| Safari iOS | 17+ | werkt |
| Firefox desktop | 130+ | werkt |
| Firefox Android | 160+ | werkt |

Dezelfde beperking als Ed25519 voor oudere iOS en Android.

Bron: caniuse.com/mdn-api_subtlecrypto_importkey_x25519

### Conclusie cryptografie

Ed25519 (handtekeningen) en X25519 (sleuteluitwisseling) werken in Safari iOS 17+ en Chrome Android 154+. Voor oudere toestellen is een fallback nodig. De bibliotheek @noble/curves biedt die fallback zonder CDN, met goede reputatie en audit. PBKDF2 en AES-GCM werken overal.

## SimpleX groepsuitnodigingen

### Linkformaat

Korte groepslink: `https://smp12.simplex.im/g#<sleutel>`
Voorbeeld: `https://smp10.simplex.im/g#X41jZOkseJ_YUMBnASTUygUSnb06dJGYdz0NfBYv3g8`

Andere typen:
- Kanaal: `/c#<sleutel>`
- Contactadres: `/a#<sleutel>`

Lange uitnodiging: `https://simplex.chat/invitation#/?v=2-4&smp=smp%3A%2F%2F...`

### Werking

SimpleX-groepen zijn gedecentraliseerd, zonder globale groeps-ID. Een nieuw lid wordt door de uitnodiger aan alle bestaande leden voorgesteld. De link opent in de SimpleX-app als die is geinstalleerd.

Bron: simplex.chat/docs/guide/making-connections.html, github.com/simplex-chat/simplex-chat/blob/stable/docs/guide/secret-groups.md

### Tonen in webpagina

Een webpagina kan de link tonen als gewone link of als QR-code. De gebruiker opent die met de SimpleX-app. Er is geen web-interface voor SimpleX; de link moet in de app geopend worden.

## QR-bibliotheken

### Scannen

**html5-qrcode** (npm: html5-qrcode)
- Lichtgewicht wrapper rond camera-API's
- Geen server nodig, verwerking in browser
- Werkt in Safari iOS, Chrome Android, desktop
- Licentie: Apache 2.0
- Bron: github.com/mebjas/html5-qrcode

**jsQR**
- Puur JavaScript, geen afhankelijkheden
- Kan met getUserMedia en canvas
- Licentie: Apache 2.0
- Bron: github.com/cozmo/jsQR

### Genereren

**qrcode-generator** (npm: qrcode-generator)
- Lichtgewicht, geen afhankelijkheden
- Maakt canvas of dataURL
- Licentie: MIT
- Bron: github.com/kazuhikoarase/qrcode-generator

### Aanbeveling

Gebruik **jsQR** voor scannen en **qrcode-generator** voor maken. Beide zijn klein, zonder CDN, en goed onderzocht. Download de bestanden en zet ze in `lib/` met licentiebestand.

## Samenvatting per functie

| Functie | Status | Opmerking |
|---|---|---|
| AES-GCM | werkt | geen beperking |
| PBKDF2-SHA256 | werkt | geen beperking |
| Ed25519 (Web Crypto) | werkt | iOS 17+, Chrome Android 154+ |
| X25519 (Web Crypto) | werkt | iOS 17+, Chrome Android 157+ |
| Fallback Ed25519/X25519 | werkt | @noble/curves, lokaal, geaudit |
| SimpleX-link tonen | werkt | gewone link of QR naar app |
| QR maken | werkt | qrcode-generator, lokaal |
| QR scannen | werkt | jsQR of html5-qrcode, lokaal |
