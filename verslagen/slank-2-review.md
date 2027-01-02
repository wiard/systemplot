# Slank 2 — interne dirigent-beoordeling

Beoordelaar: afzonderlijke interne agent in de rol van dirigent, 2 januari 2027. Dit is geen agy-beoordeling. De automatische goedkeuringscontrole blokkeerde de externe agy-aanroep wegens mogelijke overdracht van lokale broncode; deze beoordeling gebruikt uitsluitend de lokale werkboom.

## Oordeel

**GOEDGEKEURD voor de functionele diff na herstel.** Geen open blokkerende bevindingen. De bouwer blijft verantwoordelijk voor het afronden en vastleggen van de volledige regressierun op deze laatste diff; die runtime-uitkomst is geen zelfstandig door deze beoordelaar uitgevoerde test.

## Herstelde bevinding

De eerste diff gaf ieder historisch id dat niet in de lokale `leden` stond het label ‘vertrokken’. Een boekingsscan beheert echter geen lidmaatschap: ook een actief, nog niet wederzijds gescand lid kan zo ontbreken. Dat leverde een onjuist label op.

Het herstel gebruikt een beperkte `departed`-lijst in de versleutelde groepsgegevens, uitsluitend toegevoegd bij daadwerkelijk lokaal vertrek met een open tekort. Er is geen vertrekdatum, uitvoerder of gebeurtenissenlog toegevoegd. Het label vereist bovendien een werkelijk lokaal berekend tekort en het ontbreken van actief lidmaatschap. Een onbekend boekingslid krijgt geen vertreklabel.

Bij ontvangst van een groepscode blijven vertrekmarkers behouden als de boekingen ontbreken. De uitnodiging bevat geen boekingen; het ontbreken ervan bewijst dus geen afwikkeling. Na de daaropvolgende bijwerkreeks kan het tekort weer correct met ‘vertrokken’ worden getoond. Actief herintreden verwijdert de marker. Bij een lokaal afgewikkeld saldo verdwijnt het zichtbare label; de marker blijft behouden voor later ontvangen ontbrekende boekingen.

De nieuwe regressies controleren zowel het actieve maar onbekende boekingslid als een echte ontvangende derde telefoon die eerst de groepscode zonder boekingen scant en daarna de boekingen bijwerkt.

## Controle van de opdracht

| Punt | Beoordeling |
|---|---|
| UTC-verzendmoment binnen de vaste envelop | Gehele epochminuten staan uitsluitend in de versleutelde inhoud. De bestaande opvulling en pakketgrootte blijven behouden; het moment wordt niet in de toestand opgeslagen. |
| Oud bericht en oude code rood | Boven 1440 minuten verschijnt de NL/EN-melding. Bij oude code rood blijft de alarmtekst leeg. Oudere berichtformaten blijven leesbaar zonder verzonnen verzenddatum. |
| Herhaalde boeking en oudere afspraak | Een losse reeds bekende boeking geeft geen nieuwe melding of opslagmutatie. Lagere en gelijke afspraakversies vervangen de lokale afspraak niet; alleen een hogere versie wordt overgenomen. |
| Vertrek | De afrekening verschijnt eerst. Verrekend en Borg verrekend gebruiken het gewone boekingsformulier en een ondertekende QR. Alleen de aparte vervolgactie en bevestiging vernieuwen de sleutel. Afrekenen is vrijwillig; een open tekort blijft zichtbaar. |
| Tweede bijwerkbeurt | Na voltooiing van de bijwerkreeks verschijnt de voorgestelde tweede beurt met één knop naar `showCurrent`. |
| Code rood als groepsinstelling | Eigen volgnummer, opgenomen in uitnodiging en bijwerkreeks, ook zonder boekingen. Lange betekenissen gebruiken begrensde fragmenten. Lagere/gelijk genummerde instellingen overschrijven niets. |

Alle tien gevraagde scenario’s hebben bijbehorende assertions in `testen/systemplot-slank.cjs`. De bestaande NL/EN- en schermmaatlus blijft intact, evenals de regressies voor offline installatie en expliciete cache-update 33 naar 34. App- en cacheversie zijn 34.

## Zelf uitgevoerde verificatie

- Inspectie van de opdracht, CLAUDE.md, besluit 29 en de lokale diff van `index.html`, `sw.js` en de tests.
- `git diff --check`: geslaagd.
- `node --check testen/systemplot-slank.cjs`: geslaagd.
- Inline-JavaScript-syntaxcontrole met `vm.Script`: geslaagd.
- Lokale Node-proef op de afreken-/label-functies: onbekend actief lid heeft geen label; expliciete vertrekmarker plus tekort wel; ontbrekende boekingen wissen de marker niet; een afgewikkeld saldo toont geen label. Geslaagd.

Er zijn tijdens deze review geen browsersuites gestart. De bouwer heeft de eerste run van alle vijftien testingangen groen gemeld en voert na de reviewcorrectie de runtimecontroles opnieuw uit. Voor de definitieve uitvoerresultaten geldt het bouwverslag. Native Safari en camerascans op fysieke telefoons zijn hiermee niet zelfstandig beoordeeld. Er is geen appcode gewijzigd of commit gemaakt door deze beoordelaar.
