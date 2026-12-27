# Verslag: kring zonder dossier

27 december 2026. Branch: `codex/f2-kring`.

## Gewijzigde bestanden

- `index.html`: kringsleutels, versleutelde kringgegevens, opschonen bij openen en herstel, kringafspraken invoeren, relatievrije schermen en NL/EN-teksten.
- `sw.js`: cacheversie van 3 naar 4, zodat bestaande installaties de wijziging aangeboden krijgen.
- `plan/fase-2.md`: taak 4 als gebouwd gemarkeerd; review en Safari-controle blijven open.
- `HANDOFF.md`: oplevering en resterende controles beschreven.
- `verslagen/f2-4-kring.md`: dit verslag.

## Wat is gedaan en welk UX-probleem dit oplost

De kringpagina toont het kringsymbool en de afspraken in plaats van een boom met uitnodigingsrelaties. De gebruiker krijgt geen geschiedenis van wie wie binnenbracht of wie instemde. Twee proefcodes kunnen nog persoonlijk worden gedeeld, maar er staan geen gastnamen, toelatingsstatussen of vervolgvertakkingen bij. Codes bestaan alleen in het sessiegeheugen en verdwijnen bij kringwissel, herladen, herstel of wissen. De bijbehorende teksten maken dit in beide talen duidelijk.

Een eigen kring heeft nu ook een invoerveld voor afspraken. Bij aanpassen blijven de bestaande kringsleutel en kring behouden; de gegevens worden opnieuw versleuteld met een nieuw IV. De afspraken worden als ontsnapte tekst getoond. De invoervelden worden na ontgrendelen uit de ontcijferde sessieweergave gevuld, zonder een leesbare kopie in de opgeslagen toestand te zetten.

De openbare voorbeeldgroepen en hun A/B-schuilnamen blijven herkenbare proefinhoud in de tekstentabel. A en B dienen als voorbeelden op het afspraak- en berichtenscherm, niet als verwijzingen naar uitnodigers of instemmers.

## Welke velden en structuren zijn verwijderd

Uit de kringtoestand zijn verwijderd:

- `inv`, inclusief de gastvelden `naam`, `gi`, `st` en opgeslagen uitnodigingscodes. Hiermee vervalt de structuur die uitnodigingsrelaties en toelatingen van gasten bijhield.
- `note`: persoonlijk bericht over een uitgenodigde persoon.
- `ok`: vastgelegde instaanbevestiging.
- `kom`: aanwezigheids-/deelnamevlag, inclusief de knop en het opkomstgetal.
- `betaald`: betaalregistratie, inclusief de bevestigingsknop en betaalgeschiedenis.
- De tussentoestand `status: 'nee'` wordt niet meer aangemaakt. Bij afwijzing verdwijnen kring, sleutel en selectie; `cur` wordt leeggemaakt. Het afwijzingsscherm staat alleen in de DOM, terwijl de opgeslagen navigatie terugwijst naar de groepskeuze.

Er waren geen afzonderlijke velden met de namen uitnodiger, borg of uitgesloten. De verwijzingen zaten vooral in `inv` en de relatieboom; beide zijn verwijderd. Er is geen vervangende ledenlijst of relatieveld toegevoegd.

Ook de leesbare duplicaten `eigen.naam`, `eigen.sym`, `eigen.simplex`, `eigen.A/B`, `uitnodiging`, `code` en de kringformulierconcepten zijn uit `st` verwijderd. `eigen` bevat alleen nog `{id, own}`. Formulierconcepten en de ontvangen proefuitnodiging zitten uitsluitend in het sessiegeheugen, buiten de te bewaren toestand.

`leesToestand()` bouwt bij ontgrendelen en bestandsherstel een nieuwe toestand op met een expliciete lijst toegestane velden. Onbekende velden worden niet overgenomen, ook niet als ze in een reservekopie staan. Oude kringproefgegevens van vóór formaat 4 worden verwijderd, zoals toegestaan in de opdracht; schuilnaam en identiteitssleutel blijven behouden. Een reeds gedownload oud reservebestand wordt hierdoor niet aangepast.

Een toekomstige afspraak mag nog `slot`, `moment` en `momentTs` bevatten. Dat is een planning zonder aanwezigenlijst. Bij nagespeelde toelating verdwijnen `moment` en `momentTs`; er wordt geen ontmoetingsgeschiedenis opgebouwd. `status` beschrijft alleen de eigen huidige lokale fase (`kies`, `wacht`, `lid`), geen besluiten van andere personen.

## Hoe de kringsleutel wordt gebruikt

Zie `kringPak()`, `kringLees()`, `leesToestand()` en `nieuw()` in `index.html` vanaf regel 277.

1. Elke nieuwe kring krijgt 32 willekeurige bytes via `crypto.getRandomValues`: een eigen 256-bits kringsleutel.
2. Web Crypto importeert die bytes als AES-GCM-sleutel. Voor elke versleuteling wordt een nieuw willekeurig IV van 12 bytes gemaakt.
3. De JSON met uitsluitend `naam`, `sym`, `afspraken` en `simplex` wordt met AES-GCM versleuteld.
4. In `st.k[id].kring` staan alleen `sleutel`, `iv` en `data` als base64. Base64 is hier een codering; de bescherming van de opgeslagen kringsleutel komt van de buitenste versleuteling uit taak 2.
5. De volledige toestand, inclusief de kringsleutel, valt onder de bestaande AES-GCM-opslag met de lokale wachtzin. De reservekopie uit taak 3 versleutelt diezelfde toestand met de aparte reservewachtzin.
6. Na ontgrendelen of herstel worden de kringgegevens uitsluitend in de tijdelijke `kringGegevens`-Map ontcijferd. Die Map wordt niet geserialiseerd. Ook na ontcijferen van de buitenste opslaglaag staan de kringnaam en afspraken dus nog versleuteld in de toestand.
7. Verlaten verwijdert de kringpayload en sleutel uit de toestand, plus de ontcijferde weergave en formulierconcepten. Alles wissen leegt ook de overige sessiegegevens.

Geen eigen cryptografische primitief, bibliotheek, externe bron of netwerkfunctie toegevoegd. JavaScript kan geen gegarandeerde fysieke verwijdering van strings uit werkgeheugen beloven.

## Nieuwe teksten

De volledige NL- en EN-teksten staan in de tekstentabel van `index.html`:

| Onderdeel | NL-regel | EN-regel |
|---|---:|---:|
| Kringpagina, geen bewaarde uitnodiging of instemming | 63 | 145 |
| Code invoeren, geen registratie van de gever | 82 | 164 |
| A/B aangeduid als voorbeeldschuilnaam | 97 | 179 |
| Samen beslissen aan tafel, geen instemmings- of borgdossier | 99 | 181 |
| Uitnodigen zonder koppeling aan ontvangers | 107 | 189 |
| Levensduur proefcodes en beperking leesbare proeflink | 109 | 191 |

Voorbeeld NL: ‘Bespreek de kringafspraken en of het van beide kanten klikt. Je beslist samen aan tafel. Tafel bewaart niet wie instemde of voor wie instond.’

Voorbeeld EN: ‘Discuss the circle’s ground rules and whether it clicks both ways. Decide together at the table. Tafel does not store who agreed or vouched for whom.’

De oude teksten over ‘jouw schuilnaam komt bij hun toelating te staan’, ‘stonden voor jou in’, ‘kwam via jou’ en de instaancheckbox zijn verwijderd.

## Uitgevoerde controles

Automatisch met de lokaal aanwezige Google Chrome via Playwright, op localhost:

- Eigen kring maken met naam, symbool, afspraken en geldige SimpleX-link; afspraken zichtbaar op de kringpagina.
- Kringsleutels zijn 32 bytes, IV’s 12 bytes; afzonderlijke kringen krijgen verschillende sleutels.
- AES-GCM-ontcijfering werkt; een niet-bijpassende ciphertext wordt geweigerd.
- Zowel de live toestand als de buitenste ontcijferde opslagtoestand bevat geen leesbare eigen kringnaam, afspraken of SimpleX-link.
- De werkelijke localStorage-waarde bevat evenmin leesbare kringgegevens.
- Herladen en ontgrendelen behoudt gegevens en kringsleutel; sessiecodes keren niet terug.
- Aanpassen van afspraken behoudt de kringsleutel en vernieuwt de payload.
- Reservekopie ontcijferen behoudt de binnenste versleuteling en kringsleutel.
- Bestandsherstel via het echte formulier: verkeerde reservewachtzin geeft een fout zonder opslag te vervangen; juiste wachtzin herstelt kringgegevens en dezelfde kringsleutel.
- Proefuitnodigingen maken zonder codes in de toestand; geen gastnaam-/toelatingsstructuur.
- Een tweede kring openen, afspraak bevestigen, herladen, toelating naspelen; planningsmoment verdwijnt na toelating.
- Afwijzing verwijdert de kring en toont het afwijzingsscherm.
- Oude proefgegevens worden verwijderd met behoud van identiteit; onbekende relatievelden in formaat 4 worden niet overgenomen.
- Verlaten verwijdert sleutel, payload, ontcijferde weergave en kringformulierconcepten. Alles wissen leegt de opslag.
- Tabbladen in NL en EN op 390 × 900 en 1280 × 900, zonder horizontale overflow of ‘undefined’-tekst. Hoofdroute ook op 390 × 844.
- Geen JavaScript- of consolefouten; geen externe netwerkverzoeken. Service workers waren voor deze functionele tests geblokkeerd; offline-installatie is niet opnieuw getoetst.
- JavaScript-syntaxcontrole en `git diff --check` slagen.

De tijdelijke testharnas maakte alleen in de testrespons enkele functies en de toestand inspecteerbaar; de geleverde app bevat geen testhook. Er zijn geen testsleutels of reservebestanden aan de repository toegevoegd.

Safari-controle geprobeerd via de lokale `safaridriver`. Die weigert een sessie omdat ‘Allow remote automation’ in Safari uitstaat. De Safari-console is daarom niet geverifieerd; dit acceptatiepunt blijft open, evenals review en samenvoegen. Geen instellingen van Safari gewijzigd.

## Lokaal verifiëren

1. Start `python3 -m http.server 8000 --bind 127.0.0.1` vanuit de repository en open `http://127.0.0.1:8000` in Chrome of Safari.
2. Stel een opslagwachtzin in. Maak een eigen kring met naam, symbool, afspraken en eventueel een SimpleX-link. Kies een schuilnaam, maak de identiteit en ga verder.
3. Controleer dat de kringpagina het symbool en de afspraken toont, zonder relatieboom. Herlaad en ontgrendel: gegevens blijven behouden.
4. Maak twee proefuitnodigingen. Er verschijnen alleen codes, geen gastnamen of toelatingsgeschiedenis. Na herladen verdwijnen de codes.
5. Maak een versleutelde reservekopie. Herstel die in een schoon browserprofiel met een andere lokale wachtzin. Probeer eerst een verkeerde reservewachtzin en daarna de juiste.
6. Kies ook een voorbeeldkring, plan een afspraak en speel toelating of afwijzing na. Controleer NL en EN, de console en het netwerkpaneel.
7. Verlaat de kring en controleer dat naam en afspraken niet in het kringformulier achterblijven. Gebruik daarna Alles wissen.

## Resterende grens

De bestaande fase-1-proeflinks bevatten nog leesbare kringgegevens. Ze bevatten geen uitnodiger of borg, en de app bewaart geen koppeling aan de ontvanger. Taak 5 moet de overdracht vervangen door een kort geldige QR-code zonder leesbare kringgegevens. Deze taak maakt de volledige fase-2-proef dus nog niet geschikt voor echte kringgegevens; die beperking staat ook in het uitnodigingsscherm en HANDOFF.md.

Er is niet gepusht.
