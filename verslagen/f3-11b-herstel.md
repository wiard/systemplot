# F3-11b — herstel op versie 21

Uitgevoerd op `codex/f3-herstel`. Niet gepusht.

## Uitvoering en UX

De knop “Nieuwe sleutel voor de groep” staat als laatste onderdeel van het groepsscherm, na de veiligheidstip en de scanknop. Extra witruimte en een scheidingslijn houden deze ingrijpende actie los van dagelijks gebruik.

De actie vraagt nu vooraf de exacte NL/EN-bevestiging uit de opdracht via de bestaande browserbevestiging. Annuleren stopt vóór wijzigingen, opslag of sleutelvernieuwing. Bevestigen gebruikt de bestaande vernieuwingsroute en opent het uitnodigscherm. Dit voorkomt dat een onbedoelde tik alle andere leden hun toegang ontneemt.

De vier iPhone/iPad-camerastappen zijn in beide talen vervangen door de opgegeven tekst, inclusief Apps, de oudere Safari-route, Vraag/Sta toe en terugkeren naar Probeer opnieuw. De offline-cacheversie is 22.

## Gewijzigde bestanden

- `index.html`: knoppositie, visuele scheiding, bevestiging en camerateksten.
- `sw.js`: VERSION 22.
- `testen/f3-11-compact.cjs`: echte bevestigingsdialogen accepteren en annuleren in NL/EN op 390 × 844 en 1280 × 900. Controleert de exacte vraag, ongewijzigde toestand en lokale opslag bij annuleren, nieuwe sleutel/seq/ledenlijst/uitnodiging bij bevestigen, laatste knoppositie en exacte iPhone/iPad-stappen.
- `testen/f3-3-telefoon.cjs`: bestaande updateproef van cache 20 naar cache 22, inclusief behoud van groepsopslag en offline herladen.
- `testen/f3-6-camera-only.cjs`: de gevraagde afzondering van de sleutelactie uitgezonderd van de historische CSS-vergelijking; overige vormgeving blijft exact getoetst.
- `HANDOFF.md` en `plan/fase-3.md`: opleverstatus.
- `verslagen/f3-11b-herstel.md`: dit verslag.

Het aangeleverde, nog niet gevolgde opdrachtbestand `opdrachten/f3-11b-herstel.md` is inhoudelijk ongewijzigd meegenomen in de commit.

## Verificatie

Alle 11 bestanden in `testen/*.cjs` slagen na de beschreven aanpassingen. De compacte regressietest slaagt voor beide talen en beide schermformaten, inclusief echte ja/nee-dialogen, ongewijzigde opslag bij annuleren en nul HTTP-verzoeken tijdens de groepsflow. Ook de cache-update 20 → 22, offline herladen, camerascans, bestaande vormgeving, ledenbeheer, briefjes, boodschappen en het deelmenu slagen. `git diff --check` geeft geen fouten.

De browser kon binnen de sandbox niet starten. De lokale Chromium-tests zijn daarna met goedgekeurde sandbox-escalatie uitgevoerd. De eerste suite-aanroep stopte bij de afspraaktest doordat die standaard poort 8012 gebruikt. De resterende tests zijn gestart met het expliciete lokale serveradres op poort 8000. De historische CSS-vergelijking in de cameratest is gericht bijgewerkt voor de nieuwe afscheiding van de sleutelactie en daarna opnieuw uitgevoerd.

Lokaal herhalen, vanuit de repository, in twee terminals:

```sh
python3 -m http.server 8000
```

```sh
export SYSTEMPLOT_URL=http://localhost:8000
export SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer
for f in testen/*.cjs; do node "$f" || break; done
```

Handmatig: maak een groep, scroll tot onderaan, kies sleutelvernieuwing en annuleer. De groep blijft gelijk. Kies opnieuw en bevestig: de uitnodigingscode verschijnt. Controleer bij cameraweigering de vier stappen in NL en EN. Browserknoplabels volgen het besturingssysteem; de vraag volgt de app-taal.

## Open: agy-goedkeuring

Niet uitgevoerd: de opdracht verbiedt netwerkverzoeken. Een externe agy-review zou opdracht en diff naar de ingestelde beoordelingsdienst sturen. Er is geen agy-goedkeuring geclaimd; dit oplevercriterium blijft open. De app heeft geen netwerkfunctionaliteit erbij gekregen; tests gebruiken uitsluitend lokale servers en controleren geen HTTP-verzoeken tijdens de compacte groepsflow. Echte iPhones en Safari zijn niet getest.
