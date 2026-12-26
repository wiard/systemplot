# Tafel, de lege app: uitgangspunt voor de denkronde

Stand: 26 december 2026. Uitgedacht door de eigenaar, samen met Claude.
Dit is denkmateriaal, geen besluit. Besluiten neemt alleen de eigenaar.

## Het idee

Tafel brengt gelijkgestemden bij elkaar: eerst aan tafel, in het echt, daarna in een kring die langzaam groeit omdat ieder lid zelf iemand uitnodigt. De app is bewust leeg. Hij heeft geen database, geen accounts, voert geen gesprekken en laat geen geld door zich heen gaan. Hij brengt mensen samen en laat ze dan los.

De leegte is geen gebrek maar de kern. Wat er niet is, kan niet lekken, niet verkocht worden en niet in beslag genomen worden. Een tafel brengt mensen bij elkaar en onthoudt niets van wat er gezegd is.

De intuïtie van de eigenaar: alles wat een lege app lastig maakt, is op te lossen met code of andere methoden.

## Het principe: end-to-end

Het midden is dom en vergeet. Het geheugen zit aan de randen, bij de mensen zelf (Saltzer, Reed en Clark, 1984). Zo werken het internet, Signal, Bitcoin-wallets en Nostr: het midden geeft door, de randen onthouden.

## Wat de proefversie nu doet

- Het is een webpagina op GitHub Pages (systemplot.com), alleen voor de telefoon.
- Alles staat in de telefoon zelf (localStorage), via één opslagmodule, zodat die later te vervangen is.
- Een uitnodiging is een link. De groepsgegevens staan achter het #-teken, dat de browser niet naar de server stuurt, met een SHA-256-hash erbij zodat niemand de link onderweg kan wijzigen.
- Het gesprek gaat via een Signal-groepslink, niet via WhatsApp, omdat WhatsApp de telefoonnummers aan alle leden toont.
- Betalen gaat van wallet naar wallet. De app toont alleen een adres dat de gebruiker zelf invoert, bewaart niets en verstuurt nooit zelf geld.
- Er is een knop "Alles wissen".
- De app doet geen externe verzoeken: geen analytics, geen lettertypen van andere servers.
- Deze versie test alleen of de gebruikersstroom werkt. Leden zien elkaar na de uitnodiging nog niet.

## Drie lagen voor een lege app die toch werkt

**1. Vertrouwen dragen mensen zelf mee.**
Een uitnodiging wordt een ondertekende verklaring: "Ik, schuilnaam A, sta in voor B voor deze groep." B bewaart die op zijn telefoon. Nodigt B iemand uit, dan krijgt die de keten A → B → C mee. Iedereen kan de keten controleren zonder server, zoals bij certificaten op het web. Er is geen ledenlijst nodig, alleen bewijzen die mensen bij zich dragen.

**2. De ontmoeting is het synchronisatiemoment.**
Tafel draait om fysiek afspreken. Aan tafel liggen de telefoons naast elkaar en kunnen ze handtekeningen en groepsgegevens uitwisselen via een QR-code, zonder internet. Wie elkaar gezien heeft, weet van elkaar. De database is de ontmoeting.

**3. Wat ertussen moet, gaat via een doorgeefluik dat vergeet.**
Het gesprek gaat via Signal. Is later meer nodig, zoals een melding "er is een nieuw lid", dan gaat dat via een versleutelde brievenbus die berichten na ophalen weggooit. De server ziet alleen versleutelde pakjes die verdwijnen.

## De drie moeilijke punten, met kandidaat-oplossingen

Elke oplossing in code voegt een klein beetje geheugen of een gedeelde plek toe. De vraag is steeds waar dat het minst pijn doet.

| Probleem | Kandidaat-oplossingen | Wat het kost aan leegte |
|---|---|---|
| Iemand eruit zetten | Handtekeningen met een vervaldatum die bij elke ontmoeting vernieuwd worden; wie buitengesloten wordt, krijgt geen nieuwe. Groepssleutels volgens MLS (RFC 9420): verwijderen geeft meteen een nieuwe sleutel. Openbare intrekkingslijst met alleen hashes (Nostr-relay of verankerd in Bitcoin). | Vervaldatum: je moet elkaar regelmatig zien. MLS: een doorgeefluik voor versleutelde pakjes. Intrekkingslijst: openbaar dát er iemand is ingetrokken. |
| Vreemden vinden | Een uithangbord per groep met alleen het symbool en een korte zin; een lid beslist of het iemand ontmoet. Later zero-knowledge-bewijzen ("ik ben lid van een kring", zonder te zeggen welke). | Het bestaan van de groep is zichtbaar. Zero-knowledge is zwaar werk. |
| Telefoon kwijt | Sociaal herstel met Shamir secret sharing: de sleutel in stukken over drie groepsleden, twee van de drie kunnen hem terugzetten. Een versleuteld reservebestand. Passkeys via iCloud of Google. | Sociaal herstel: de groep moet meewerken. Reservebestand: mensen verliezen bestanden. Passkeys: Apple of Google bewaart toch iets. |

Voorlopige lezing: vervaldatum, MLS en sociaal herstel lossen samen de drie punten op zonder dat het midden iets onthoudt. Het zijn alle drie bestaande, beproefde technieken.

## Wat nog open is (alleen de eigenaar beslist)

- Besluit 1 en 2 (wie instond voor wie, hoe het instemmen werkt) gelden pas vanaf de versie met gedeelde gegevens.
- Besluit 3 tot en met 6, waaronder de naam, zijn open.
- Hoeveel metadata is aanvaardbaar? Ook versleutelde doorgeefluiken zien wie met wie praat en wanneer.
- Later: Nostr-relays, een eigen versleutelde brievenbus, of iets anders?

## Vragen aan de denkers

Denk vanuit weglaten, niet vanuit toevoegen.

1. Wat moet een lege app minimaal kunnen om vertrouwen te wekken tussen vreemden?
2. Waar sluipt toch geheugen of een spoor binnen zonder dat je het merkt (links, metadata, logboeken van GitHub, telefoons, Signal)?
3. Wat verliest een gebruiker door de leegte, en is dat aanvaardbaar?
4. Kloppen de drie lagen? Waar breken ze?
5. Kloppen de kandidaat-oplossingen voor de drie moeilijke punten? Is er een betere, die nog minder onthoudt?
6. Als er later toch een database komt: hoe blijft die zo leeg mogelijk?
