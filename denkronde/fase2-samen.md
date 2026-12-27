# Samenvatting denkronde fase 2

Codex en agy beantwoordden onafhankelijk de vraag: waar moet het geheugen van een blijvende kring wonen? Hieronder waar ze overeenkomen, waar ze verschillen, en welke vragen alleen de eigenaar kan beantwoorden.

## Waar ze het eens zijn over (a), (b) en (c)

Beide denkers komen tot dezelfde conclusie: **(a) telefoons plus Signal** lekt het minst, mits Tafel zelf de keten A → B → C schrapt. De onderbouwing is identiek:

- De keten A → B → C moet weg. Zolang telefoons die keten bewaren, verraadt één in beslag genomen toestel de hele instapgeschiedenis. Geen server of relay verandert dat.
- Signal is al een versleuteld doorgeefluik met groepsbeheer. Een eigen brievenbus of server verdubbelt aanvalsoppervlak en timing-metadata.
- Nostr is de slechtste plek. Publicatie vergroot het aantal mogelijke bewaarders; verwijdering is een verzoek, geen garantie. Intrekkingslijsten maken breuken blijvend reconstrueerbaar.
- Een eigen server kan het geheugen strakst begrenzen, maar voegt een herkenbaar doelwit, beheerlast en een observatiepunt toe naast Signal. Gebruik hem alleen als hij een aantoonbaar noodzakelijke functie vervult.

Beide stellen dat Signal de ledenlijst op elk toestel bewaart, maar die niet aan de dienst zelf toont. De restsporen (localStorage, linksporen, hostinglogs, vervangbare webcode) blijven bij alle drie de plekken aanwezig.

## Waar ze verschillen over (a), (b) en (c)

- Codex benoemt expliciet dat MLS en Shamir niet de sociale graaf oplossen; ze verplaatsen alleen sleutelbeheer. agy noemt dit minder expliciet.
- agy benadrukt sterker het risico van stille code-updates: één kwaadaardige update kan localStorage leeghalen. Codex noemt dit als een van de aparte gaten, maar legt er minder nadruk op.
- Codex formuleert het advies als "geen automatisch gezag voor A als ketenanker; uitsluiting van B beslist niets over C, beoordeel C afzonderlijk." agy zegt hetzelfde korter: "vertrouwen en uitsluiting blijven mensenwerk aan tafel."

---

## Oordeel over (d): wallet met Merkle-journaal

Beide adviseren om bij (a) te blijven. Ontwerp (d) voegt een persoonlijke wallet als identiteit en kluis toe, plus een append-only Merkle-journaal met gezouten hashes per kring. Zie fase2-d-codex.md en fase2-d-agy.md voor de volledige beoordelingen.

### Waar ze het eens zijn

Een journaal zonder instapketen is technisch mogelijk, maar alleen als die keten nergens invoer wordt. Ook een gezouten hash van "A en B stonden voor C in" bewaart een vastlegging van die relatie. Verbergen is niet weglaten. De chronologische instapvolgorde blijft hoe dan ook zichtbaar in de append-only structuur.

Bij inbeslagname van één telefoon vallen walletinhoud, zouten, sleutels en lokale boomhashes bloot. Ernstiger is het koppelrisico: wordt later een tweede toestel in beslag genomen, dan bewijst een consistentiebewijs tussen beide roots wiskundig dat beide toestellen tot dezelfde kring behoorden, ook als een van de leden allang uit Signal is verdwenen.

De root voegt twee eigenschappen toe die (a) niet heeft: detectie van gesplitste versies aan tafel, en achteraf bewijsbare ouderdom via OpenTimestamps. Beide denkers concluderen dat dit complexiteit is zonder aantoonbare noodzaak. Geloofwaardige ontkenning is waardevoller dan onweerlegbaarheid. Het journaal herintroduceert eigen client-software, opslagrisico's en publieke netwerksporen die (a) juist schrapte.

### Wat wel en niet in het journaal mag

**Niet opnemen**, ook niet als gezouten hash: borgstellingen, uitnodigingen tussen leden, persoonsgegevens, Signal-identiteiten, aanwezigheidslijsten, uitsluitingen, conflicten, stemmen per lid, betalingen, sleutelwissels per persoon, en hashes van berichten die deze informatie bevatten.

**Hooguit wel**, als blijvend bewijs nodig is: een op zichzelf staand eigen toetredingsblad met alleen de eigen schuilnaam en een willekeurig zout, of een persoonsloze kringafspraak zoals huisregels of werkwijze. Maar ook zulke afspraken kunnen door inhoud of context herkenbaar zijn.

### Waar ze verschillen

- Codex merkt op dat de eis "zout alleen bij het betrokken lid" slecht past bij persoonsloze kringbesluiten: wie is daar het betrokken lid?
- Codex benadrukt dat alleen roots vergelijken niet volstaat; ook boomgrootte, eerdere controlepunten en consistentiebewijzen moeten ergens bewaard blijven. agy noemt dit korter: "de kring deelt in de praktijk niet alleen de root."
- agy stelt dat het journaal geloofwaardige ontkenning vervangt door wiskundig bewijs. Codex formuleert het voorzichtiger: bouw dit pas na een concreet geschil dat (a) onvoldoende kan oplossen.

---

## Vragen voor de eigenaar

Beide denkers stellen vragen die raken aan het doel van Tafel. Geen van hen kan of mag die beantwoorden.

### Over (a), (b) en (c)

1. Is het acceptabel dat de kring geen bewijsbare herkomst of archief heeft? Vertrouwen en uitsluiting blijven dan mensenwerk zonder software-ondersteuning.
2. Hoe gaat de kring om met verlies? Telefoon kwijt betekent opnieuw binnenkomen aan tafel, niet automatisch herstel.
3. Is afhankelijkheid van Signal (telefoonnummerregistratie, externe aanbieder) acceptabel als prijs voor geen eigen doelwit?
4. Hoeveel frictie bij breuk is aanvaardbaar? Uitsluiting kan betekenen: nieuwe groep starten, niet softwarematig iemand verwijderen.
5. Blijft de gehoste webpagina met uitnodigingslinks? Die brengt hostinglogs, linksporen en het upgraderisico mee.

### Over (d)

6. Is detectie van gesplitste versies aan tafel en bewijsbare ouderdom via OpenTimestamps nodig, of is geloofwaardige ontkenning waardevoller?
7. Accepteert de kring extra software (wallet, boom, OpenTimestamps-client) met bijbehorende opslagrisico's en netwerksporen?
8. Is er een concreet geschil denkbaar dat (a) onvoldoende kan oplossen en waarvoor een journaal nodig zou zijn?
