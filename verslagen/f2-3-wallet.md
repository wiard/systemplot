# Verslag: wallet als identiteit

27 december 2026. Branch: `codex/f2-wallet`.

## Gewijzigde bestanden

- `index.html`: versleutelde bestandsreservekopie en herstel, met Nederlandse en Engelse teksten.
- `sw.js`: cacheversie verhoogd zodat bestaande offline-installaties de wijziging aangeboden krijgen.
- `plan/fase-2.md`: taak 3 als gebouwd gemarkeerd; review blijft open.
- `HANDOFF.md`: oplevering en resterende browsercontrole vermeld.
- `verslagen/f2-3-wallet.md`: dit verslag.

## Wat is gedaan

De bestaande ECDSA P-256-sleutelgeneratie is behouden. De sleutel blijft samen met de volledige toestand versleuteld in de opslagmodule uit taak 2 staan. De leesbare base64-reservekopie en het plakken daarvan zijn vervangen door een versleuteld `.tafel`-bestand.

Het reservekopiescherm vraagt een aparte reservewachtzin van minstens 12 tekens. Na versleutelen verschijnt een downloadlink. De gebruiker bewaart het bestand zelf. De wachtzin wordt niet aan de app-toestand toegevoegd, niet opgeslagen en uit het invoerveld verwijderd zodra de verwerking begint. Alleen het versleutelde pakket komt in de download-Blob. De tijdelijke download-URL wordt ingetrokken bij verlaten van het scherm, vervangen van de kopie of wissen.

De schermen leggen uit dat bestand én reservewachtzin nodig zijn. Dit voorkomt dat de gebruiker een direct leesbare privésleutel moet bewaren of over het klembord moet verplaatsen. Tijdens verwerking zijn invoervelden en navigatieknoppen geblokkeerd. Fouten verschijnen in het scherm. Er zijn geen externe bibliotheken of netwerkacties toegevoegd.

## Versleuteling van de reservekopie

Alle cryptografische bewerkingen gebruiken Web Crypto:

1. Voor elke kopie worden een nieuw willekeurig zout van 32 bytes en IV van 12 bytes gemaakt met `crypto.getRandomValues`.
2. PBKDF2-SHA256 met 600.000 iteraties leidt uit de reservewachtzin en het eigen zout een niet-exporteerbare AES-256-GCM-sleutel af. Deze staat los van de sleutel voor lokale opslag.
3. AES-GCM versleutelt de volledige JSON-toestand, inclusief de privésleutel. De standaard authenticatietag is 128 bits.
4. Het bestand bevat JSON met `formaat`, `versie`, `zout`, `iv` en `data`. Zout, IV en versleutelde data zijn base64. Alleen formaat, versie, zout en IV zijn leesbaar; de toestand staat uitsluitend in `data`.

De reservewachtzin en afgeleide sleutel worden niet geëxporteerd of bewaard. Gewone JavaScript kan geen gegarandeerd wissen van strings uit werkgeheugen beloven.

## Herstel

In een schone browser stelt de gebruiker eerst een nieuwe lokale opslagwachtzin in. Daarna kiest die op het startscherm ‘Ik heb een reservekopie’, selecteert het `.tafel`-bestand en voert de reservewachtzin in.

De app controleert bestandsgrootte (maximaal 10 MiB), formaat, versie, zout- en IV-lengte. Daarna leidt Web Crypto de reservesleutel af en authenticeert en ontsleutelt het bestand. De app controleert de minimale toestandstructuur en importeert de ECDSA-privésleutel met Web Crypto om het sleutelformaat te controleren.

De toestand wordt eerst met de huidige lokale opslagsleutel versleuteld opgeslagen. Pas als dat lukt, wordt de herstelde toestand actief. Een verkeerde wachtzin, gewijzigd bestand of opslagfout geeft een foutmelding en vervangt de bestaande toestand niet. De lokale opslagwachtzin blijft gelden; de reservewachtzin wordt geen lokale opslagwachtzin. Oude onversleutelde base64-kopieën worden niet geaccepteerd.

## Uitgevoerde controles

Automatisch met de lokaal geïnstalleerde Google Chrome via Puppeteer, op localhost, met 390 × 844 en 1280 × 844:

- Sleutel maken via de bestaande route en na herladen dezelfde vingerafdruk terugzien.
- Korte reservewachtzin maakt geen download beschikbaar.
- Versleuteld bestand maken en daadwerkelijk downloaden via Chrome.
- Bestand bevat geen leesbare proefschuilnaam of reservewachtzin; zout is 32 bytes en IV is 12 bytes.
- Terugzetten in een afzonderlijke schone browsercontext met een andere lokale opslagwachtzin.
- Dezelfde schuilnaam en sleutelvingerafdruk na herstel en opnieuw na herladen.
- Verkeerde reservewachtzin en gewijzigde ciphertext geven een fout en laten lokale opslag ongewijzigd.
- Kunstmatig geblokkeerde `localStorage.setItem` tijdens herstel geeft een fout en laat lokale opslag ongewijzigd; daarna werkt opnieuw proberen.
- Geen reservewachtzin meer in het invoerveld na verwerking of heropenen van het reservekopiescherm.
- Nederlandse en Engelse schermteksten aanwezig; herstelroute in het Nederlands doorlopen.
- Geen JavaScript- of consolefouten en geen externe netwerkverzoeken tijdens de browsercontroles.
- Geen horizontale overflow in de gecontroleerde desktopweergave.
- `git diff --check` schoon.

Safari is niet getest. De eis van een foutloze Safari-console blijft een handmatige controle. Geen claims over een echte iPhone of Android-telefoon.

## Lokaal verifiëren

1. Start `python3 -m http.server 8000 --bind 127.0.0.1` vanuit de repository en open `http://127.0.0.1:8000` in Chrome of Safari.
2. Stel een lokale opslagwachtzin in. Kies een groep en schuilnaam en maak de sleutel.
3. Voer een aparte reservewachtzin van minstens 12 tekens in en download het `.tafel`-bestand. Controleer dat het geen leesbare schuilnaam of privésleutel bevat.
4. Open dezelfde app in een schoon browserprofiel, stel een andere lokale opslagwachtzin in en kies ‘Ik heb een reservekopie’.
5. Kies het bestand en probeer eerst een verkeerde reservewachtzin: foutmelding, geen herstel. Probeer daarna de juiste: schuilnaam, sleutel en toestand keren terug.
6. Herlaad en ontgrendel met de nieuwe lokale opslagwachtzin. Controleer de sleutelvingerafdruk onder Ik.
7. Herhaal in EN en controleer console, netwerkpaneel en Alles wissen. De app kan bestanden die de gebruiker zelf heeft gedownload niet wissen.

Er is niet gepusht. Review en samenvoegen zijn nog niet uitgevoerd.
