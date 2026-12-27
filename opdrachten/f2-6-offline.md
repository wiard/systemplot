# Opdracht: Offline

**Taak 6 van plan fase-2.md. Bouwer: Codex.**

## Doel

Service worker en manifest, zodat Tafel na het eerste bezoek volledig offline werkt en op het beginscherm gezet kan worden. Een nieuwe versie wordt pas actief na bevestiging door de gebruiker.

## Bronnen

- `index.html`: de huidige app
- `lib/`: QR-bibliotheken (moeten ook gecached worden)
- `fonts/`: lettertypen (moeten ook gecached worden)

## Wat mag

- Een `sw.js` service worker maken die index.html, fonts/* en lib/* cached
- Een `manifest.json` maken met naam, kleuren en iconen
- In index.html de service worker registreren en het manifest linken
- Een melding tonen als er een nieuwe versie klaarstaat, met een knop om te verversen
- Iconen maken in `icons/` (eenvoudige PNG's met het Tafel-logo)

## Wat niet mag

- De app automatisch verversen zonder bevestiging
- Een CDN of externe bron gebruiken
- Netwerkverkeer na de eerste keer laden (behalve bij update-check)
- Navigatieverzoeken naar andere domeinen cachen

## Klaar als

1. Met netwerk uit opent en werkt de app volledig
2. De app kan op het beginscherm gezet worden (Add to Home Screen)
3. Een nieuwe versie vraagt eerst toestemming voordat die actief wordt
4. De service worker cached index.html, fonts/*, lib/*
5. Geen consolefouten

## Oplevering

Commit op je branch. Schrijf `verslagen/f2-6-offline.md` met:
- Welke bestanden je hebt gemaakt
- Hoe de cache werkt
- Hoe de update-melding werkt
