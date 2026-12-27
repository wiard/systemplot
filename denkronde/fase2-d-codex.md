# Beoordeling (d)

Advies: blijf bij (a). Een Merkle-journaal kan zonder introductieketen bestaan, maar alleen als die keten nergens invoer wordt. Ook een gezouten hash van ‘A en B stonden voor C in’ bewaart een vastlegging van die relatie. Verbergen is niet weglaten. Hetzelfde geldt voor verwijzingen waarmee afzonderlijke gebeurtenissen samen alsnog de keten vormen.

Toelaatbaar zijn hoogstens kringbrede, persoonsloze afspraken: een versie van gezamenlijke huisregels of een algemeen besluit over de werkwijze. Alleen als blijvend bewijs daarvan nodig is. Geen namen, sleutels, deelnemerslijsten, individuele ondertekeningen of verwijzingen naar persoonlijke gebeurtenissen. Ook zulke afspraken kunnen door inhoud of context herkenbaar zijn.

Niet opnemen: introducties, borgstellingen, uitnodigingen, toelatingen, uitsluitingen, aanwezigheid, stemmen per lid, betalingen en sleutelwissels per persoon. Evenmin hashes van berichten of documenten die deze informatie bevatten. Leg ook in wallets geen introductiebewijzen vast. De eis ‘zout alleen bij het betrokken lid’ past bovendien slecht bij een persoonsloos kringbesluit: wie is daar het betrokken lid?

Een publieke walletsleutel kan een schuilnaam zijn; de privésleutel moet geheim blijven. Een vaste sleutel maakt handelingen onderling verbindbaar, zeker bij hergebruik tussen kringen of voor betalingen. De wallet is dus geen anonimiteitsgarantie. Identiteit, kluis en betalen combineren vergroot de gevolgen van één toegankelijk toestel.

De root voegt een beperkte eigenschap toe: een controleerbare vastlegging van een bepaalde geordende reeks. Volgens [RFC 6962](https://www.rfc-editor.org/rfc/rfc6962) vragen controle op opname en controle op append-only groei verschillende bewijzen. Alleen roots vergelijken volstaat niet: bewaar ook boomgrootte, eerdere controlepunten en consistentiebewijzen. Gelijke roots betekenen dezelfde vastlegging, geen juiste inhoud of menselijke instemming. Verschillende roots kunnen gewoon verschillende synchronisatiestanden betekenen. Het ontwerp mist nog afspraken over volgorde, gelijktijdige toevoegingen en conflicten.

‘Alleen de root delen’ klopt alleen voor het vergelijken aan tafel. Voor bijwerken moeten ook bladhashes of bewijzen worden uitgewisseld en ergens beschikbaar blijven. Zonder inhoud en zout controleert een afwezige de boomstructuur, niet wat er besloten is. De reeks bewaart bovendien aantal en volgorde; waargenomen veranderingen kunnen activiteit verraden.

[OpenTimestamps](https://opentimestamps.org/) kan later aantonen dat de vastlegging uiterlijk vóór een bepaald tijdstip bestond. Het bewijst geen toestemming, waarheid of volledigheid. Bewaar daarvoor ook het tijdstempelbewijs. Verankering herstelt geen ontbrekende gegevens.

Bij inbeslagname van een toegankelijk toestel kunnen walletinhoud, zouten, sleutels, lokale bewijzen en Signal-sporen samen zichtbaar worden. Daarmee worden de lokaal bewaarde vastleggingen herkenbaar; andere bladen niet automatisch. Een vergrendeld toestel biedt bescherming afhankelijk van de beveiliging. Verlies van het enige zout maakt inhoud later mogelijk onbewijsbaar. Wissen haalt gedeelde hashes en verankeringen niet terug.

(d) levert extra bewijsgeheugen en beheerlast. Voor vertrouwen aan tafel is nog geen noodzaak aangetoond. Bouw het pas na een concreet geschil dat (a) onvoldoende kan oplossen, en beperk het dan tot persoonsloze afspraken.
