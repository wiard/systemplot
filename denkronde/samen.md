# Samenvatting denkronde

Codex en agy beantwoordden onafhankelijk de zes vragen. Hieronder waar ze overeenkomen, waar ze verschillen, welke gaten ze vonden, en welke vragen alleen de eigenaar kan beantwoorden.

## Waar ze het eens zijn

Beide denkers komen tot dezelfde kernkritiek: de voorlopige oplossingen (MLS, Shamir, intrekkingslijsten, vertrouwensketens) bouwen precies het geheugen en het midden terug dat de app wilde schrappen. MLS is een database in vermomming. Een intrekkingslijst op Nostr of Bitcoin is letterlijk eeuwig geheugen. Shamir verdeelt sleutelbewaring maar werkt slecht bij wisselende leden. Zero-knowledge is te zwaar.

Ze noemen dezelfde onbedoelde sporen: localStorage is een lokale database. Links laten sporen achter in browsergeschiedenis, klembord, link-previews en het verstuurkanaal. De hash in de link beschermt niets; wie de link wijzigt, berekent gewoon een nieuwe hash. GitHub Pages logt IP-adressen en tijdstippen. Signal verplaatst het gesprek maar bewaart zelf ledenlijsten en chatgeschiedenis. "Alles wissen" wist alleen de eigen opslag, niet kopieën elders.

Beide stellen dat vertrouwen ontstaat door ontmoeting, niet door software. Een handtekening of certificaat bewijst een verklaring, geen goede bedoelingen of actuele betrouwbaarheid.

Hun voorstel is gelijk: begin met minder. Tijdelijke tafels of opnieuw uitnodigen is beter dan complexe uitsluitingsmechanismen. Bouw herstel pas als verlies aantoonbaar onaanvaardbaar blijkt. Als opslag nodig is: korte vervaltermijnen, consume-on-read, geen ID's of relaties.

## Waar ze verschillen

Codex stelt expliciet voor de walletfunctie te schrappen: zelfs een adresveld suggereert ondersteuning die de app niet waarmaakt. Agy noemt dit niet.

Codex formuleert zijn voorstel als "maak Tafel voorlopig een uitnodiging voor één ontmoeting; een blijvende kring kan buiten Tafel ontstaan." Agy trekt een vergelijkbare conclusie maar laat ruimte voor een "verse uitnodiging" bij een breuk, binnen dezelfde app.

Agy noemt QR-codes op tafel expliciet als storend voor het fysieke gesprek. Codex zegt "laat de ontmoeting sociaal zijn zonder verplicht gegevensritueel", wat hetzelfde bedoelt maar minder specifiek is.

Agy benadrukt dat frictie wenselijk is: het remt snelle groei, vrijblijvendheid en infiltratie. Codex zegt hetzelfde minder expliciet.

## Gaten die ze vonden

**In laag 1 (draagbaar vertrouwen):**
- De keten A → B → C is een blijvende sociale graaf. Eén in beslag genomen toestel verraadt de hele lijn.
- Wie vertrouwt A? Het anker van de keten ontbreekt.
- Wat gebeurt er met C als B wordt uitgesloten?

**In laag 2 (ontmoeting als synchronisatie):**
- QR-uitwisseling synchroniseert alleen aanwezigen. Wie door ziekte of reis mist, raakt uit sync.
- Tegenstrijdige groepsversies verdwijnen niet vanzelf.
- Aanwezigheid bewijst geen toestemming.

**In laag 3 (vergetend doorgeefluik):**
- Ongelezen berichten moeten ergens wachten. Ophalen is niet hetzelfde als ontvangst door alle apparaten.
- Een tweede brievenbus verdubbelt aanvalsoppervlak en timing-metadata.
- Signal is al een versleuteld doorgeefluik met groepsbeheer; een eigen brievenbus is overbodig.

**In de techniek:**
- De SHA-256-hash in de link beschermt niets; het is geen handtekening.
- Een web-app is bij elk bezoek geruisloos vervangbaar; één kwaadaardige update kan localStorage leeghalen.
- localStorage staat onversleuteld op schijf en kan in OS-backups terechtkomen.

## Vragen voor de eigenaar

Beide denkers stellen vragen die raken aan het doel van Tafel. Geen van hen kan of mag die beantwoorden.

1. Is Tafel bedoeld voor eenmalige ontmoetingen of duurzame kringen? Het verschil bepaalt hoeveel geheugen aanvaardbaar is.
2. Is het verlies van herstel, archief en vindbaarheid acceptabel, of moet Tafel daar later toch iets voor bouwen?
3. Moet de walletfunctie blijven? Zelfs een adresveld wekt verwachtingen die de app niet waarmaakt.
4. Is vindbaarheid voor vreemden expliciet buiten scope, of wil de eigenaar dat later toch ondersteunen?
5. Hoe gaat de kring om met afwezigen? Wie een ontmoeting mist, mist de synchronisatie.
6. Is hosting op GitHub Pages acceptabel gezien de metadata die GitHub logt, of is een eigen server nodig?
7. Moet de app het upgraderisico benoemen (elke update kan localStorage leeghalen), of is dat te technisch?
