# F3-7A: Iemand uit de groep

Gebouwd op `codex/f3-verwijderen`. Niet gepusht.

## Wijzigingen en controle

- `index.html`: versleutelde kringgegevens bevatten `seq`. Nieuwe groepen beginnen op 0; ontbrekende waarden in bestaande payloads worden als 0 gelezen. Alleen niet-negatieve veilige gehele getallen worden aanvaard. Getest met een daadwerkelijk versleutelde payload zonder `seq` en ongeldige waarden.
- `index.html`: andermans lidkaartje is een knop. Bevestigen maakt een willekeurige nieuwe 32-byte sleutel, verhoogt `seq` en verwijdert het lid uit de lokale lijst. Pas na succesvolle opslag wordt de toestand in geheugen vervangen; tijdelijke oude QR-codes en fotostrip worden gewist. Het uitnodigingsscherm vraagt de blijvende leden opnieuw te laten scannen. Getest met drie geïsoleerde Chromium-browsercontexten, annuleren en een gesimuleerde opslagfout tijdens `localStorage.setItem`, na het versleutelen. Opslag en geheugen blijven bij die fout ongewijzigd.
- `index.html`: een hogere sleutelversie vraagt toestemming, een lagere versie wordt geweigerd, gelijke versies met verschillende sleutels bieden een keuze. Na overname verschijnt een eenmalige checkboxdialoog; afzender en eigen identiteit blijven aangevinkt. De selectie verandert alleen de eigen ledenlijst. Bij achtergrond/vergrendeling sluit de dialoog en vervalt de lopende scan. De normale terugcode maakt de verbinding af. Getest met accepteren, weigeren, oude codes op A en B en onafhankelijke vernieuwing op A en B.
- `index.html`: Nederlandse en Engelse teksten en waarschuwing onder het restore-formulier. Namen komen als gewone tekst in `confirm()` en via `esc()` in de ledenkeuze. Getest met een codenaam met HTML/XSS-inhoud. Geen verwijderingshistorie, uitsluitingsveld of netwerkverkeer toegevoegd; groepskenmerk en opslagformaat blijven gelijk, behalve `seq` binnen de versleutelde payload.
- `sw.js`: versie 14. De bestaande updatetest in `testen/f3-3-telefoon.cjs` controleert nu de overgang 13 naar 14.
- `testen/f3-6-camera-only.cjs`: de expliciet gewijzigde restore-template is uitgezonderd van de vergelijking met versie 12; aanwezigheid van de waarschuwing wordt apart gecontroleerd. De overige template- en CSS-vergelijkingen blijven staan.
- `testen/TWEE-TELEFOONS.md`: stap voor verwijderen, weigeren van een oude code en opnieuw toelaten.
- `testen/f3-7a-verwijderen.cjs`: drie gescheiden profielen, echte QR-SVG's gedecodeerd met jsQR. Het testdocument krijgt alleen in de test een toegangspunt tot bestaande functies; productie bevat geen testhook. Controleert ook console, horizontale overflow en nul verzoeken tijdens de verwijder-/scanhandelingen. Beide talen, 390×844 en 1280×900. Afbeeldingen van de ledenkeuze staan tijdelijk onder `/tmp/f37-*-members.png`.

## Resultaat

Geslaagd: `f3-1-eenvoud.cjs`, `f3-3-telefoon.cjs`, `f3-3b-afspraak.cjs`, `f3-4-feest.cjs`, `f3-5-qr-compact.cjs`, `f3-6-camera-only.cjs` en `f3-7a-verwijderen.cjs`. Geen consolefouten in de gecontroleerde schermformaten. De bestaande afspraaktest controleert ook echte QR-camerastreams en offline heen/terug scannen.

De nieuwe test telt verzoeken pas na het laden van de lokale appbestanden. Browsercontroles van de service worker bij laden zijn geen nieuw appverkeer. Er is geen test op fysieke telefoons uitgevoerd.

## Lokaal verifiëren

Start `python3 -m http.server 8000` vanuit de repository. Puppeteer blijft buiten de app; gebruik een bestaande installatie:

```sh
export SYSTEMPLOT_URL=http://localhost:8000
export SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer
node testen/f3-7a-verwijderen.cjs
```

Voer de overige bovengenoemde scripts met dezelfde omgevingsvariabelen uit. De telefoontest start zijn eigen tijdelijke lokale server. Handmatig: volg `testen/TWEE-TELEFOONS.md`.

JavaScript kan immutable sleutelstrings niet gegarandeerd fysiek overschrijven. De app vervangt de toestand en wist tijdelijke verwijzingen; er blijft geen oude sleutel in de actieve groep of QR-status achter. Een oude reservekopie blijft een oude sleutel bevatten, zoals de restore-waarschuwing vermeldt.
