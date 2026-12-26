# Een blijvende kring met weinig geheugen

**Advies: kies (a), telefoons plus Signal, zonder aparte Tafel-administratie.** Dat voegt het minste opslag en beheer toe. Het is geen garantie op de minste metadata onder ieder dreigingsmodel. Bij inbeslagname bepaalt vooral wat een toegankelijk toestel bevat hoeveel van de kring blootligt. Een eigen server verandert dat niet.

## De sociale graaf

Bewaar nergens de keten A → B → C. Ook versleuteld op C's telefoon blijft zij een route naar A en B zodra iemand het toestel kan openen. Eén toestel onthult de bewaarde lijn, niet noodzakelijk het hele netwerk. Meerdere toestellen en gesprekken kunnen lijnen verbinden.

Schrap daarom overdraagbare introductiebewijzen en een blijvend register van wie voor wie instond. Laat toelating een actuele, expliciete beslissing van de kring zijn. A krijgt geen automatisch gezag als ketenanker. Uitsluiting van B beslist niets over C; beoordeel C afzonderlijk. Dit kost controleerbare herkomst. Een ledenlijst en gesprekken blijven ook zonder introductieketen sociale informatie.

## (a) Telefoons plus Signal

Gebruik één gespreksgroep, korte berichttermijnen en geen tweede ledenbestand in Tafel. Correctie op de context: Signal verbergt groepslidmaatschap voor de dienst; leden kennen de groep wel op hun toestellen ([Signal](https://signal.org/blog/signal-private-group-system/)).

Daar zitten de belangrijkste resterende risico's: groepsleden, recente gesprekken, uitnodigingen, meldingen, gekoppelde apparaten en eventuele reservekopieën. Verdwijnen is geen bescherming tegen iemand die kopieert. “Alles wissen” kan niets elders terughalen. Onversleutelde localStorage, linksporen en vervangbare webcode blijven aparte gaten; Signal dicht die niet.

De kring accepteert afhankelijkheid van Signal, zichtbaarheid tussen leden en verlies van oude afspraken. Geen digitale introductiegeschiedenis betekent ook geen achteraf controleerbaar bewijs van toelating.

## (b) Nostr-relays

Openbare relays zijn de slechtste standaardplek voor dit doel. Publicatie vergroot het aantal mogelijke bewaarders. Versleutelde inhoud maakt zichtbare sleutels, tijdstippen en eventuele verwijzingen niet vanzelf onzichtbaar. Hergebruik kan activiteiten verbinden.

Verwijdering is een verzoek, geen terughaalactie ([NIP-09](https://github.com/nostr-protocol/nips/blob/master/09.md)). Ook een vervaldatum garandeert geen verwijdering; relays mogen verlopen berichten bewaren ([NIP-40](https://github.com/nostr-protocol/nips/blob/master/40.md)). Publiceer zeker geen introductieketens of intrekkingsregisters. Een besloten relay met streng beheer nadert optie (c), inclusief haar beheerverantwoordelijkheid.

De kring krijgt uitwijkmogelijkheden, maar accepteert minder controle over kopieën en wissen.

## (c) Een eigen kleine server

Deze kan het centrale geheugen het strakst begrenzen, mits versleuteling end-to-end gebeurt en sleutels uitsluitend bij leden blijven. Opslagversleuteling met serversleutels is onvoldoende. Bewaar alleen noodzakelijke pakketjes, met een harde maximumduur; neem logboeken, back-ups en hosting mee. Geen introductieketens, herstelarchief of blijvende relatie-ID's.

De server ziet tijdens gebruik nog verbindingen, timing en pakketgroottes. Observatie kan daaruit relaties afleiden. Hij vormt één herkenbaar doelwit en vraagt onderhoud. Ophalen bewijst geen ontvangst op alle apparaten; te vroeg wissen verliest berichten, langer wachten bewaart meer.

Gebruik hem alleen als hij een aantoonbaar noodzakelijke functie vervult, liefst als vervanging van een kanaal. Naast Signal voegt hij een observatiepunt toe.

## Wat de kring moet accepteren

Voor deze kring lekt **(a) met geschrapte ketens** naar verwachting het minst door eenvoud. Accepteer opnieuw uitnodigen na verlies, geen herstelarchief en geen gegarandeerde synchronisatie van afwezigen. Maak actuele afspraken expliciet; aanwezigheid is geen toestemming. Snelle uitsluiting vraagt gedeelde actuele toegangsinformatie en wist eerdere kennis niet. Blijvende sociale samenhang kan; blijvend digitaal bewijs daarvan moet verdwijnen.
