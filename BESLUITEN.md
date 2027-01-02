# Besluiten van de eigenaar

Stand: 2 januari 2027. Nummers volgen hoofdstuk 7 van OVERDRACHT.md.

## Genomen

1. **De server weet niet wie voor wie instond.** Die relaties staan alleen versleuteld op de telefoons van de betrokkenen. Dat bepaalt het ontwerp van fase 2: de server geeft alleen versleutelde pakketjes door en kan geen relatiekaart opbouwen. Geldt vanaf de versie met database, nu niet bouwen.
2. **In een nieuwe groep beslist de oprichter alleen**, zolang de groep minder dan drie leden heeft. Vanaf drie leden gelden twee instemmers, zoals elders. Geldt vanaf de versie met database, nu niet bouwen.
7. **Tafel is een blijvende kring, geen eenmalige ontmoeting.** De proefversie heeft nog geen gedeeld geheugen; dat komt in fase 2.
8. **Betalen van wallet naar wallet blijft in de app.** De app toont alleen een adres dat de gebruiker zelf invoert, bewaart geen bedragen of sleutels en verstuurt nooit zelf geld.
9. **Ontkenbaarheid boven bewijsbaarheid.** Na denkronde (d) kiest de eigenaar voor ontwerp (a): telefoons plus een versleuteld kanaal, zonder Merkle-journaal voor leden of gebeurtenissen. Niets over leden, uitnodigingen, borgstellingen, aanwezigheid, uitsluitingen of betalingen is achteraf te bewijzen, ook niet door de kring zelf. Wie voor wie instond wordt nergens bewaard, ook niet versleuteld; dit vervangt het tweede deel van besluit 1. Elke gebruiker heeft een wallet: een sleutelpaar dat de schuilnaam is en dat de lokale gegevens versleutelt. Geen blockchain en geen OpenTimestamps in fase 2. Een journaal kan later hooguit persoonsloze kringafspraken bevatten, zoals huisregels, en alleen na een nieuw besluit.
10. **Onvindbaar.** Groepen en leden zijn onvindbaar voor iedereen die geen lid is. Wat op de telefoon staat, is versleuteld; wat gedeeld wordt, zijn alleen gezouten hashes en roots. Geen server, relay of blockchain bevat iets waaruit een groep of lid te herleiden is.
11. **Geen metadata naar buiten.** Tafel werkt na de eerste keer openen offline en praat daarna met geen enkele server. Het gesprek op afstand gaat via SimpleX Chat (geen telefoonnummer, geen vast kenmerk) in plaats van Signal. Synchroniseren gebeurt aan tafel, rechtstreeks tussen telefoons. De eigenaar aanvaardt metadata van buiten niet als restrisico; wel aanvaard zijn een ontgrendelde telefoon in verkeerde handen en een lid dat praat. Een waarnemer van het hele internet blijft een theoretische grens die het ontwerp zo klein mogelijk maakt.

12. **Versie "De eerste draad" is alleen groep en wallet** (29 december 2026). Voor deze versie vervallen besluit 2 (twee instemmers vanaf drie leden), besluit 8 (betalen in de app) en het SimpleX-deel van besluit 11. De rest van besluit 11 blijft gelden: offline, geen server, geen metadata naar buiten.
13. **De naam is Systemplot** (29 december 2026). "Tafel" verdwijnt uit alles wat de gebruiker ziet. Dit beantwoordt open besluit 6.
14. **Groep alleen via camera aan tafel** (30 december 2026). Een groep ontstaat alleen aan tafel, via de camera. De gewone camera van de telefoon mag, niet alleen de camera in de app. Er komt geen link op afstand. Dit vervangt "nog geen link".
17. **Eenmalige pushtoestemming voor versie 13** (30 december 2026). Alleen voor deze taak: Claude mag zonder tussentijds akkoord pushen naar origin/main van wiard/systemplot, nooit met --force. Tag versie-12 eerst. Push alleen als alle tests slagen en agy heeft goedgekeurd. Controleer dat https://systemplot.com de nieuwe versie toont. Werk alleen in ~/tafel en ~/tafel-codex; Codex bouwt. Na deze push vervalt de toestemming.
15. **Geen wachtwoord naast de QR-code** (29 december 2026). Scannen is genoeg om binnen te komen. Wie de code ziet zolang die geldig is, kan erin; de app zegt dat eerlijk.
16. **Fase 3 zonder tussentijds akkoord** (29 december 2026). Alleen voor fase 3: taken 3b en 4 mochten worden afgemaakt zonder tussen elk restpunt te wachten. Tests en beoordeling door agy bleven verplicht. Pushen mocht naar origin/main na geslaagde tests en goedkeuring, nooit met --force, met tag voor-fase-3 als terugvaloptie. Dit besluit gold uitsluitend voor fase 3; latere fasen volgen CLAUDE.md.

18. **Iedereen in de groep kan de sleutel vernieuwen** (30 december 2026). Een lid verwijderen genereert een nieuwe kringsleutel. Wie blijft, moet de nieuwe code scannen. Nergens wordt vastgelegd wie is verwijderd, door wie of wanneer.
19. **Een briefje op afstand mag** (30 december 2026). Een versleuteld briefje met alleen de afspraak mag via een andere app verstuurd worden, omdat de gebruiker het zelf verstuurt en het geen groepstoegang geeft.
20. **Grenzen kerfstok en huishoudboekje** (31 december 2026). Geen links naar wallets, banken of beurzen, nergens. Een klik legt een verband tussen anonieme leden en het openbare economische verkeer; betaalmethode is hooguit een vrij woord in de notitie ("contant"). Kerfstokregels die de app verlaten gaan in dezelfde envelop als het geheime briefje: geen leesbare kop, geen groeps-id, opgevuld tot vaste lengte. Van buiten is niet te zien of het een briefje, afspraak of kerfstokregel is. Bij elke export één zin: "Dit verlaat Systemplot, versleuteld. Waar je het plakt, is jouw keuze." Definition of done: geen enkel element bevat een href of deep link naar een betaalpartij; een geëxporteerde kerfstokregel en een geëxporteerd briefje zijn even lang en niet van elkaar te onderscheiden.
21. **Geen Monero of andere privacymunt in de app** (1 januari 2027). Geen knop, geen link, geen wallet. Reden: besluit 20 (geen links naar betaalpartijen), geen netwerkverkeer, en in een crisis geen stabiele waarde. De kerfstok heeft een vrij veld voor de eenheid; een groep die onderling in bijvoorbeeld XMR afrekent, vult dat zelf in en betaalt buiten de app, op eigen verantwoordelijkheid. De app biedt ruimte voor die keuze, zonder er zelf voor te kiezen.
22. **Een groep heeft hoogstens zes leden** (1 januari 2027). Groei komt uit meer groepen, niet uit grotere. Kleine groepen zijn vitaal: de kerfstok klopt alleen als zes telefoons elkaar controleren, een geheim lekt minder snel, onderling bijhouden blijft boekhouding tussen bekenden, en een groep past in één QR-code.
23. **fullCounted-vlag per groep is aanvaardbaar** (1 januari 2027). De lokale vlag `fullCounted` voorkomt dat een tafel na verwijderen en opnieuw aanvullen dubbel telt in het stickerboek. De vlag staat uitsluitend in de versleutelde opslag, gaat niet naar andere telefoons en geeft geen rechten. Dat lokaal zichtbaar is welke groep ooit vol was, is aanvaard.
24. **Alleen leden ondertekenen kerfstokhandelingen** (1 januari 2027). Een handeling is geldig als de handtekening klopt tegen de ondertekeningssleutel van een lid uit de bekende ledenlijst. Sleutelwisseling gebeurt eenmalig bij toetreden, wederzijds via QR. De sleutels staan in de versleutelde opslag en blijven bewaard. Sleutels gaan niet mee in de exportenvelop.
25. **Kerfstokregels alleen via plakken** (1 januari 2027). De envelop van 2048 bytes is te groot voor een leesbare QR. QR blijft alleen voor aansluiten en voor de eenmalige uitwisseling van ondertekeningssleutels.
26. **Borg in de kerfstok** (1 januari 2027). Een groep kan per lid een borg bijhouden als garantie. Systemplot bewaart nooit geld: de borg ligt buiten de app, bijvoorbeeld contant bij een penningmeester. De app houdt alleen bij hoeveel ieder inlegde en waarschuwt bij te veel schuld. Er is geen partij die borgen van meerdere groepen bewaart.
27. **Systemplot is de scanner** (2 januari 2027). Alles aan tafel gebeurt met tonen en scannen. Scannen is meedoen, boeken en bevestigen tegelijk.
28. **Het geheime bericht** (2 januari 2027). Het geheime bericht is het tweede principe. Het gaat als onopvallende tekst zonder link en wordt geopend met "Open bericht". Besluit 20 (vaste envelop, geen kop) geldt alleen nog voor berichten.
29. **De vier open vragen** (2 januari 2027).
    1. *Afspeelbescherming.* Opnieuw inlezen mag; de app herkent het en doet niets dubbel. Een boeking met een bekend id wordt stil genegeerd. Een afspraak wint alleen met een hoger volgnummer. Elk geheim bericht draagt binnen de versleuteling het verzendmoment; het wordt niet bewaard.
    2. *Vertrek.* Verwijderen van een lid begint met een eindafrekening. De groep boekt zelf; de app dwingt niets af. Een open tekort blijft zichtbaar in de kerfstok.
    3. *Bijwerken.* Om beurten; de app stelt de tweede beurt zelf voor.
    4. *Code rood.* De betekenis is een groepsinstelling met volgnummer, mee in uitnodiging en bijwerkcode. Wijzigen alleen aan tafel.
30. **Kas** (2 januari 2027). Kerfstok en huishoudboekje worden in de interface één scherm: "Kas" / "Money". Bovenaan wie betaalt wie (het kleinste aantal betalingen), één knop "Ik betaalde iets", onderaan ingeklapt wat de groep uitgaf. De woorden kerfstok en huishoudboekje verdwijnen uit wat de gebruiker ziet.
31. **Geheim bericht: voor wie?** (2 januari 2027). Een geheim bericht heeft zes mogelijke ontvangers, in twee kleuren. Besloten (blauw): één persoon, één tafel, meer tafels (met "Al mijn tafels"). Open (oranje): met een woord, openbaar. Bij versturen de vraag "Voor wie?", bij openen altijd een label. Van buiten ziet elke envelop er hetzelfde uit. De envelop van besluit 20 krijgt een paar vaste maten in plaats van één.

### Gewijzigde besluiten

**Besluit 24 (vervangen):** De publieke sleutel zit in de boeking, aan tafel gescand. Sleutelwisseling via de groeps-QR is niet meer nodig; de ondertekeningssleutel reist mee in elke boeking.

**Besluit 25 (vervallen):** Kerfstokregels gaan via QR in plaats van plakken. De envelop van 2048 bytes is niet meer nodig voor boekingen.

## Nog open (niet zelf invullen, voorleggen)

3. Hoe vindt iemand zonder uitnodiging twee leden?
4. Wat gebeurt er met wie instond voor iemand die zich misdraagt?
5. Welke stablecoins, en is contant aan tafel ook goed?
