# Opdracht: Systemplot slank — scanner en geheim bericht

## Doel

Vereenvoudig de app volgens besluit 27 en 28. Behoud groepen, zes stoelen, versleutelde opslag, reservekopie, offline, NL/EN en de feestelijke vormgeving. Bestaande groepen en kerfstokregels blijven werken.

## Bronnen

- `BESLUITEN.md`: besluit 27-28, wijzigingen aan 24-25
- `index.html`: huidige code (versie 30)
- `testen/*.cjs`: bestaande tests

## Wat wijzigt

### 1. Startscherm (camera eerst)

Het startscherm opent in de camera (scanner). Daaronder twee knoppen:
- "Laat zien"
- "Open bericht"

"Mijn tafels" is een kleine knop die naar het huidige home-scherm leidt.

De scanner herkent zelf het soort code: uitnodiging, boeking of bijwerken. Geen menu.

### 2. Meedoen (één scan)

- Wie een uitnodiging scant, is direct binnen.
- De terugcode vervalt. Na scannen is je naam zichtbaar in de groep van de uitnodiger zodra die de app ververst of jouw boeking-QR scant.
- De uitnodiger krijgt de naam van de ander mee in de eerste boeking-QR die de ander toont.

### 3. Boeken via QR

#### Formulier

Op het Kerfstok-tabblad (nu het enige tabblad, want Huishoudboekje verdwijnt):
- Soort: uitgave, schuld, borg, verrekend (dropdown of knoppen)
- Bedrag (verplicht)
- Eenheid (vrij veld, standaard EUR)
- Categorie: geld, eten, water, brandstof, overig (voor uitgave)
- Gedeeld met (voor uitgave)
- Notitie

#### QR-structuur (compacte boeking)

De boeking-QR bevat:
- Groep-id (16 bytes, in URL)
- Boekingsregel versleuteld met groepssleutel (AES-GCM)
- Publieke sleutel van wie boekt (33 bytes compressed of 65 uncompressed)
- ECDSA-handtekening van de regel

De QR is korter dan 600 tekens base64url. Geen 2048-byte-envelop.

URL-vorm: `https://systemplot.com/#b=<base64url>`

Wie scant, neemt de boeking over. Geen apart bevestigen meer.

#### Bijwerken

"Laat zien" in een groep toont de ontbrekende boekingen als reeks kleine QR's die automatisch wisselen (3-4 seconden per QR). De scanner verzamelt ze, negeert dubbele en toont "3 van 7" totdat alles binnen is.

"Laat zien" buiten een groep vraagt eerst welke tafel.

### 4. Geheim bericht

#### Schrijven

In een groep: "Geheim bericht" met drie soorten:
- **Bericht**: vrije tekst (max 500 tekens)
- **Afspraak**: tijd en plek
- **Code rood**: één tik

Wat "code rood" betekent, stelt de groep aan tafel in; de app bewaart die tekst bij de groep en toont hem bij ontvangst.

Het bericht bevat de codenaam van de afzender ("Van Zeewind").

#### Versturen

- "Verstuur via…" (deelmenu) en "Kopieer"
- Alleen de versleutelde tekst in de vaste envelop (2048 bytes)
- Geen link, geen "systemplot.com"
- Tekst: "Alleen jullie tafel kan dit lezen."

#### Openen

"Open bericht" leest bij de tik het klembord (met de toestemmingsvraag van de telefoon); lukt dat niet, dan een tekstvak. De app probeert de sleutels van alle eigen groepen.

Niet van jou: "Dit bericht is niet voor jouw tafels."

Berichten worden niet bewaard.

## Wat eruit gaat

1. Tabblad "Huishoudboekje" (wordt het veld categorie op Kerfstok)
2. Het bevestigingsrondje (scannen van boeking = bevestigen)
3. Kerfstokregels plakken (gaat via QR)
4. De envelop van 2048 bytes voor boekingen (alleen voor berichten)
5. De aparte sleutelscan en de melding "Scan elkaar één keer" (sleutel zit in boeking)
6. De terugcode (na meedoen geen QR meer nodig)
7. Het aparte afspraakbriefje (wordt onderdeel van geheim bericht)
8. Het scherm "Lees iets geheims" (wordt "Open bericht" op startscherm)

## Wat blijft

- Groepen maken en leden
- Zes stoelen per groep
- Kerfstok: uitgave, schuld, borg, tegenboeking
- Saldi en eindafrekening
- Versleutelde opslag met wachtzin
- Reservekopie maken en herstellen
- Offline werking (service worker)
- NL/EN
- Feestelijke vormgeving (mascot, confetti, photostrip)
- Stickerboek

## Nieuwe functies

### encodeBookQR(regel)

Retourneert een compacte QR-URL voor één boekingsregel:
- Groep-id in URL
- AES-GCM-versleutelde regel (zonder padding tot 2048)
- Publieke sleutel (compressed)
- ECDSA-handtekening

Totaal onder 600 tekens.

### decodeBookQR(url)

Decodeert de QR, valideert handtekening, retourneert de regel.

### syncQRs(entries)

Genereert een array van QR-URLs voor ontbrekende boekingen. Elke QR bevat één of enkele regels, passend in een scanbare QR.

### codeRedText

Nieuw veld in groepsgegevens: de tekst die "code rood" betekent.

## Schermflow (nieuw)

```
start (scanner)
  ├─ scan uitnodiging → joined → group
  ├─ scan boeking → toast "Bewaard" (blijf in scanner)
  ├─ scan bijwerk-reeks → toast "3/7" → na compleet: toast "Bijgewerkt"
  ├─ "Laat zien" → showWhat (welke tafel?) → showQRs (reeks)
  ├─ "Open bericht" → readMessage (clipboard of tekstvak)
  └─ "Mijn tafels" → home
        ├─ group → ledger (alleen Kerfstok)
        │     ├─ "Boek" → book (formulier) → showQR (de ene QR)
        │     ├─ "Bijwerken" → showQRs
        │     └─ "Geheim bericht" → secretMessage
        └─ settings
```

## Tests (drie leden in aparte browsers)

1. App opent in de scanner met twee knoppen.
2. Meedoen met één scan, zonder terugcode.
3. Boeking als QR is kleiner dan 600 tekens en wordt gescand.
4. Na scannen staat de boeking bij beide; saldi kloppen.
5. Boeking met ongeldige handtekening wordt geweigerd.
6. Bijwerken met 7 boekingen via de reeks QR's lukt volledig.
7. Borg, verrekend en eenheden werken zoals in versie 30.
8. Bericht, afspraak en code rood: versturen, openen, juiste groep, codenaam zichtbaar, code-rood-tekst getoond.
9. Bericht bevat geen link en geen "systemplot"; vaste lengte.
10. Bericht van een vreemde groep: nette melding.
11. Bestaande groepen en kerfstokregels uit versie 30 blijven.
12. Alle overige tests bijgewerkt en groen; NL/EN, 390/1280 px.

## Niet doen

- Niets pushen
- Geen sleutels, reservekopieën of gegevens van testers in de repo
- Geen nieuwe features buiten deze opdracht
- Geen eigen cryptografie

## Oplevering

1. Alle wijzigingen in `index.html` en eventueel `sw.js`
2. Tests bijgewerkt in `testen/`
3. VERSION in code omhoog (31)
4. Cache-versie in sw.js omhoog
5. Verslag in `verslagen/systemplot-slank.md`

## Klaar als

- Alle 12 tests slagen
- Bestaande groepen en kerfstokregels blijven werken
- Geen consolefouten op 390×844 en 1280×900
- NL/EN beide compleet
- Geen "systemplot" of link in geëxporteerde berichten
