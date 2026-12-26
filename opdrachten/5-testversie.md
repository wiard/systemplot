# Opdracht 5: Testversie en testerspakket

## Doel

Maak de app klaar voor de eerste tester. De tester moet weten wat dit is, dat het een proef is, en wat we van hem vragen.

## Wat te doen

### a) README.md

Schrijf `README.md` in de hoofdmap met:
- Wat Tafel is (kort)
- Dat dit een proef is en er geen echt geld of echte mensen zijn
- Hoe je hem lokaal opent (clone, open index.html)
- Wat er nog komt: fase 2 (uitwisseling tussen telefoons, server die alleen versleutelde pakketjes doorgeeft, geen relatiekaart op de server), fase 3 (versleutelde berichten), fase 4 (betalen)

### b) testen/TESTERS.md

Een uitnodiging voor de tester in gewone taal, gebaseerd op de tekst van de eigenaar:

> Ik werk aan een idee voor een app: Tafel. Die brengt gelijkgestemden bij elkaar, eerst aan tafel, daarna in een kring die langzaam groeit. Er is nu een eerste proefversie en ik ben benieuwd of die voor zichzelf spreekt.
>
> Je opent hem gewoon in je browser, zonder account. De groepen en leden zijn verzonnen, en er gaat geen geld om. In de oranje kaders speel je na wat anderen zouden doen.

Voeg toe: vijf vragen voor de tester na afloop:
1. Waar twijfelde je?
2. Wat begreep je niet?
3. Wat zou je ervan weerhouden om mee te doen?
4. Wat miste je?
5. Zou je het een vriend aanraden, en waarom?

### c) testen/OBSERVATIE.md

Een formulier voor de eigenaar om per tester te noteren:
- Naam/nummer van de tester
- Scherm waar de tester aarzelde
- Wat de tester deed of zei
- Eventuele vragen of opmerkingen

### d) Proefmelding bij eerste start

In `index.html`: laat bij de eerste start (als er nog geen localStorage-data is) één keer een korte melding tonen:
- Tekst: "Dit is een proef. De groepen en leden zijn verzonnen, er gaat geen geld om."
- Een knop "Begrepen" om de melding weg te klikken
- De melding komt niet meer terug na klikken
- Stijl: past bij de rest van de app, bijvoorbeeld een kaart met zachte achtergrond

### e) Besluit 1 vastleggen

In README.md bij "Wat er nog komt" vermelden: de server weet niet wie voor wie instond. Die relaties staan alleen versleuteld op de telefoons van de betrokkenen.

## Wat niet mag

- Geen beloften die de code niet waarmaakt (berichten zijn nog niet versleuteld, dus noem dat niet als iets dat nu al werkt)
- Geen reclametaal
- Geen opsommingen met pijltjes (gebruik nummers of streepjes)
- Geen build tools of externe afhankelijkheden

## Klaar als

- README.md, testen/TESTERS.md en testen/OBSERVATIE.md bestaan en kloppen
- De proefmelding verschijnt bij eerste start en is weg te klikken
- De melding komt niet terug na herladen
- Geen consolefouten in headless Chromium

## Oplevering

Commit op je branch met bericht "Testversie en testerspakket (taak 5)".
