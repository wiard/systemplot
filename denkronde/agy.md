# Kritische reflectie: Tafel, de lege app

De sterkste gedachte in het uitgangspunt is weglaten. De grootste valkuil zit in de voorlopige oplossingen: die bouwen via cryptografie precies het geheugen, de complexiteit en het midden terug dat de app wilde schrappen.

## 1. Wat moet een lege app minimaal kunnen om vertrouwen te wekken?
Niets mag suggereren dat *software* vertrouwen schept; dat ontstaat aan tafel via een bekende. Minimaal nodig is één ding: een eenmalige, lokaal gemaakte uitnodiging met plek en tijd, plus radicale eerlijkheid over de leegte (geen account, leesbare broncode, directe wisknop). Geen profielen, geen badges, geen stamboom.

## 2. Waar sluipt toch geheugen of een spoor binnen?
- **Hosting en browser:** GitHub Pages, DNS en TLS loggen IP-adressen en tijdstippen. Een web-app is bovendien bij elk bezoek geruisloos vervangbaar: één kwaadaardige update kan `localStorage` leeghalen.
- **Uitnodigingslinks:** Het `#`-fragment gaat niet naar GitHub, maar wél naar browsergeschiedenis, klembordsynchronisatie, link-previews van chatapps en het verstuurkanaal. En een kale SHA-256-hash in dezelfde link beschermt nergens tegen: wie de link wijzigt, berekent simpelweg een nieuwe hash.
- **Telefoons en Signal:** `localStorage` staat onversleuteld op schijf en belandt soms in OS-backups. Signal voorkomt meelezen, maar bewaart op elk toestel een blijvende ledenlijst en chatgeschiedenis en koppelt contactmomenten.
- **Vertrouwensketens:** Een keten A → B → C is geen vergeten maar een cryptografisch bewezen sociale graaf op ieders telefoon. Eén in beslag genomen toestel verraadt de hele lijn.

## 3. Wat verliest een gebruiker door de leegte, en is dat aanvaardbaar?
Je verliest herstelbaarheid, archief, asynchroon gemak en vindbaarheid voor vreemden. Dat is niet alleen aanvaardbaar, maar wenselijk: frictie remt snelle groei, vrijblijvendheid en infiltratie. Wie schaal en geheugen wil, moet Tafel niet gebruiken; dat terughalen verraadt het principe.

## 4. Kloppen de drie lagen? Waar breken ze?
- **Laag 1 (ketens)** breekt op privacy en robuustheid: een keten vormt blijvend bewijs van wie wie kent, en bij vertrek van B raakt C's hele tak ontwricht.
- **Laag 2 (ontmoeting als database)** breekt op het echte leven: wie door ziekte of reis één keer mist, raakt uit sync. Telefoons op tafel om QR's te scannen ondermijnt bovendien het fysieke gesprek.
- **Laag 3 (eigen doorgeefluik)** breekt op overbodigheid: Signal *is* al een versleuteld doorgeefluik met groepsbeheer. Een tweede brievenbus verdubbelt aanvalsoppervlak en timing-metadata.

## 5. Kloppen de kandidaat-oplossingen, en wat onthoudt minder?
De voorlopige keuze (vervaldatum, MLS, sociaal herstel) voegt zwaar midden- en sleutelbeheer toe:
- **Eruit zetten:** MLS vereist centrale berichtenordening (een database in vermomming); een openbare intrekkingslijst op Nostr/Bitcoin is letterlijk eeuwig geheugen; vervaldata straffen afwezigen. **Beter:** tijdelijke tafels. Voor een nieuwe ronde of bij een breuk start de kring een verse uitnodiging (of nieuwe Signal-groep) zonder de uitgesloten persoon. Geen intrekking, geen spoor.
- **Vreemden vinden:** Een uithangbord maakt kringen doorzoekbaar; zero-knowledge is zwaar en geeft vreemden geen menselijke context. **Beter:** weglaten uit de app. Ontmoet vreemden op een openbare fysieke avond en nodig pas daarna uit.
- **Telefoon kwijt:** Shamir secret sharing faalt bij wisselende leden; passkeys leggen vertrouwen bij Apple/Google. **Beter:** geen herstel. Laat een nieuw toestel gewoon opnieuw binnen aan tafel; een lege app heeft geen verleden om te redden.

## 6. Als er toch een database komt: hoe blijft die zo leeg mogelijk?
Alleen in RAM, met korte harde vervaltijd (uren) en wissen bij ophalen (*consume-on-read*). Sla uitsluitend versleutelde pakketten van vaste grootte op onder willekeurige eenmalige sleutels — geen gebruikers-ID's, geen relaties, geen toegangslogs. En vraag bij elke byte: ben je nu niet stiekem Signal opnieuw aan het bouwen?
