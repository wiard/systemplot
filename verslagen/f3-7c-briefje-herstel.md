# F3-7C: Briefje herstel

Gebouwd op `codex/f3-verwijderen`. Niet gepusht.

## Gewijzigde bestanden en gedrag

- `index.html`: NL/EN `noteConfirm` en `noteAlready`. Na ontsleutelen eerst bevestigen met groepsnaam, plek, datum, tijd en de terugvalzin indien ingeschakeld. Een exact gelijke afspraak (alle vijf velden, inclusief versie) toont uitsluitend de melding dat je deze al hebt. Annuleren verandert geheugen en opslag niet. De bestaande regel voor oudere afspraken blijft behouden; een geaccepteerd conflict verhoogt de versie.
- `index.html`: plakken zoekt het langste aaneengesloten base64url-stuk van minstens 379 tekens, ook tussen begeleidende tekst. Alleen dat stuk wordt aangeboden aan de bestaande lezer. Ontbreekt het of is het ongeldig, dan volgt `noteWrong`; er wordt niet uitgeweken naar een korter stuk.
- `index.html`: sleutelovername bij hogere én gelijke `seq` doorloopt nu dezelfde afspraakvergelijking als scannen met dezelfde sleutel. Nieuwere lokale afspraak behouden, hogere binnenkomende versie overnemen, gelijke afwijkende versie laten kiezen en de conflictversie verhogen.
- `testen/f3-7b-briefje.cjs`: bevestiging met alle ingevulde velden, geen bevestiging bij exacte gelijkheid, annuleren zonder wijzigingen, begeleidende tekst, uitsluitend de langste kandidaat proberen en beide sleutelroutes met oudere/gelijke/hogere afspraakversies. Beide conflictkeuzes worden gecontroleerd.
- `sw.js`: cacheversie 16 zodat bestaande installaties de reparatie kunnen ontvangen. `testen/f3-3-telefoon.cjs` controleert nu update 15 naar 16.
- `HANDOFF.md` en `plan/fase-3.md`: taakstatus en verwijzing naar dit verslag.

Dit voorkomt onverwacht overnemen bij plakken en verlies van een recentere eigen afspraak tijdens sleutelvernieuwing. Een briefje kan rechtstreeks uit een begeleidend bericht worden geplakt.

## Lokaal verifiëren

Start in deze map `python3 -m http.server 8000 --bind 127.0.0.1`. Gebruik een bestaande Puppeteer-installatie buiten de app:

```sh
export SYSTEMPLOT_URL=http://127.0.0.1:8000
export SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer
for test in testen/*.cjs; do node "$test" || break; done
```

De telefoontest start zijn eigen tijdelijke lokale server. Er zijn geen externe afhankelijkheden toegevoegd aan de app en de gewijzigde handelingen doen geen netwerkverzoeken. Fysieke telefoons en Safari vallen buiten de Chromium-controle.

## Testresultaat

Alle acht scripts onder `testen/*.cjs` slagen. De briefjes- en sleutelovernametests slagen in NL/EN op 390×844 en 1280×900, zonder consolefouten of netwerkverzoeken tijdens de handelingen. De bevestiging wordt met ingevulde datum, tijd en ingeschakelde terugvalzin gecontroleerd. De updatecontrole bevestigt wachten op de knop, activeren van versie 16, verwijderen van de oude cache en offline herladen. `git diff --check` slaagt.
