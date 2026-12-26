# Fase 2: Waar mag het geheugen van een blijvende kring wonen?

Een blijvende kring heeft minimaal geheugen nodig: wie hoort er nu bij, en hoe bereiken we elkaar tussen ontmoetingen? Eén gat uit `samen.md` raakt alle drie de plekken: **de keten A → B → C moet weg**. Zolang telefoons die keten bewaren, verraadt één in beslag genomen toestel niet alleen de huidige leden, maar de hele instapgeschiedenis — met of zonder server. Bovendien ontbreekt een anker (wie vertrouwt A?) en blijft C’s status onduidelijk zodra B vertrekt.

## Vergelijking

### (a) Alleen telefoons plus Signal
Geen nieuw midden, geen tweede doorgeefluik, geen dubbele timing-metadata. Signal vangt afwezigen en asynchrone berichten op zonder eigen infrastructuur en voorkomt tegenstrijdige groepsversies. De grote gebruikersbasis verbergt dat iemand Tafel gebruikt.

De lekken zitten op het toestel en in de weblaag. Signal bewaart op elke telefoon een actuele ledenlijst en (zonder korte auto-wis) chatgeschiedenis; "alles wissen" wist niets bij anderen. Extra app-opslag in `localStorage` staat onversleuteld op schijf en mogelijk in OS-backups. Uitnodigingslinks lekken via browsergeschiedenis, klembord en previews (en een losse SHA-256-hash beschermt niets). GitHub Pages logt IP’s en tijdstippen en laat stil vervangbare webcode toe die lokale opslag kan leeghalen. Bij inbeslagname van één toestel zijn de huidige Signal-leden direct bekend — plus de hele sociale graaf als A → B → C erop staat.

### (b) Nostr-relays
De slechtste plek voor een vergetende kring. Relays garanderen geen verwijdering; één archiverende relay maakt events praktisch eeuwig. Ook bij versleutelde inhoud blijven tijdstippen, formaten, sleutels en verkeerspatronen publiek te verzamelen. Ketens A → B → C of intrekkingslijsten op Nostr maken relaties en breuken blijvend reconstrueerbaar. Bij inbeslagname ontsluit één privésleutel mogelijk het hele externe relay-archief, terwijl naast Signal een tweede metadatakanaal ontstaat.

### (c) Eigen kleine server (korte vervaltermijn, alleen versleutelde gegevens)
Beter dan Nostr: geen publieke meelezers en korte vervaltijden in RAM zijn afdwingbaar. Toch ontstaan drie lekken. Ten eerste ziet de server (en hoster/ISP) IP’s en timing: elk bezoek verraadt Tafel-gebruik, en gelijktijdige verbindingen tonen groepsgrenzen zonder inhoud. Ten tweede is een eigen server een direct doelwit: bij beslag of inbraak kan één zwijgende code-update sleutels en `localStorage` van alle bezoekers aftappen. Ten derde werkt wissen na ophalen niet bij groepen of meerdere apparaten, terwijl wachten op zieken en reizigers alsnog een blijvende wachtrij bouwt. Naast Signal verdubbelt dit aanvalsoppervlak en metadata.

## Welke plek lekt het minst?

**(a) Alleen telefoons plus Signal** — mits Tafel zelf vrijwel leeg blijft: geen A → B → C-ketens, geen `localStorage`-database en geen eigen brievenbus. De telefoon blijft altijd het zwakste punt bij inbeslagname; een relay of eigen server voegt alleen extra lekken en doelwitten toe. Met alleen Signal (verdwijnende berichten aan, gebruikersnamen aan) lekt één in beslag genomen toestel hooguit de *actuele* kring, niet de herkomstgraaf of een extern archief.

## Wat de kring dan moet accepteren

- **Geen herkomstbewijs of archief.** Vertrouwen en uitsluiting blijven mensenwerk aan tafel, zonder ketens of intrekkingen in software.
- **Ledenlijst ligt op elk toestel.** Inbeslagname bij één lid onthult de huidige kring; lokaal wissen beschermt niet tegen kopieën bij anderen.
- **Afhankelijkheid van Signal.** Telefoonnummerregistratie en een externe aanbieder zijn de prijs voor geen eigen doelwit en een grote anonimiteitsset.
- **Frictie bij verlies en breuk.** Telefoon kwijt betekent opnieuw binnenkomen aan tafel; uitsluiting betekent een nieuwe groep starten.
- **Websporen bij uitnodigen.** Zolang links en een gehoste webpagina bestaan, blijven hostinglogs, linksporen en het upgraderisico aanwezig.
