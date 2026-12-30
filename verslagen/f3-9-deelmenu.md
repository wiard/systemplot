# F3-9: Deelmenu en tekstwijzigingen

Gebouwd op `codex/f3-deelmenu`; niet gepusht.

## Bestanden en uitvoering

- `index.html`: gedeelde renderhelper voor NL/EN-deeluitleg en primaire Verstuur via… / Send via…-knop boven Kopieer bij briefjes en versleutelde boodschappen. Alleen zichtbaar bij een beschikbare `navigator.share`. De klik geeft uitsluitend `{text: versleuteldeTekst}` door. Annuleren blijft stil; overige fouten tonen de bestaande foutmelding. Kopieer blijft beschikbaar.
- `index.html`: `readSecret` vervangt de oude vertaalsleutel `pasteNote` op Thuis en het plakscherm. De bestaande actie heet intern nog `pasteNote`. `alreadyNewer` verschijnt voor oudere afspraakversies vóór de bevestigingsvraag. Nieuwere en conflicterende afspraken behouden hun bestaande bevestiging.
- `sw.js`: cacheversie verhoogd van 18 naar 19.
- `testen/f3-3-telefoon.cjs`: updatefixture en cacheverwachtingen naar 18 → 19.
- `testen/f3-6-camera-only.cjs`: verwachte thuisknoptekst bijgewerkt.
- `testen/f3-7b-briefje.cjs`: oudere afspraak moet zonder dialoog worden afgewezen, met exacte NL/EN-melding en ongewijzigde toestand/opslag.
- `testen/f3-9-deelmenu.cjs`: nieuwe browsercontroles voor beide uitvoerschermen, talen, schermformaten en beschikbaarheid van de deel-API. Controleert exacte tekst, knopvolgorde, gebruikersactivatie, uitsluitend ciphertext in het share-object, geen automatische share-aanroep, annulering, foutmelding, kopiëren en geen extra netwerkverzoeken.
- `HANDOFF.md` en `plan/fase-3.md`: taakstatus opgenomen. Aangeleverde opdracht meegenomen.

## UX-probleem

De gebruiker kan rechtstreeks een app kiezen om de versleutelde tekst te versturen. De uitleg maakt duidelijk dat Systemplot niets zelf verstuurt en dat de ontvanger de tekst plakt. Lees iets geheims past bij zowel briefjes als boodschappen. Bij een verouderde afspraak wordt geen overbodige overnamekeuze meer getoond.

## Lokaal verifiëren

Start `python3 -m http.server 8000` vanuit deze repository. Voer met een bestaande externe Puppeteer-installatie uit:

```sh
export SYSTEMPLOT_URL=http://localhost:8000
export SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer
for testfile in testen/*.cjs; do node "$testfile" || break; done
```

Handmatig: maak een briefje en versleutel een boodschap. Controleer op een browser met Web Share dat Verstuur via… boven Kopieer staat en het systeemdeelmenu opent. Annuleer en controleer dat Kopieer werkt. Zonder Web Share ontbreken de deelknop en de nieuwe uitleg. Lees een ouder afspraakbriefje en controleer dat meteen de nieuwere-afspraakmelding verschijnt.

## Verificatie en beoordeling

De nieuwe deelmenutest slaagt op 390×844 en 1280×900 in NL/EN, met en zonder nagebootste share-API. Mobiel boodschapscherm visueel bekeken; schermafbeeldingen staan buiten de repository in `/tmp/f39-*.png`. Het echte systeemdeelmenu op fysieke telefoons en Safari is niet getest.

Alle tien scripts in `testen/*.cjs` zijn succesvol uitgevoerd (exitcode 0), inclusief onboarding, offline-update, afspraken, feest, compacte QR, cameraflow, ledenverwijdering, briefjes, boodschappen en het nieuwe deelmenu. De eerste volledige run wees nog op oude cacheverwachtingen; die zijn bijgewerkt. Een test gebruikte standaard poort 8012; de resterende tests zijn uitgevoerd met de expliciete server-URL hierboven. De vormgevingscontrole blijft intact doordat de deelhelper buiten het vergeleken mascotteblok staat. `git diff --check` slaagt.

agy heeft de wijziging onafhankelijk **GOEDGEKEURD**; zie `verslagen/f3-9-deelmenu-review.md`. De niet-blokkerende formulering over de knop op Thuis is verduidelijkt in HANDOFF.md.
