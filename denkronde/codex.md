# Denkronde: minder beloven, minder bewaren

Mijn voorstel: maak Tafel voorlopig een uitnodiging voor één ontmoeting. Een blijvende kring kan daarna buiten Tafel ontstaan. De intuïtie dat alles met code oplosbaar is, mist de prijs: code maakt sociale afspraken afhankelijk van sleutels, opslag en beheer.

## 1. Minimaal vertrouwen tussen vreemden

Maak duidelijk wie uitnodigt, waarvoor, waar en wanneer, en hoe iemand kan weigeren of afzeggen. Vertrouwen ontstaat door gedrag en een veilige eerste ontmoeting; een controleerbare uitnodiging bewijst geen goede bedoelingen. Begin zonder reputaties, lidmaatschapsbewijzen of uitnodigingsketens. Laat betalen buiten Tafel: zelfs een adresveld suggereert ondersteuning en betrouwbaarheid die de app niet waarmaakt.

## 2. Onbedoeld geheugen

localStorage is een database, alleen lokaal. Links kunnen achterblijven in browsergeschiedenis, berichten, klemborden en schermafbeeldingen. Het fragment gaat niet mee in het HTTP-verzoek, maar paginacode kan het lezen. Een gewone SHA-256-hash naast de gegevens bewijst geen afzender en biedt op zichzelf geen authenticiteit.

Ook zonder analytics maakt paginabezoek netwerksporen; GitHub beschrijft verzameling van onder meer IP- en gebruiksgegevens in zijn [privacyverklaring](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement). Signal verplaatst communicatie naar een andere dienst en andere telefoons. Walletbetalingen kunnen eveneens sporen nalaten. “Alles wissen” kan alleen de eigen lokale opslag wissen, geen elders verspreide kopieën. Benoem die grens letterlijk.

## 3. Wat gebruikers verliezen

Zonder gedeeld geheugen ontbreken betrouwbare actuele ledeninformatie, herstel, gezamenlijke geschiedenis en zekerheid dat iedereen dezelfde afspraak kent. Dat is aanvaardbaar voor een losse ontmoeting, minder voor een duurzame kring die uitsluiting of continuïteit belooft. Laat gebruikers opnieuw beginnen; beloof geen blijvende identiteit. Leegte wordt onvriendelijk zodra mensen ongemerkt zelf de administratie moeten overnemen.

## 4. Waar de drie lagen breken

**Draagbaar vertrouwen:** A → B → C is een kopieerbaar sociaal netwerk. Een handtekening bewijst een verklaring, geen actuele instemming of betrouwbaarheid. Wie vertrouwt A? Wat gebeurt er met C als B wordt uitgesloten? Schrap de keten; één persoonlijke introductie volstaat vaak.

**Ontmoeting als synchronisatie:** een QR-uitwisseling synchroniseert deelnemende telefoons, geen afwezige leden. Aanwezigheid bewijst geen toestemming; tegenstrijdige groepsversies verdwijnen niet vanzelf. Zonder gedeelde toestand bestaat geen gegarandeerd actuele groep. Laat de ontmoeting daarom sociaal zijn, zonder verplicht gegevensritueel.

**Vergetend doorgeefluik:** ongelezen berichten moeten ergens wachten. Ophalen is niet hetzelfde als ontvangst door alle bedoelde apparaten; verwijderen verhindert kopieën niet. Gebruik voorlopig alleen het gekozen communicatiekanaal. Een tweede brievenbus verdubbelt verantwoordelijkheden.

## 5. De kandidaat-oplossingen

**Uitsluiten:** vervaldatums vertragen uitsluiting en treffen ook afwezige leden. [MLS](https://www.rfc-editor.org/rfc/rfc9420.html) beheert groepssleutels en toestand; het verwijdert geen eerdere kennis en bepaalt niet wie mag beslissen. Openbare intrekkingslijsten bewaren juist blijvende gebeurtenissen; hashes maken die niet spoorloos. Laat de bestaande gespreksgroep haar toegang beheren en nodig iemand niet opnieuw uit. Directe, overal geldende uitsluiting vergt actuele gedeelde informatie.

**Vreemden vinden:** begin met mondeling uitnodigen of een tijdelijk fysiek kaartje. Een digitaal uithangbord introduceert vindbaarheid, moderatie en verwijderbeheer. Een lidmaatschapsbewijs, ook met zero-knowledge, bewijst geen geschiktheid voor een ontmoeting.

**Telefoon kwijt:** opnieuw uitnodigen onthoudt minder dan herstel organiseren. Shamir verdeelt sleutelbewaring en verantwoordelijkheid; twee houders kunnen samen herstellen. Een reservebestand blijft gevoelige opslag. Passkeys herstellen niet automatisch de groepsgegevens. Bouw herstel pas als verlies aantoonbaar onaanvaardbaar blijkt.

De voorlopige combinatie lost bovendien vreemden vinden niet op.

## 6. Als opslag nodig blijkt

Bewaar uitsluitend wat één concreet gebruiksdoel vereist, met korte automatische vervaltermijnen. Vermijd blijvende persoons- en groepsidentificatoren, relaties en gebeurtenisgeschiedenis. Neem logboeken, exports en back-ups mee in verwijdering. Toon begrijpelijk wat resteert en wanneer het verdwijnt. Eis eerst bewijs dat opnieuw uitnodigen of buiten Tafel afspreken onvoldoende is.
