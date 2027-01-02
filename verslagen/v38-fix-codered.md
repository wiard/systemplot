# Versie 38 — herstel Code rood

De blokkerende bevinding uit `verslagen/geheim-bericht-review.md` is hersteld volgens `opdrachten/v38-fix-codered.md`.

## Wijzigingen

- `index.html`: Code rood naar één of meer tafels bevat uitsluitend de vaste placeholder `red`. De lezer vult de betekenis lokaal in vanuit de gematchte tafel, met de eigen taal als terugval. Een persoonlijk bericht behoudt de betekenis van de gedeelde tafel.
- `testen/systemplot-slank.cjs`: regressie voor twee tafels met verschillende noodinstructies, met afzonderlijke lezers voor beide tafels. Ook één tafel, ontbrekende lokale betekenis en persoonlijke Code rood worden gecontroleerd.
- `HANDOFF.md`: herstel en verificatie vastgelegd.

Leden zien hierdoor de noodinstructie van hun eigen tafel; de instructie van de eerste tafel reist niet meer mee naar andere tafels. VERSION en serviceworker blijven op 38. Geen push.

## Lokaal verifiëren

```sh
SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer node testen/systemplot-slank.cjs messages
for test in testen/*.cjs; do
  SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer node "$test" || exit $?
done
```

Gerichte berichttests: groen in NL/EN op 390×844 en 1280×900. Inline JavaScript, `node --check testen/systemplot-slank.cjs` en `git diff --check`: groen.

Volledige verificatie: alle 15 `.cjs`-ingangspunten groen, samen 60 taal-/schermmaatcombinaties en vijf offlinecontroles, inclusief update 37→38. Geen appconsolefouten, onverwachte appnetwerkverzoeken of horizontale overflow in deze tests. Native Safari en fysieke toestellen niet getest.
