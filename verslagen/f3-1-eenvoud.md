# F3-1 — Eenvoud

Gebouwd op branch `codex/f3-eenvoud`, voor beoordeling en samenvoegen door de dirigent. Niet gepusht.

## Uitgevoerd

- `index.html`: Systemplot met Welkom, Jij, Thuis, Maak groep, Groep en Instellingen. Vanuit Welkom maak je in vier schermen een groep: Jij → Thuis → Maak groep → Groep.
- Alle voorbeeldgroepen, instaan, nagespeelde stappen, SimpleX, betalen, berichten, proefmeldingen en onderste tabbladen verwijderd, inclusief de bijbehorende code en teksten.
- Sober opgemaakte kaarten voor meerdere eigen groepen; groepsscherm met naam, emoji en ledenplaceholder. Mascotte is een neutrale placeholder.
- Scan en Nodig uit bewust verborgen tot taak 2: geen dode knoppen en geen QR-route in deze taak. De vertalingen staan alvast klaar.
- Volledige taalstructuur `L.nl` / `L.en`, toestelvoorkeur bij eerste start, taalwisseling, letterlijke opdrachtteksten, vier uitlegpunten en grenzen onder de uitleg.
- De verplichte hulptekst noemt acht tekens. De technische eis blijft twaalf; een aanvullende vertaalde zin maakt dat expliciet. De browser en de code bewaken twaalf tekens.
- Versleutelde localStorage onder `tafel-opslag-2`, PBKDF2/AES-GCM, kringsleutels, sleutelpaar en vingerafdruk behouden. Geen leesbare identiteit of groepsnamen in de opslag.
- Slot bij herladen, reservekopie downloaden, terugzetten en alles wissen met bevestiging behouden. Oude proefopslag wordt na ontgrendelen herkend; wissen vraagt bevestiging en er is geen migratie. Nieuwe reservekopieën bevatten alleen de nieuwe, vereenvoudigde toestand. Oude reservekopieën worden afgewezen.
- `manifest.json`: naam en korte naam Systemplot. `sw.js`: cacheversie 6 zodat de gewijzigde app als update beschikbaar komt. Het bestaande interne cacheprefix en bestandsnamen van iconen blijven compatibel.
- `README.md`: actuele werking en lokale verificatie. `plan/fase-3.md` en `HANDOFF.md`: taakstatus en overdracht bijgewerkt.
- `testen/f3-1-eenvoud.cjs`: herhaalbare browsercontrole. Geen bibliotheken of lettertypen toegevoegd.

## UX-probleem

De oude proef vroeg om groepskeuze, instaan en nagespeelde gebeurtenissen. De nieuwe route begint met je eigen identiteit en een lege lijst, en laat je direct een eigen groep maken. Instellingen staan rechtstreeks op Thuis; nergens staan berichten of betaalopties.

## Getest

Headless Google Chrome via de bestaande Puppeteer-installatie, voor alle vier combinaties van NL/EN en 390 × 844 / 1280 × 900:

- Welkom → Jij → lege Thuis → eerste groep; daarna tweede groep.
- Naam met `<img src=x onerror=alert(1)>` verschijnt als tekst, zonder HTML-element.
- Identiteit staat niet leesbaar in de opgeslagen kluis.
- Herladen toont het slot. Verkeerde code opent niets; juiste code herstelt beide groepen.
- Reservekopie maken, alles wissen met bevestiging, nieuwe lokale toegangscode kiezen en reservekopie terugzetten herstelt beide groepen.
- Geen horizontale overloop in de gecontroleerde schermen Welkom, Thuis, Groep en Instellingen.
- Geen consolefouten of onbehandelde paginafouten tijdens de hele route.

Een eerste test wachtte bij herstel op een knop die ook op het herstelscherm bestaat; die testfout is gecorrigeerd voordat de vier combinaties opnieuw slaagden. Bij visuele inspectie van de mobiele afbeelding bleek de kop Thuis af te breken door de breedte van de instellingenknop. De kopregel is gecorrigeerd en de suite is daarna opnieuw uitgevoerd.

Ook gecontroleerd: gelijke taalsleutels zonder lege vertalingen, JavaScript-syntaxis en `git diff --check`.

Niet getest: echte telefoons, offline vliegtuigstand en de updatewisseling tussen twee releases. Camera, QR, terugcode, auto-lock, installatieroute en feestvormgeving horen bij volgende taken.

## Lokaal verifiëren

Start `python3 -m http.server 8000` vanuit de repo en open `http://localhost:8000`. Volg de stappen in README.md. Voor de automatische controle is Puppeteer nodig buiten de app:

```sh
SYSTEMPLOT_PUPPETEER=/pad/naar/node_modules/puppeteer \
CHROME_PATH='/pad/naar/chrome' \
node testen/f3-1-eenvoud.cjs
```

De test gebruikt geïsoleerde browsercontexten en schrijft uitsluitend synthetische testbestanden en afbeeldingen naar `/tmp`. Er is geen bouwstap en geen push nodig voor lokale verificatie.
