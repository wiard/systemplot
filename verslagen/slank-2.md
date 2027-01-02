# Slank 2 — versie 34

Implementatiecommit: `4f86cae`. Gebouwd op `codex/slank-2` in de bestaande eigen worktree `tafel-codex`, vanaf `db85d4f`. Versie 33 was via `8545918` samengevoegd; besluit 29 stond al in BESLUITEN.md en is niet opnieuw gewijzigd. `denkronde/slank-ontwerp.md` en een repositorymap `docs/` ontbreken; opdracht, besluiten, CLAUDE.md, OVERDRACHT.md, actief plan, bestaande code en herstelverslagen zijn als context gelezen.

## Implementatie en UX

- `index.html`: geheime berichten krijgen `sent`, gehele minuten sinds de Unix-epoch (UTC), binnen de bestaande AES-GCM-envelop. De versleutelde uitvoer blijft 2076 bytes; geen leesbare kop of tijdstip buiten de versleuteling. Het tijdstip wordt alleen tijdens openen gebruikt, niet opgeslagen.
- Berichten ouder dan 1440 minuten tonen de vertaalde ouderdomsmelding met hele dagen. Bij oude code rood blijft de alarmtekst leeg; alleen de ouderdomsmelding verschijnt naast de gewone groeps-/afzenderkop. Oude formaten zonder tijdstip blijven leesbaar, zonder verzonnen ouderdom.
- Een bekende boeking geeft geen nieuwe opslagmutatie of toast. In een bijwerkreeks telt die wel mee voor de voortgang. Afspraken uit groepscodes worden uitsluitend overgenomen bij een hoger volgnummer; lager of gelijk geeft de gevraagde melding. De eerdere keuze die een oude afspraak alsnog kon laten winnen is uit deze route gehaald.
- Een lid aanklikken opent eerst de eindafrekening: borg, schuld, terugkrijgen of tekort. `Verrekend` en `Borg verrekend` openen het gewone boekingsformulier, voor het vertrekkende lid. Beide leveren een normale ondertekende boeking-QR; borg verrekenen boekt een negatieve borgregel. Pas `Verder met vertrek` en de bestaande bevestiging vernieuwen de groepssleutel. De app verplicht geen betaling. Vanaf een boeking-QR kun je terug naar de eindafrekening.
- Historische saldi, borgen en eindafrekeningen blijven zichtbaar. Alleen bij daadwerkelijk vertrek met een netto open tekort krijgt het id de markering `vertrokken` / `departed`. Deze minimale markering staat in de versleutelde groepsgegevens en reist mee met de nieuwe groepscode; bij herintreden wordt hij opgeschoond. Het label verschijnt alleen zolang de bekende boekingen een netto tekort tonen. Ontbrekende boekingen wissen de markering niet, zodat een uitnodigingsscan gevolgd door later bijwerken het tekort alsnog correct toont. Er wordt niet bijgehouden wie het lid verwijderde of wanneer. Een onbekend boekingslid krijgt dit label niet. Deze correctie kwam uit de interne review.
- Na een volledige bijwerkreeks stelt de scanner de tweede beurt voor: `Laat nu jouw bijwerkcode zien` / `Now show your update code`, met een knop die de eigen reeks toont.
- Code rood heeft `codeRedSeq` naast de betekenis. De groepsinstelling reist versleuteld mee in uitnodigingen en als eigen record in elke bijwerkreeks, ook zonder boekingen. Alleen een hoger volgnummer wint; oude opslag krijgt standaard 0. Lange betekenissen gebruiken de bestaande begrensde fragmentroute, onder 600 tekens per QR. Instellen blijft in het groepsscherm aan tafel; geheime berichten wijzigen geen instelling.
- `sw.js`: cacheversie 34, gelijk aan `VERSION=34` in de app.
- `testen/systemplot-slank.cjs`: regressies voor alle tien scenario’s, met behoud van de bestaande testingangen.
- `testen/README.md`, `HANDOFF.md` en `plan/fase-3.md`: actuele verificatie en opleverstatus.
- `verslagen/slank-2-review.md`: fallback-beoordeling binnen de interne sessie.

De scanner blijft het startscherm. Er zijn geen nieuwe startschermacties toegevoegd. De vertrekroute maakt duidelijk wat nog openstaat vóór het uitdelen van een nieuwe sleutel; de bijwerkprompt voorkomt dat de tweede helft van de uitwisseling wordt vergeten.

## Tien scenario’s

| # | Controle |
|---|---|
| 1 | Dezelfde boeking tweemaal: één regel, identieke versleutelde opslag en geen extra toast. |
| 2 | Lagere afspraak blijft achter; hogere wordt overgenomen; gelijke verhoogt het volgnummer niet. |
| 3 | Code rood van 25 uur oud: `Oud bericht` / `Old message`, lege alarmtekst. |
| 4 | Bericht van één uur oud: geen ouderdomsmelding, inhoud leesbaar. |
| 5 | Alle drie geheime berichtsoorten hebben exact dezelfde uitvoerlengte, 2076 bytes. |
| 6 | Borg 5 en schuld 3 geeft terug 2; borg 5 en schuld 10 geeft tekort 5. Borg verrekenen en verrekend leveren echte boeking-QR’s vóór sleutelwisseling. |
| 7 | Na vertrek en nieuwe sleutel blijven regels en het tekort 5 zichtbaar met `vertrokken`; herhaalde historische regels herstellen het lidmaatschap niet. |
| 8 | Beide leden missen een andere boeking; twee beurten leveren dezelfde saldi. Tweede beurt wordt aangeboden. |
| 9 | Nieuw lid ontvangt betekenis en volgnummer met één uitnodigingsscan. Ook bijwerken zonder boekingen, lange tekst in omgekeerde fragmentvolgorde en een verouderde instelling worden getest. |
| 10 | Alle bestaande testingangen: NL/EN, 390×844 en 1280×900, geen appfouten/netwerkverzoeken/overflow. Offline installatie, expliciete update 33→34 en offline herladen. |

## Verificatie

De volledige `systemplot-slank.cjs`-suite is groen op alle vier taal-/schermmaatcombinaties, inclusief offline/update. Syntaxcontrole van de suite en inline JavaScript en `git diff --check` zijn groen.

De afsluitende ronde over alle vijftien `.cjs`-ingangspunten is na alle reviewcorrecties geheel groen: 60 taal-/schermmaatcombinaties en vijf offlinecontroles. Alle tien scenario’s zijn daarmee gecontroleerd op de definitieve implementatiecommit `4f86cae`. Geen app-JavaScript-fouten, onverwachte appnetwerkverzoeken of horizontale overflow in de geteste schermen. De interne dirigent-beoordeling is goedgekeurd; geen open functionele blokkades.

Lokale herhaling:

```sh
SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer \
  gtimeout 240 node testen/systemplot-slank.cjs < /dev/null
```

Alle bestaande testingangen:

```sh
SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer \
  gtimeout 900 zsh -c 'for test in testen/*.cjs; do node "$test" || exit $?; done' < /dev/null
```

Schermafbeeldingen staan buiten de repository onder `/tmp/slank-2-review`. De eindafrekening is visueel bekeken in NL op 390 px en EN op 1280 px; de knoppen en bedragen passen. Automatische schermcontroles bestrijken beide talen en maten. Voor de tests zijn 8000/8001 gecontroleerd; er draaide niets op die poorten. De offlineproef beheert uitsluitend zijn eigen server op een vrije poort.

## Beoordeling en grenzen

Agy startte binnen de sandbox niet. De daaropvolgende aanvraag voor uitvoering buiten de sandbox is door automatische goedkeuringscontrole afgewezen omdat agy lokale broncode naar een externe dienst kan sturen zonder expliciete toestemming voor die gegevens en bestemming. Geen omweg gebruikt om die externe review alsnog uit te voeren. De afzonderlijke interne dirigent-beoordelaar heeft de functionele diff na herstel goedgekeurd; zie `verslagen/slank-2-review.md`.

Native Safari, fysieke camera’s en delen/klembord op echte telefoons zijn in deze ronde niet opnieuw getest. Oude versies kennen het nieuwe instellingsrecord niet; voor bijwerken met deze versie moeten de deelnemende telefoons versie 34 gebruiken. De leeftijd is afhankelijk van de toestelklok; oudere berichten zonder tijdstip hebben geen betrouwbare leeftijd. Geen push of merge uitgevoerd.
