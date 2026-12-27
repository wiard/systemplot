# Taak f2-7: SimpleX in plaats van Signal

Uitgevoerd op branch `agy/f2-simplex`.

De opdracht en nulmeting stonden nog niet op deze branch en zijn gelezen uit `/Users/wiardvasen/tafel/opdrachten/f2-7-simplex.md` en `/Users/wiardvasen/tafel/verslagen/f2-1-nulmeting.md`.

## Aangepaste teksten

In `index.html` zijn in zowel `L.nl` als `L.en` de Signal-sleutels vervangen door SimpleX-sleutels en is de knoptekst toegevoegd:

| Sleutel | Nederlands (`L.nl`) | Engels (`L.en`) |
|---|---|---|
| `simplexLabel` (was `signalLabel`) | `SimpleX-groepslink (optioneel)` | `SimpleX group link (optional)` |
| `simplexPh` (was `signalPh`) | `https://smp1.simplex.im/g#...` | `https://smp1.simplex.im/g#...` |
| `simplexFout` (was `signalFout`) | `Gebruik een SimpleX-groepslink (https://smpX.simplex.im/g#... of https://simplex.chat/invitation#/...)` | `Use a SimpleX group link (https://smpX.simplex.im/g#... or https://simplex.chat/invitation#/...)` |
| `simplexKnop` (nieuw) | `Open in SimpleX` | `Open in SimpleX` |

De teksten doen geen beloften over versleuteling of privacy die de code niet waarmaakt. Signal en WhatsApp komen niet meer voor in de app.

## Validatie

`signalGeldig()` is vervangen door `simplexGeldig(s)`:

```js
const simplexGeldig=s=>!s||/^https:\/\/(?:smp[1-9]\d?\.simplex\.im\/g#|simplex\.chat\/invitation#\/)[^\s"'<>\x00-\x1f\x7f]+$/.test(s);
```

Regels:
- Leeg (`""`) is geldig, omdat het veld optioneel is. Bij invoer via het formulier wordt eerst `.trim()` uitgevoerd.
- Korte SimpleX-groepslinks van `https://smp1.simplex.im/g#...` tot en met `https://smp99.simplex.im/g#...` zijn geldig (`[1-9]\d?` sluit `smp0`, `smp01` en `smp100` uit). Kanaallinks (`/c#`) en contactlinks (`/a#`) worden geweigerd.
- Lange SimpleX-uitnodigingen die beginnen met `https://simplex.chat/invitation#/` zijn geldig.
- Na `#` respectievelijk `#/` moet minstens één niet-leeg teken staan zonder witruimte, aanhalingstekens, hoekhaken of stuurtekens.
- Signal-links, WhatsApp-links, `http://`-links en alle andere URL's worden geweigerd.

De validatie draait op drie plekken:
1. Bij het aanmaken of aanpassen van een eigen groep (`A.maak`): ongeldige invoer toont `simplexFout` en slaat de groep niet op.
2. Bij het lezen van een uitnodigingslink (`leesUitnodiging`): het canonieke veld heet nu `simplex` in plaats van `signal`, en ongeldige waarden worden geweigerd met `uitGewijzigd`.
3. Bij het tonen van de knop (`simplexKnop`): alleen als `g.simplex` aanwezig is en door `simplexGeldig()` komt, wordt de knop gerenderd.

## Overige wijzigingen in `index.html`

- Velden `oSignal` en `signal` hernoemd naar `oSimplex` en `simplex` in de toestand, het invoerveld (`#oSimplex`), de canonieke uitnodigings-JSON en de invoerlistener.
- Helper `simplexKnop(g)` toegevoegd, met `a.sec`-stijl zodat de link dezelfde knopvorm en hoogte (56 px) heeft als de overige secundaire knoppen. De knop opent met `target="_blank" rel="noopener noreferrer"` en gebruikt `esc()` voor `href`.
- De knop wordt getoond in het tabblad `Kring` en in het tabblad `Berichten` zodra de kring een geldige `simplex`-link heeft (en niet vóór toelating in het wachtscherm). Bij een leeg veld verschijnt geen knop.

## Controle

- Statische controle op `index.html`: geen overgebleven verwijzingen naar Signal of WhatsApp, geen `fetch` of andere netwerkaanroepen, gelijke sleutels (182) en placeholders in `L.nl` en `L.en`, en 24 testgevallen (7 geldig, 17 ongeldig) op `simplexGeldig`.
- Browsertest in headless Google Chrome (via Playwright) tegen een lokale HTTP-server op 360 × 800, 390 × 844 en 1280 × 900 in NL en EN:
  - Signal-, WhatsApp- en ongeldige SimpleX-links worden geweigerd met `simplexFout` zonder de groep op te slaan.
  - Korte (`https://smp10.simplex.im/g#...`) en lange (`https://simplex.chat/invitation#/?v=2-4&...`) SimpleX-links worden geaccepteerd en als knop (`Open in SimpleX`, hoogte >= 44 px) getoond in `Kring` en `Berichten`.
  - Lege invoer wordt geaccepteerd en toont geen knop.
  - Uitnodigingslink met SimpleX-link overleeft de overdracht naar een gast, blijft verborgen op het wachtscherm en verschijnt na toelating als knop; een vervalste uitnodigingslink met een Signal-URL en geldige SHA-256-hash wordt geweigerd.
  - Geen horizontale overflow, geen consolefouten, geen paginafouten en geen externe netwerkverzoeken.
- `git diff --check` zonder fouten.
