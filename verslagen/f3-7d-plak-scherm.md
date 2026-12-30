# F3-7D: Plakscherm

Gebouwd op de bestaande branch `codex/f3-plak-scherm`. Niet gepusht.

## Gewijzigde bestanden

- `index.html`: nieuw scherm `S.paste`, terugknop naar Thuis, gekoppeld uitleglabel, groot tekstvak en Lees briefje. NL/EN-teksten voor uitleg, knop en lege invoer. Thuis navigeert naar dit scherm; `A.readNote` verwerkt de handmatig geplakte tekst via de bestaande briefjeslezer, selectie van de langste kandidaat en bevestigingsregels. Het vak wordt expliciet gewist in `ga()` en `hideSensitive()`; achtergrond en pagehide sluiten ook het gevoelige scherm. Automatische klembordlezing verwijderd.
- `sw.js`: cacheversie 17.
- `testen/f3-7b-briefje.cjs`: opent via de thuisknop het plakscherm, vult het tekstvak en klikt Lees briefje. Controleert lege en uitsluitend witte invoer, uitleg, wissen van het oude DOM-element en een leeg vak na heropenen bij teruggaan, visibilitychange en pagehide. De klembordmock weigert lezen; kopiëren blijft getest. Bestaande briefjesgevallen behouden.
- `testen/f3-6-camera-only.cjs`: bestaande CSS-vergelijking houdt rekening met de toegevoegde regel voor het plakvak.
- `testen/f3-3-telefoon.cjs`: updatecontrole van cache 16 naar 17.
- `HANDOFF.md` en `plan/fase-3.md`: taakstatus en verwijzing naar dit verslag.
- `opdrachten/f3-7d-plak-scherm.md`: bijbehorende opdracht.

## UX

De gebruiker plakt zelf in een zichtbaar vak en kiest daarna Lees briefje. De app vraagt de browser niet meer om het klembord uit te lezen. Daarmee vervalt de aanleiding voor het zwevende Paste-knopje bij automatische klembordtoegang. Lege invoer geeft een concrete melding; gevoelige invoer blijft niet staan na verlaten of achtergrond.

## Lokaal verifiëren

Start `python3 -m http.server 8000 --bind 127.0.0.1`. Gebruik een bestaande Puppeteer-installatie buiten de app:

```sh
export SYSTEMPLOT_URL=http://127.0.0.1:8000
export SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer
for test in testen/*.cjs; do node "$test" || break; done
```

Open de app, kies op Thuis Plak geheim briefje, plak een briefje en kies Lees briefje. Probeer ook lege invoer en ga terug of zet de app op de achtergrond; het vak is bij heropenen leeg.

## Verificatie

Alle acht scripts onder `testen/*.cjs` slagen. De updatecontrole bevestigt wachten op de knop, activering van cache 17 en offline herladen. `git diff --check` slaagt.

De uitgebreide briefjestest slaagt in NL/EN op 390×844 en 1280×900, zonder consolefouten of netwerkverzoeken tijdens de handelingen. Screenshots van het plakscherm op mobiel en desktop bekeken. Safari en het browsermenu bij lang indrukken op fysieke telefoons blijven handmatig te controleren.
