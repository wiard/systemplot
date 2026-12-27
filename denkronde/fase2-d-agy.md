# Beoordeling ontwerp (d): Signal met wallet en Merkle-journaal

## Kan het zonder instapketen?

Technisch wel, praktisch maar half. Een RFC 6962-journaal is alleen een geordende reeks hashes. Als geen enkel blad een borg, uitnodiger of andere deelnemer bevat, legt de boom niet vast wie voor wie instond. De chronologische instapvolgorde blijft wel permanent zichtbaar.

Daarnaast deelt de kring in de praktijk niet alleen de root. Om de boom bij te werken en afwezigen bij te praten, moeten telefoons alle bladen (of boomknopen) opslaan en doorgeven. Als alleen het betrokken lid het zout kent, kan niemand anders inhoudelijk controleren wat een nieuw blad betekent. De boom verifieert dan geen gedeelde werkelijkheid, alleen de aanwas van ondoorzichtige hashes.

## Welke gebeurtenissen mogen erin en welke niet?

Niet erin, ook niet gezouten: borgstellingen, uitnodigingen tussen leden, persoonsgegevens, Signal-identiteiten, aanwezigheidslijsten en uitsluitingen of conflicten. Zodra een lid zijn zout onthult of moet afgeven, wordt zo'n hash onweerlegbaar en gedateerd bewijs tegen anderen of over breuken.

Hooguit wel erin: een op zichzelf staand eigen toetredingsblad met alleen de eigen schuilnaam en een willekeurig zout van minstens 256 bits, of een anoniem kringbesluit zonder namen. Ook dan botst het met de kern van het project: een append-only log kan niets vergeten.

## Voegt de root iets toe of is het onnodige complexiteit?

De root voegt twee dingen toe die (a) niet heeft: detectie van gesplitste versies aan tafel, en achteraf bewijsbare ouderdom van een blad, zeker na verankering via OpenTimestamps in Bitcoin.

Voor Tafel is dat complexiteit zonder aantoonbare noodzaak. Een kleine kring die elkaar aan tafel ziet en Signal gebruikt, heeft geen cryptografisch archief nodig; geloofwaardige ontkenning is waardevoller dan onweerlegbaarheid. Bovendien haalt (d) de lekken terug die (a) juist schrapte: eigen wallet- en boomsoftware op elk toestel, sleutelverlies, conflicterende versies zodra twee leden tegelijk schrijven, lokale opslagrisico's en stille code-updates. OpenTimestamps voegt daar extern netwerkverkeer en publieke tijdstempels van kringactiviteit aan toe.

## Wat gebeurt er bij inbeslagname van één telefoon?

Naast de actuele Signal-ledenlijst uit (a) vallen de wallet, de eigen zouten en de lokale boomhashes in handen van de onderzoeker. Andermans bladen blijven onleesbaar zolang hun zouten genoeg entropie hebben en nooit gedeeld zijn. De eigen bladen van dit lid worden echter niet alleen leesbaar, maar via de root en eventuele Bitcoin-verankering ook wiskundig bewijsbaar authentiek en gedateerd.

De boom zelf onthult het totale aantal mutaties en hun volgorde. Ernstiger is het koppelrisico: wordt later een tweede telefoon in beslag genomen, dan bewijst een consistentiebewijs tussen beide roots wiskundig dat beide toestellen tot dezelfde kring behoorden, ook als een van de leden allang uit Signal is verdwenen.

## Oordeel

Niet invoeren. Ontwerp (d) vervangt eenvoud en vergeten door bewijsbaarheid, eigen software en blijvende sporen, zonder de zwakke plek van (a) te verhelpen.
