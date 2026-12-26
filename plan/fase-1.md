# Plan fase 1: het prototype klaar voor de eerste testers

*Plan, versie 1 (26 december 2026). Uitgevoerd door de harnas volgens CLAUDE.md.*

## Doel

Een eerste tester (de eigenaar denkt aan een bekende, Steef) opent een link en komt zonder uitleg van het startscherm tot in de kring. Daarvoor worden de bekende gebreken 3 tot en met 6 uit OVERDRACHT.md opgelost, besluit 2 wordt in het prototype verwerkt, en er komt een openbare testversie die de eigenaar zelf online zet.

Fase 2 (twee telefoons, server) valt **buiten** dit plan. Besluit 1 wordt hier alleen vastgelegd in de documentatie.

## Vaste eisen voor elke taak

- `index.html` blijft één bestand met gewone HTML, CSS en JavaScript, zonder framework of bouwstap.
- De hoofdroute, een afwijzing, een eigen groep, wissen en terugzetten blijven werken.
- Bestaande opslag onder `tafel-proef-1` blijft leesbaar, of wordt netjes omgezet naar een nieuwe sleutel.
- Proefonderdelen blijven herkenbaar in oranje stippelkaders.

## Beslismomenten voor de eigenaar (ASK)

| # | Wanneer | Wat |
|---|---|---|
| B1 | Na taak 5 | De eigenaar zet GitHub Pages aan voor `wiard/systemplot` en zet Enforce HTTPS aan. |
| B2 | Na B1 | De eigenaar stuurt de testlink (https://systemplot.com) naar de eerste tester. |

## Taken

| # | Taak | Bouwer | Beoordelaar | Hangt af van | Klaar als |
|---|---|---|---|---|---|
| 1 | **Nulmeting.** Lees `index.html`, doorloop de hoofdroute in headless Chromium, en controleer hoofdstuk 3 en 5 van OVERDRACHT.md tegen de code. Schrijf de afwijkingen in `verslagen/1-nulmeting.md`. Niets wijzigen. | dirigent | | | verslag met per gebrek: bevestigd, anders, of niet gevonden |
| 2 | **Lettertypen lokaal** (gebrek 3): Inter en Space Grotesk als woff2 in `fonts/`, met licentiebestanden (beide SIL OFL), geen verbinding meer met Google. Alleen de Latijnse tekens. | Codex | agy | 1 | geen enkel verzoek naar fonts.googleapis.com of fonts.gstatic.com in het netwerkverkeer; letters zien er hetzelfde uit |
| 3 | **Kleine gebreken** 4 en 6: de drie momenten staan op datumvolgorde; wie met een uitnodiging binnenkomt en ook een eigen groep begint, komt eerst in de kring van de uitnodiging. | Codex | agy | 1 | test per gebrek, plus de hoofdroute zonder fouten |
| 4 | **Besluit 2 verwerken** (lost ook gebrek 5 op): in een groep met minder dan drie leden beslist de oprichter alleen; vanaf drie leden zijn twee instemmers nodig. De proefteksten zeggen dat ook zo, zonder een "tweede lid" dat er nog niet is. | Codex | agy | 1 | doorlopen van een eigen groep tot het derde lid; teksten kloppen in elke stap |
| 5 | **Testversie en testerspakket.** (a) `README.md` met wat Tafel is, dat het een proef is, en hoe je hem lokaal opent. (b) `testen/TESTERS.md`: een korte uitnodiging in gewone taal, gebaseerd op de tekst van de eigenaar hieronder, plus vijf vragen die de tester na afloop beantwoordt (waar twijfelde je, wat begreep je niet, wat zou je ervan weerhouden mee te doen, wat miste je, zou je het een vriend aanraden). (c) `testen/OBSERVATIE.md`: een formulier voor de eigenaar om per tester te noteren waar die aarzelde. (d) Laat de app bij de eerste start één keer een korte melding tonen dat het een proef is en dat er geen geld om gaat. (e) Leg besluit 1 vast in README.md bij "Wat er nog komt". | agy | Codex | 2, 3, 4 | bestanden aanwezig; melding verschijnt één keer en is weg te klikken; geen beloften die de code niet waarmaakt |
| 6 | **Afronden.** Statustabel en HANDOFF.md bijwerken. Bovenaan HANDOFF.md een blok "Voor de eigenaar" met de stappen voor B1 (pushen, Pages aanzetten op main/hoofdmap, Enforce HTTPS) en daarna B2 (uitnodiging naar de eerste tester met link https://systemplot.com). | dirigent | | 1 t/m 5 | blok staat bovenaan |
| 7 | **Opslag.** Alle `localStorage`-toegang via één kleine opslagmodule (lezen, schrijven, wissen). Voeg een knop "Alles wissen" toe met één bevestiging. In BESLUITEN.md bij besluit 1 en 2 toevoegen: "Geldt vanaf de versie met database, nu niet bouwen." | Codex | agy | 6 | alle localStorage-aanroepen lopen via de module; knop werkt met bevestiging |
| 8 | **Uitnodiging en Signal.** Optioneel veld "Signal-groepslink" bij het maken van een groep (alleen `https://signal.group/` toegestaan). De uitnodigingslink draagt groepsgegevens achter `#` plus SHA-256-hash over canonieke JSON. Bij ongeldige hash: "Deze uitnodiging is gewijzigd" en niets doen. Betalen blijft wallet naar wallet: alleen ingevoerd adres tonen, niets opslaan, nooit zelf versturen. Geen externe verzoeken (controleer met zoeken naar `http` in index.html). | Codex | agy | 7 | hash-controle werkt; geen http-verzoeken in de code |
| 9 | **Tweetalig.** Alle schermteksten in één tekstentabel, Nederlands en Engels, taal volgens `navigator.language`, NL/EN-knop die keuze onthoudt. Natuurlijk kort Engels. De naam "Tafel" blijft. Test op 360 px breed. | agy | Codex | 8 | beide talen werken; knop onthoudt keuze; layout klopt op 360 px |

## Tekst van de eigenaar voor de eerste tester (basis voor taak 5b)

> Ik werk aan een idee voor een app: Tafel. Die brengt gelijkgestemden bij elkaar, eerst aan tafel, daarna in een kring die langzaam groeit. Er is nu een eerste proefversie en ik ben benieuwd of die voor zichzelf spreekt.
>
> Je opent hem gewoon in je browser, zonder account. De groepen en leden zijn verzonnen, en er gaat geen geld om. In de oranje kaders speel je na wat anderen zouden doen.

De link in de definitieve uitnodiging wordt https://systemplot.com.

## Status

| # | Status | Branch | Opmerking |
|---|---|---|---|
| 1 | klaar | | Nulmeting in verslagen/1-nulmeting.md |
| 2 | klaar | codex/lettertypen | Fonts lokaal, review goedgekeurd na fix copyright URL |
| 3 | klaar | codex/kleine-gebreken | Momenten gesorteerd, uitnodiging voorrang |
| 4 | klaar | codex/besluit-2 | Proeftekst aangepast voor oprichter alleen |
| 5 | klaar | agy/testversie | README, testerspakket, proefmelding |
| 6 | klaar | | Statustabel en HANDOFF.md bijgewerkt |
| 7 | klaar | codex/opslag | Opslagmodule, review goedgekeurd |
| 8 | klaar | codex/uitnodiging | Signal-link en hash-controle |
| 9 | klaar | agy/tweetalig | NL/EN tekstentabel, taalknop |
| 10 | klaar | codex/eerlijke-teksten | Instaan nagespeeld, app verstuurt geen geld |
| 11 | klaar | | Denkronde fase 2: beide adviseren telefoons plus Signal |
