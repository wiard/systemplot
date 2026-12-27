# Verslag: versleutelde opslag

27 december 2026. Branch: `codex/f2-opslag`.

## Gewijzigde bestanden

- `index.html`: versleutelde opslag en wachtzinscherm.
- `verslagen/f2-2-opslag.md`: dit verslag.

## Wat is gedaan

De volledige app-toestand wordt vóór iedere opslag met AES-256-GCM via Web Crypto versleuteld. Het eerste scherm vraagt een wachtzin van minstens 12 tekens en een bevestiging daarvan. Na herladen blijft de app gesloten totdat de juiste wachtzin is ingevoerd. De teksten zijn beschikbaar in Nederlands en Engels.

Een verkeerde wachtzin opent geen app-schermen en verandert de opgeslagen gegevens niet. De gebruiker krijgt een foutmelding. Ook ontbrekende Web Crypto-ondersteuning en opslagfouten worden zichtbaar gemeld. De wachtzinvelden verdwijnen uit het scherm zodra de sleutelafleiding begint.

Opslagacties worden op volgorde uitgevoerd, met een momentopname van de toestand. Wissen maakt alle eerder ingeplande opslagacties ongeldig, zodat een nog lopende encryptie geen gewiste gegevens terugplaatst. De bestaande wisroutes in het tabblad Ik blijven werken. Ook vanaf het gesloten wachtzinscherm kan de gebruiker na bevestiging alles wissen, zonder de wachtzin te kennen. Daarna kan een nieuwe opslag met een nieuwe wachtzin worden gemaakt.

De oude leesbare proefopslag `tafel-proef-1` wordt verwijderd bij openen. Er wordt geen migratie aangeboden, zoals de opdracht toestaat. Opslag van andere apps op dezelfde origin wordt niet gewist.

Een ingebouwd SVG-favicon voorkomt het automatische verzoek naar een ontbrekend `favicon.ico` en de bijbehorende 404-consolemelding. Er zijn geen externe bronnen of bibliotheken toegevoegd.

Dit lost het UX-probleem op dat de gegevens direct leesbaar waren na openen van de app of inspectie van de browseropslag. Het wachtzinscherm legt uit dat Tafel de wachtzin niet bewaart of kan herstellen.

## Van wachtzin naar sleutel

1. De ingevoerde wachtzin wordt als UTF-8 omgezet en als PBKDF2-basismateriaal geïmporteerd in Web Crypto.
2. Per nieuwe lokale opslag genereert `crypto.getRandomValues` een willekeurig zout van 32 bytes. Dit zout blijft bij die opslag horen en wordt opnieuw gebruikt bij ontgrendelen.
3. `crypto.subtle.deriveKey` gebruikt PBKDF2 met SHA-256 en 600.000 iteraties om een AES-GCM-sleutel van 256 bits af te leiden.
4. De afgeleide sleutel is niet exporteerbaar en blijft alleen als `CryptoKey` in het werkgeheugen. De app bewaart de wachtzin niet, ook niet als hash.
5. Iedere opslagactie gebruikt een nieuw willekeurig IV van 12 bytes. AES-GCM gebruikt de standaard authenticatietag van 128 bits. Web Crypto voegt deze tag toe aan de versleutelde uitvoer.

Na wissen worden ook de actieve sleutelreferentie en het zout uit de sessietoestand verwijderd. Na herladen moet de sleutel opnieuw worden afgeleid.

## Wat staat in localStorage

Tafel schrijft één sleutel: `tafel-opslag-2`. De waarde is een JSON-pakket met precies drie velden:

| Veld | Inhoud |
|---|---|
| `zout` | Base64 van het onversleutelde zout van 32 bytes |
| `iv` | Base64 van het onversleutelde IV van 12 bytes |
| `data` | Base64 van de versleutelde volledige app-toestand, inclusief de GCM-authenticatietag |

Schuilnaam, privésleutel, berichten, kringen, taal en navigatietoestand staan uitsluitend binnen `data`. Er wordt geen afzonderlijke wachtzincontrole of wachtzin-hash bewaard. Het IV en het zout zijn nodig om de gegevens met de juiste wachtzin te openen en hoeven niet geheim te zijn.

Na Alles wissen staan er geen Tafel-opslagsleutels meer. Het nieuwe wachtzinscherm slaat zelf niets op voordat een nieuwe wachtzin is ingesteld.

## Uitgevoerde controles

Automatisch getest met de lokaal geïnstalleerde Google Chrome via Puppeteer, op `http://127.0.0.1:8022`, met vensters van 390 × 844 en 1280 × 900:

- Wachtzinbevestiging: verschillende wachtzinnen geven een fout en maken geen opslag aan.
- Nieuwe opslag bevat uitsluitend de drie genoemde velden; zout en IV hebben de voorgeschreven lengte.
- Hoofdroute: groep kiezen, schuilnaam en sleutel maken, reservekopiescherm, afspraak, proef-toelating, bericht versturen en profiel openen.
- Schuilnaam, wachtzin en bericht staan niet leesbaar in de opgeslagen waarde.
- De opgeslagen eigen proefgegevens zijn afzonderlijk teruggelezen met Web Crypto en PBKDF2-SHA256/600.000/AES-256-GCM; schuilnaam, privésleutel en bericht kwamen overeen.
- Herladen toont het slot. Een verkeerde wachtzin geeft een fout, toont geen berichten en laat de opgeslagen waarde ongewijzigd. De juiste wachtzin herstelt het bericht en de schuilnaam.
- Beide bestaande wisroutes in Ik, wissen vanaf het slot en opnieuw beginnen met een nieuw zout werken.
- Wissen tijdens kunstmatig vertraagde encryptie laat ook na afronding geen opslag achter.
- Een opslagsleutel van een andere app blijft behouden; de oude leesbare proefopslag wordt verwijderd.
- Geblokkeerd schrijven geeft een zichtbare fout en opent de app niet.
- Geen horizontale overflow in de gecontroleerde desktopweergave.
- Geen JavaScript- of consolefouten. Geen externe HTTP-verzoeken; alleen de lokale pagina en lokale fonts werden geladen.
- `git diff --check` is schoon.

Safari is niet getest: Safari WebDriver weigert een sessie omdat ‘Allow remote automation’ in Safari-instellingen uitstaat. De eis van een foutloze Safari-console moet daarom nog handmatig worden gecontroleerd. De browserinstellingen zijn niet aangepast.

## Lokaal verifiëren

1. Start in de repository `python3 -m http.server 8000 --bind 127.0.0.1` en open `http://127.0.0.1:8000` in Chrome of Safari.
2. Stel een wachtzin van minstens 12 tekens in en bevestig die. Doorloop de proef tot in de kring en stuur een herkenbaar proefbericht.
3. Inspecteer localStorage: onder `tafel-opslag-2` staan alleen `zout`, `iv` en `data`; de schuilnaam en het bericht zijn niet leesbaar.
4. Herlaad. Probeer eerst een verkeerde wachtzin: een foutmelding en geen toegang. Gebruik daarna de juiste wachtzin: de toestand en het bericht keren terug.
5. Controleer Alles wissen vanuit Ik en, na opnieuw instellen en herladen, vanaf het slot. De Tafel-opslag verdwijnt en het scherm voor een nieuwe wachtzin verschijnt.
6. Controleer de console op fouten en het netwerkpaneel op nieuwe verzoeken tijdens gebruik na laden.

## Afbakening

Deze taak beschermt localStorage. De bestaande reservekopie in het kopieerscherm is nog leesbare base64; de versleutelde reservekopie hoort bij taak 3. De overige bestaande proeffuncties en proefgegevens zijn behouden. Er is niet gepusht en er zijn geen andere taken uitgevoerd.
