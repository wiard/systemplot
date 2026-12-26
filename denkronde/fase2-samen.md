# Samenvatting denkronde fase 2

Codex en agy beantwoordden onafhankelijk de vraag: waar moet het geheugen van een blijvende kring wonen? Hieronder waar ze overeenkomen, waar ze verschillen, en welke vragen alleen de eigenaar kan beantwoorden.

## Waar ze het eens zijn

Beide denkers komen tot dezelfde conclusie: **(a) telefoons plus Signal** lekt het minst, mits Tafel zelf de keten A → B → C schrapt. De onderbouwing is identiek:

- De keten A → B → C moet weg. Zolang telefoons die keten bewaren, verraadt één in beslag genomen toestel de hele instapgeschiedenis. Geen server of relay verandert dat.
- Signal is al een versleuteld doorgeefluik met groepsbeheer. Een eigen brievenbus of server verdubbelt aanvalsoppervlak en timing-metadata.
- Nostr is de slechtste plek. Publicatie vergroot het aantal mogelijke bewaarders; verwijdering is een verzoek, geen garantie. Intrekkingslijsten maken breuken blijvend reconstrueerbaar.
- Een eigen server kan het geheugen strakst begrenzen, maar voegt een herkenbaar doelwit, beheerlast en een observatiepunt toe naast Signal. Gebruik hem alleen als hij een aantoonbaar noodzakelijke functie vervult.

Beide stellen dat Signal de ledenlijst op elk toestel bewaart, maar die niet aan de dienst zelf toont. De restsporen (localStorage, linksporen, hostinglogs, vervangbare webcode) blijven bij alle drie de plekken aanwezig.

## Waar ze verschillen

- Codex benoemt expliciet dat MLS en Shamir niet de sociale graaf oplossen; ze verplaatsen alleen sleutelbeheer. agy noemt dit minder expliciet.
- agy benadrukt sterker het risico van stille code-updates: één kwaadaardige update kan localStorage leeghalen. Codex noemt dit als een van de aparte gaten, maar legt er minder nadruk op.
- Codex formuleert het advies als "geen automatisch gezag voor A als ketenanker; uitsluiting van B beslist niets over C, beoordeel C afzonderlijk." agy zegt hetzelfde korter: "vertrouwen en uitsluiting blijven mensenwerk aan tafel."

## Vragen voor de eigenaar

Beide denkers stellen vragen die raken aan het doel van Tafel. Geen van hen kan of mag die beantwoorden.

1. Is het acceptabel dat de kring geen bewijsbare herkomst of archief heeft? Vertrouwen en uitsluiting blijven dan mensenwerk zonder software-ondersteuning.
2. Hoe gaat de kring om met verlies? Telefoon kwijt betekent opnieuw binnenkomen aan tafel, niet automatisch herstel.
3. Is afhankelijkheid van Signal (telefoonnummerregistratie, externe aanbieder) acceptabel als prijs voor geen eigen doelwit?
4. Hoeveel frictie bij breuk is aanvaardbaar? Uitsluiting kan betekenen: nieuwe groep starten, niet softwarematig iemand verwijderen.
5. Blijft de gehoste webpagina met uitnodigingslinks? Die brengt hostinglogs, linksporen en het upgraderisico mee.
