# F3-11 — compacte groepstoegang

Gebouwd op `codex/f3-compact`. Niet gepusht. Implementatie en lokale tests zijn klaar; verplichte agy-goedkeuring ontbreekt door de hieronder beschreven blokkade.

## Uitvoering en UX

- De eerste uitnodigingsscan slaat het groepslidmaatschap direct op en toont een viering met “Je bent binnen!”. “Klaar” opent de groep. “Laat je naam zien” toont optioneel de bestaande terugcode. Zonder terugscan krijgt de uitnodiger geen extra naam in zijn ledenlijst.
- Het uitnodigscherm zegt “Laat iedereen dit scannen”, met de gevraagde waarschuwing en systemplot.com. Codes gelden vijf minuten; verversen gebeurt na vier minuten. Nog geldige terugcodes van eerdere verversingen blijven herkenbaar.
- Kort appwisselen bewaart de uitnodiging. De timer pauzeert op de achtergrond; bij terugkeer wordt zo nodig direct vernieuwd. De bestaande vergrendeling na vijf minuten blijft gelden. Sluiten en andere navigatie wissen de tijdelijke code; de scanner behoudt de uitnodigingscontext voor optioneel terugscannen.
- Het uitnodigscherm vraagt waar beschikbaar een screen wakeLock, geeft hem bij verlaten/achtergrond vrij en vraagt hem bij terugkeer opnieuw. Niet beschikbaar of geweigerd blokkeert de app niet.
- Zonder groep staan op Thuis twee grote startknoppen. “Lees iets geheims” verschijnt pas met een groep.
- Cameraweigering toont vier genummerde iPhone/iPad-stappen of drie Android-stappen, plus “Probeer opnieuw” met `location.reload()`.
- “Nieuwe sleutel voor de groep” gebruikt de bestaande WebCrypto- en opslagroute, verhoogt `seq`, genereert een nieuwe sleutel, bewaart alleen jezelf in de ledenlijst en opent de uitnodiging met de herscanmelding. Oude leden kunnen nieuwe berichten pas lezen nadat zij de nieuwe sleutel hebben gescand.
- Beide talen zijn bijgewerkt; verplichte tweestappenteksten zijn verwijderd. Appversie 0.1.2; cacheversie 21. Opslagformaat blijft hetzelfde.

Dit haalt de verplichte tweede scan uit de eerste kennismaking en geeft bij cameraweigering een concrete herstelroute.

## Gewijzigde bestanden

- `index.html`: schermen, teksten, scanflow, uitnodigingslevensduur, wakeLock, camera-uitleg en sleutelvernieuwing.
- `sw.js`: cache 21.
- `testen/f3-11-compact.cjs`: nieuwe regressie met één uitnodiger en zes aparte scannende profielen, beide talen en mobiel/desktop.
- `testen/f3-3-telefoon.cjs`: echte oude HTML uit de versie-20-commit, serviceworker-update 20 → 21 en behoud van een bestaande groep.
- `testen/f3-3b-afspraak.cjs`, `testen/f3-6-camera-only.cjs`, `testen/f3-7a-verwijderen.cjs`, `testen/f3-7b-briefje.cjs`, `testen/f3-9-deelmenu.cjs`: verwachtingen aangepast aan optionele terugcode, nieuwe teksten, langere geldigheid en de groepsafhankelijke leesknop.
- `README.md`, `HANDOFF.md`, `plan/fase-3.md`: actuele werking en opleverstatus.
- `verslagen/f3-11-compact.md`: dit verslag.

Het aangeleverde opdrachtbestand is niet gewijzigd.

## Verificatie

Alle 11 bestanden in `testen/*.cjs` slagen in Chromium. De relevante aangepaste tests zijn na herstel opnieuw gedraaid. Gecontroleerd zijn onder meer:

- zes gasten scannen dezelfde uitnodiging zonder terugscan en lezen dezelfde versleutelde boodschap;
- optionele terugcode voegt de naam alsnog lokaal toe;
- nieuwe sleutel verhoogt `seq`, vervangt de sleutel, wist andere leden en verhindert lezen van nieuwe inhoud met de oude sleutel;
- NL/EN op 390 × 844 en 1280 × 900, plus de bestaande extra mobiele formaten;
- echte QR via een nagebootste camerastream, verversen en verlopen van codes;
- appwisselen, wakeLock, iPhone/iPad/Android-uitleg;
- opslag uit cache 20 blijft ongewijzigd bewaard bij update naar cache 21 en de groep opent daarna offline;
- bestaande opslag-, afspraak-, briefje-, deelmenu-, ledenverwijderings- en boodschapregressies;
- geen nieuwe HTTP-verzoeken tijdens de compacte groepsflow en geen JavaScript-paginafouten.

Uitnodig- en successcherm op 390 px visueel bekeken. Echte telefooncamera’s, Safari en fysiek schermwakker houden blijven handmatig te toetsen.

Lokaal herhalen vanuit de repository:

```sh
python3 -m http.server 8000
```

In een tweede terminal, met Puppeteer buiten de app:

```sh
export SYSTEMPLOT_URL=http://localhost:8000
export SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer
for f in testen/*.cjs; do node "$f" || break; done
```

Voor een handmatige proef: maak een groep, laat meerdere afzonderlijke profielen dezelfde QR scannen, kies “Klaar”, controleer de gedeelde boodschap en vernieuw daarna de groepssleutel. Wissel op het uitnodigscherm kort van app en controleer dat de QR blijft staan.

## Open: agy-review

De beperkte agy-aanroep kon binnen de sandbox niet starten. De poging om de vereiste read-only review buiten de sandbox te starten is door automatische goedkeuringscontrole geweigerd. Reden: de lokale opdracht en git-diff kunnen gevoelige broncode naar een niet-geverifieerde externe bestemming sturen zonder expliciete autorisatie voor die payload en bestemming. Geen omweg uitgevoerd en geen agy-goedkeuring geclaimd. Voor deze laatste controle is expliciete toestemming nodig om opdracht en diff met de via `agy` ingestelde beoordelingsdienst te delen.

## Herstel QR-timer na review

De verversing wordt bij ieder (her)plannen berekend als `exp - 60000 - Date.now()`. Een eenmalige timeout haalt de verversing naar die deadline; het bestaande 240-secondeninterval blijft behouden voor de bestaande timerhooks. Bij een bereikte deadline ververst de uitnodiging direct, ook na terugkeer vanuit de scanner. Achtergrond, verlaten en `clearQR()` ruimen beide timers op.

Gewijzigd: `index.html`, `testen/f3-11-compact.cjs` en dit verslag. Dit voorkomt dat kort appwisselen een verlopen QR op het scherm achterlaat.

Regressie: appwissel op t=180s, terugkeer op t=185s, verversing na 55s op t=240s; scanner-terugkeer met nog 59s geldigheid ververst direct. Ook timeropruiming wordt gecontroleerd. De compacte test en bestaande camera- en afspraaktests slagen in NL/EN op 390 en 1280 px. Lokaal herhalen met bovenstaande HTTP-server en `node testen/f3-11-compact.cjs`, `node testen/f3-6-camera-only.cjs`, `node testen/f3-3b-afspraak.cjs` (met dezelfde Puppeteer- en URL-variabelen).
