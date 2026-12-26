# Beoordeling opdracht 9: Tweetalig

- Branch: `agy/tweetalig`, commit `12a5cb4`.
- Opdracht: `opdrachten/9-tweetalig.md`.
- Vergelijking: `git diff main index.html`.

## Eindoordeel

**Nog niet volledig goedgekeurd.** De tekstentabel, automatische taalkeuze en taalwissel zijn goed uitgevoerd. De gecontroleerde schermen passen op 360 px. Er blijft één functioneel herstelpunt voor bestaande opgeslagen proefgegevens.

## Bevinding

### P2 — Bestaande proefteksten blijven Nederlands na omschakelen naar Engels

Locaties: `index.html:219` (laden bestaande toestand), `index.html:229` (`gastNaam`), `index.html:287` (`T.berichten`) en `index.html:305` (`A.herstel`).

De oude versie bewaart voorbeeldberichten als `{w:'Duinroos',t:'Welkom. Neem gerust iets lekkers mee, zaterdag.'}` en `{w:'Kompas',t:'Ik ben er een kwartier eerder.'}`. De nieuwe versie vertaalt deze berichten alleen wanneer ze het nieuwe veld `demo` hebben. Bestaande localStorage en oude reservekopieën krijgen geen omzetting. Na wisselen naar EN blijven beide standaardberichten daardoor volledig Nederlands. Dit zijn door de app gemaakte proefteksten, geen eigen gebruikersberichten.

Ook oude voorbeeldgasten hebben geen `gi`, waardoor bijvoorbeeld `Wilg joined through you.` verschijnt in plaats van de vertaalde voorbeeldnaam. Een eerder opgeslagen afspraak heeft alleen de Nederlandse datumtekst in `moment`, zonder `momentTs`, en blijft die datumtekst gebruiken.

De berichten en gastnaam zijn in de browser gereproduceerd met gegevens in het formaat van `main`; de oude datum en het herstelpad zijn op code gecontroleerd. Het past niet bij de eis dat alle schermteksten tweetalig zijn, en de claim in het opleververslag dat bestaande toestanden en reservekopieën direct meeschakelen is te ruim. Zet herkenbare oude proefgegevens bij laden én herstellen om naar de nieuwe vorm, met behoud van eigen berichten en invoer.

Reproductie zonder testhulpmiddelen:

1. Open `main` op een lokale oorsprong en doorloop de Nederlandse route naar lidmaatschap van Zeezwemmers. Laat de standaardberichten staan; plan eventueel een afspraak en laat een voorbeeldgast toetreden.
2. Serveer vervolgens deze branch op dezelfde oorsprong, zonder localStorage te wissen.
3. Kies in Ik de knop NL / EN en open Messages. De standaardberichten blijven Nederlands. Controleer ook de oude gastnaam en een eerder geplande afspraak. Controleer hetzelfde herstelpad met een reservekopie uit `main`; ook daar ontbreekt de omzetting in de code.

## Controle per eis

| Eis | Beoordeling |
|---|---|
| Eén tekstentabel voor NL en EN | Voldoet voor de nieuwe schermteksten: 181 sleutels per taal. Geneste sleutels, arraylengtes en placeholders komen overeen; geen ontbrekende letterlijk aangeroepen vertaalsleutels. Bestaande proefteksten vallen nog buiten de vertaling, zie bevinding. |
| Eerste taal via `navigator.language` | Voldoet. Afzonderlijke lege browsercontexten met `nl-NL` en `nl-BE` starten Nederlands; `en-US` en `fr-FR` starten Engels. |
| Taal in toestand en localStorage | Voldoet. `st.taal` wordt opgeslagen onder `tafel-proef-1`; een handmatige keuze blijft na herladen behouden. |
| NL/EN-knop | Voldoet. Op het startscherm en in Ik/Me schakelt de knop direct beide kanten op. Ook `html.lang` schakelt mee. |
| Kort, natuurlijk Engels | Overwegend goed en begrijpelijk. Kleine redactionele verbetering mogelijk: `Food garden` klinkt minder natuurlijk dan `Vegetable garden`. Geen afzonderlijk blokkerend punt. |
| Naam Tafel en afhankelijkheden | Voldoet. Tafel blijft onvertaald; geen vertaalbibliotheek toegevoegd. |
| Layout op 360 px | Geen probleem gevonden in de geteste standaardtoestanden in beide talen. |
| Geen fouten | Geen JavaScript-pagina-exceptions tijdens de uitgevoerde browsertests. `git diff --check` slaagt. |

## Testwijze en grenzen

Onafhankelijk getest met headless Google Chrome via Playwright op 360 × 800 px, met lokale lettertypen. Alle schermfuncties (`start`, `code`, `herstel`, `groepen`, `naam`, `kopie`, `afspraak`, `wacht`, `nee`, `home`, `uitnodigen`, `betaal`) en de vier home-tabbladen zijn in beide talen gerenderd met een gecontroleerde proefstaat. Geen elementen buiten de viewport of verborgen horizontale overflow gevonden. Een schermafbeelding van de Engelse kring met bestaande gegevens is visueel gecontroleerd: de titel breekt af over regels, de tafelkaart en navigatie blijven leesbaar.

De knoppen op start en Ik/Me zijn daadwerkelijk aangeklikt; bewaren en herladen zijn getest voor de vier genoemde browserlocales. Voor schermdekking is alleen in de tijdelijke, in het geheugen geserveerde testversie toegang tot de bestaande toestand/renderfuncties toegevoegd. `index.html` op schijf is niet aangepast. Dit was geen volledige kliktest van alle routes, bevestigingen en invoervarianten; de layoutuitspraak geldt voor de genoemde standaardtoestanden.

## Bestanden en lokaal verifiëren

Alleen `verslagen/9-tweetalig-review.md` is toegevoegd. Geen code gewijzigd. De review legt vast waar de gebruiker na een update een gemengde Nederlandse/Engelse interface krijgt.

Start lokaal met `python3 -m http.server 8000`, open `http://localhost:8000` en stel de viewport in op 360 × 800. Controleer taalwisselen en herladen met lege opslag, en voer daarna de reproductie met bestaande gegevens hierboven uit. Herbeoordeling is nodig na herstel van de oude proefgegevens.
