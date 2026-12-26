# Taak 8: Uitnodiging en Signal

Uitgevoerd op de huidige branch `codex/uitnodiging`.

## Bestanden en implementatie

- `index.html`: optioneel Signal-groepslinkveld bij een eigen groep. Lege invoer mag; andere invoer moet na trimmen beginnen met `https://signal.group/`. Ongeldige invoer toont een fout en verhindert opslaan van de groep. Geldige invoer staat in `st.eigen.signal`.
- `index.html`: delen kopieert een link met `#data=<base64url JSON>&h=<hex SHA-256>`. De vaste veldvolgorde is `code`, `groep`, `naam`, `sym`, `signal`. WebCrypto berekent de hash. Unicode blijft behouden. Persoonlijke berichtjes staan buiten de link.
- `index.html`: bij openen en bij een gewijzigde URL-fragmentwaarde worden structuur, velden en hash gecontroleerd voordat uitnodigingsgegevens de toestand wijzigen. Ongeldige gegevens tonen **Deze uitnodiging is gewijzigd**. Geldige links openen het bestaande codescherm; doorgaan selecteert de meegegeven groep. Eigen groepen krijgen in de uitnodiging een apart id zodat zij de eigen groep van de ontvanger niet overschrijven. De handmatige proefcoderoute blijft Zeezwemmers gebruiken.
- `HANDOFF.md` en `plan/fase-1.md`: uitvoering en verificatiestatus vastgelegd.
- `verslagen/8-uitnodiging.md`: dit verslag.

De betalingslogica is ongewijzigd: geen walletkoppeling, adresopslag of automatische overboeking. Geen bibliotheken of serververzoeken toegevoegd.

## UX

Een oprichter kan een Signal-groepslink meegeven en krijgt direct feedback bij ongeldige invoer. De ontvanger komt via een uitnodigingslink bij de bedoelde groep, met behoud van de bestaande aanmeldstappen. Een beschadigde of gewijzigde uitnodiging wordt niet toegepast.

## Uitgevoerde controle

Geslaagd met het echte appscript in Node `vm`, een nagebootste DOM/opslag/klembord en echte WebCrypto:

- Signal-link accepteren, lege invoer accepteren, WhatsApp-link weigeren zonder groep op te slaan.
- Link genereren en teruglezen met accenten en emoji.
- Uitgenodigde eigen groep selecteren zonder eigen groeps-id te gebruiken.
- Gewijzigde hash, ongeldige base64/JSON en dubbele datavelden weigeren zonder toestand te wijzigen.
- Hoofdroute: proefcode, groep, schuilnaam, sleutel, reservekopiescherm, afspraak, wachten en toelating.
- Uitnodigingen maken en link naar klembord kopiëren.
- Zoekcontrole op het JavaScript: alleen de toegestane `https://signal.group/`-strings; geen `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon` of dynamische imports.
- `git diff --check`.

Geen echte browser- of visuele controle uitgevoerd. Een onafhankelijke review staat nog open.

## Grenzen

Een losse SHA-256-hash is geen handtekening: iemand kan gegevens aanpassen en zelf een nieuwe hash berekenen. De controle bewijst geen afzender en voorkomt geen hergebruik. De uitnodiging is nog steeds onderdeel van de lokale proef, zonder echte uitwisseling van lidmaatschap tussen toestellen. WebCrypto vereist een geschikte browsercontext, doorgaans HTTPS of localhost.

## Lokaal verifiëren

1. Start `python3 -m http.server` en open `http://localhost:8000`.
2. Begin een eigen groep. Probeer een WhatsApp-link: de groep wordt niet toegevoegd. Gebruik daarna een Signal-groepslink of laat het veld leeg.
3. Rond aanmelden af, maak uitnodigingen en kopieer een uitnodiging. Open de link in een ander browserprofiel. Controleer code en groepsnaam en rond de aanmeldroute af.
4. Wijzig één teken achter `h=` en open opnieuw. Controleer de melding **Deze uitnodiging is gewijzigd** en dat geen uitnodiging wordt toegepast.
5. Doorloop ook de gewone proefcoderoute. Controleer op mobiel en desktop de weergave, console en het netwerkpaneel: alleen lokale pagina en lettertypen worden geladen.
