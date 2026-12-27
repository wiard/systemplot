# Verslag: uitwisseling aan tafel

27 december 2026. Branch: `codex/f2-uitwisseling`.

## Gewijzigde bestanden en uitvoering

- `index.html`: proeflinks en proefcode-route vervangen door versleutelde QR-overdracht, camera- en afbeeldingsscanner, ontvangstformulier en NL/EN-teksten. De lokale QR-bibliotheken worden bij openen geladen.
- `sw.js`: cacheversie verhoogd van 4 naar 5.
- `plan/fase-2.md`: taak 5 als gebouwd gemarkeerd; review en telefoon-/Safari-controle staan open.
- `HANDOFF.md`: oplevering en resterende controles toegevoegd.
- `verslagen/f2-5-uitwisseling.md`: dit verslag.

Het lid kiest ‘Deel de kring via QR’ en maakt aan tafel een code. De ontvanger kiest ‘Ik heb een uitnodiging’, scant met de camera of kiest een QR-afbeelding, en voert het mondeling gedeelde wachtwoord in. De app verstuurt geen uitnodigingen en registreert geen gever, ontvanger of toelatingsrelatie. Oude leesbare URL-fragmenten worden niet meer verwerkt en bij openen uit de adresbalk verwijderd.

Dit vervangt de onduidelijke proefcode die altijd een voorbeeldkring opende door overdracht van de daadwerkelijke kring, inclusief afspraken en SimpleX-link. De overige voorbeeldroutes blijven bestaan.

## Opbouw van de QR

De QR is JSON, geen URL. De buitenkant bevat `formaat: tafel-qr`, `versie: 1`, `tot` (vervaltijd in milliseconden), `zout`, `iv` en `data`. Zout, IV en ciphertext zijn base64. Er staat geen leesbare kringnaam, schuilnaam, kring-ID of kringsleutel in.

De bestaande Web Crypto-reservefuncties leveren PBKDF2-SHA256 met 600.000 rondes, een nieuw willekeurig zout van 32 bytes en AES-256-GCM met een nieuw willekeurig IV van 12 bytes. Het aparte overdrachtswachtwoord bestaat uit twee willekeurig aangemaakte codes, samen zestien letters/cijfers in vier blokken. Het wachtwoord staat naast de QR op het scherm en wordt mondeling gedeeld; het zit niet in de QR.

De ontcijferde inhoud bevat alleen `{tot, kring}`. `kring` bevat de bestaande `sleutel`, `iv` en `data` uit taak 4. De binnenste ciphertext bevat naam, symbool, afspraken en SimpleX-link. Identiteit, schuilnaam, berichten, planning en lokale kringselecties worden niet meegestuurd.

Genereren gebruikt de lokale `qrcode-generator`, foutcorrectie M. Scannen gebruikt de lokale `jsQR`, via camera en canvas. QR-tekst boven 2.200 tekens wordt geweigerd met een NL/EN-melding om afspraken of de gesprekslink te verkorten; grote kringteksten passen niet in één QR. Er is geen netwerkfallback.

## Verlooptijd

Een nieuwe QR krijgt twee minuten geldigheid. Het scherm verwijdert QR en wachtwoord na afloop. Navigeren naar een ander scherm, kringwissel, wissen en herladen ruimen de tijdelijke overdracht op. Camera-tracks worden gestopt bij navigeren en na geslaagd scannen; ook een laat verleende cameratoestemming wordt opgeruimd.

De ontvanger controleert de buitenste verlooptijd bij scannen en bij ontvangst. Na AES-GCM-ontcijfering moet de binnenste verlooptijd exact gelijk zijn aan de buitenste. De tijd wordt opnieuw gecontroleerd na het lezen van de kring en vlak vóór opslaan. Alleen het buitenste tijdstip veranderen levert daardoor geen geldige ontvangst op.

Dit is lokale handhaving met de toestelklok: beide toestellen moeten de juiste tijd hebben. Het is geen intrekking van een reeds ontvangen kringsleutel, geen garantie tegen aangepaste software of een teruggezette klok, en geen eenmaligheidsregistratie. Binnen de geldigheid kan dezelfde QR opnieuw gebruikt worden. Er is geen server of overdrachtsjournaal.

## Ontvangst en opslag

Een verkeerd wachtwoord of ongeldig pakket geeft een foutmelding zonder de kring toe te voegen. Pas na geslaagde ontcijfering en validatie van de binnenste kringgegevens wordt de kring opgeslagen onder de eigen lokale opslagwachtzin. De bestaande kringsleutel en ciphertext blijven behouden. De lokale kring-ID wordt afgeleid van de kringsleutel met SHA-256; deze ID wordt niet meegestuurd. Herhaald ontvangen gebruikt dezelfde lokale ID.

Een ontvanger met identiteit komt direct in de kring; een nieuwe gebruiker krijgt eerst de bestaande schuilnaam-/identiteitsroute. Het overdrachtswachtwoord en de QR blijven buiten de opgeslagen toestand en reservekopie. Tijdens ontcijferen zijn invoer en knoppen tijdelijk geblokkeerd.

## Verificatie

Met lokaal aanwezige Google Chrome en een tijdelijk Puppeteer-harnas op localhost gecontroleerd:

- Twee geïsoleerde browserprofielen: gegenereerde QR-afbeelding uploaden en scannen met de echte lokale bibliotheken; juiste wachtwoord ontvangt dezelfde kringsleutel en ciphertext, naam en afspraken.
- Cameraroute met een doorlopend lokaal canvas-testvideobeeld; na scannen stopt de scanner. Geen fysieke telefooncamera getest.
- Verkeerd wachtwoord voegt geen kring toe. Een verlopen QR wordt geweigerd, ook wanneer de QR vóór het verlopen is gescand en het wachtwoord daarna wordt ingediend (testklok).
- QR-tekst bevat geen leesbare testkringnaam, schuilnaam of kringsleutel; localStorage bevat geen leesbare kringnaam.
- Herladen en via het echte opslagformulier opnieuw ontgrendelen behoudt de ontvangen kring en afspraken.
- Te grote kringpayload geeft een melding en toont geen oude QR.
- NL/EN-weergave op 390 × 900 en 1280 × 900 zonder horizontale overflow of `undefined`-tekst.
- Geen JavaScript-/consolefouten in deze Chrome-controles en geen netwerkverzoeken tijdens de overdracht. Serviceworker-installatie was voor deze functionele tests uitgeschakeld; offline-installatie is niet opnieuw getest.
- JavaScript-syntaxcontrole en `git diff --check` slagen.

Het tijdelijke harnas stelde alleen in de testrespons enkele functies beschikbaar; de geleverde app heeft geen testhook. Testwachtwoorden, QR-bestanden en scripts zijn niet aan de repository toegevoegd.

Safari, fysieke camera’s en scannen van het ene telefoonscherm naar het andere blijven handmatig te controleren. Review en samenvoegen zijn niet uitgevoerd. Er is niet gepusht.

## Lokaal controleren

1. Start `python3 -m http.server 8000 --bind 127.0.0.1`. Open `http://127.0.0.1:8000` in twee aparte browserprofielen. Gebruik voor telefooncamera’s een vooraf geïnstalleerde HTTPS-versie; localhost is alleen op het eigen toestel bereikbaar.
2. Maak in profiel A een eigen kring en identiteit. Open de kring, kies ‘Deel de kring via QR’ en ‘Maak een QR-code’.
3. Ontgrendel profiel B, kies ‘Ik heb een uitnodiging’. Scan de QR of sla de QR-afbeelding lokaal op en kies die via het bestandsveld. Probeer eerst een verkeerd, daarna het juiste wachtwoord. Controleer naam, symbool, afspraken en eventuele SimpleX-link.
4. Herlaad B, ontgrendel en controleer de kring opnieuw. Maak een nieuwe QR in A, wacht meer dan twee minuten en controleer dat B deze weigert.
5. Herhaal in NL en EN en in Safari. Controleer console en netwerkpaneel; zet na vooraf laden/installeren het netwerk uit. Bij overdracht horen geen verzoeken te verschijnen.
