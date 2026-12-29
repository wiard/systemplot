# Opdracht voor Codex: Systemplot 0.1, "De eerste draad"

> **Let op:** dit is de beschrijving van het gewenste resultaat, niet een losse opdracht. De dirigent verdeelt het werk. `DIRIGENT-PROMPT.md` en `BESLUITEN.md` gaan voor, vooral bij hoofdstuk 7: de opslag, sleutels, QR-overdracht en offline werking uit fase 2 blijven bestaan.

Je bouwt in de bestaande repo van systemplot.com (`wiard/systemplot`, lokaal in `~/tafel`). Lees eerst de repo en eventuele instructiebestanden zoals `CLAUDE.md` of `AGENTS.md`. Werk in een eigen branch of worktree. Commit lokaal in kleine stappen. **Voer nooit `git push` uit; dat doet de eigenaar.**

## 1. Wat de app doet

Systemplot laat een groep ontstaan op telefoons, en nergens anders.

1. Iemand maakt op zijn telefoon een groep.
2. Hij toont een QR-code. De ander scant die en zit erin.
3. De ander toont een code terug. Na die tweede scan kennen beide telefoons elkaar.
4. De groep onthoudt één ding: wanneer en waar we elkaar weer zien.

Meer doet deze versie niet. Er is geen server, geen account, geen chat, geen betaling en geen lijst van groepen. Na de eerste installatie werkt alles in vliegtuigstand.

De maatstaf bij elke keuze: snapt iemand dit binnen vijf seconden, zonder uitleg?

## 2. Wat eruit gaat

Haal uit de zichtbare app: voorbeeldgroepen, instaan door twee leden, SimpleX-velden, bijdragen en stablecoins, berichten, en alle nagespeelde stappen. De oude versie blijft bewaard in de git-geschiedenis. De naam "Tafel" verdwijnt overal, ook uit de paginatitel en de metadata.

Migreer oude proefgegevens niet. Vind je op het toestel opslag van de oude versie, bied dan één keer aan om die te wissen.

## 3. Schermen

Maximaal één hoofdknop per scherm. Geen menu's in menu's.

1. **Welkom.** Mascotte, één zin, één knop. Taalknop NL / EN rechtsboven.
2. **Zet op je beginscherm.** Alleen tonen als de app nog in de browser draait. Zie hoofdstuk 5.
3. **Jij.** Codenaam, een emoji en een toegangscode.
4. **Thuis.** Je groepen als grote stickers. Twee knoppen: *Maak groep* en *Scan*. De tweede is visueel lichter.
5. **Maak groep.** Emoji, naam, klaar.
6. **Nodig uit.** De QR-code zo groot mogelijk, met de knop *Scan de ander terug*. Daaronder klein: *Niet bij elkaar? Deel een link*.
7. **Scan.** Camera beeldvullend, met daaronder *Plak een link* voor als de camera niet werkt.
8. **Je bent binnen!** Feest. Daarna meteen de terugcode met de tekst "Laat dit aan {naam} zien".
9. **Groep.** De leden als stickers rond de groepsemoji, verbonden met draden. Daaronder de volgende afspraak. Hoofdknop: *Nodig uit*.
10. **Instellingen.** Taal, reservekopie, reservekopie terugzetten, uitleg, versie, alles wissen.

Bij elk lid staat *ontmoet* of *nog niet ontmoet*. "Ontmoet" komt alleen tot stand door een terugcode die met de camera is gescand, nooit door een geplakte link.

De afspraak heeft een plek, datum, tijd en de vaste zin "Niemand er? Dan een week later, zelfde plek en tijd." Die zin is aan of uit te zetten.

## 4. Teksten in twee talen

Volg bij de eerste start de taal van het toestel: Nederlands als die Nederlands is, anders Engels. Zet alle teksten in één taalbestand, zodat Koreaans later zonder codewijziging kan worden toegevoegd. Maak zelf geen Koreaanse vertaling.

Gebruik deze teksten letterlijk:

| Plek | Nederlands | English |
|---|---|---|
| Welkom, kop | Jouw groep. Jullie telefoons. Verder niemand. | Your crew. Your phones. Nobody else. |
| Welkom, zin | Maak een groep, laat de code scannen en jullie zijn binnen. | Make a group, let them scan, and you're in. |
| Welkom, knop | Begin | Start |
| Codenaam | Hoe noemen ze je hier? | What do they call you here? |
| Codenaam, hulp | Liever niet je echte naam. | Better not your real name. |
| Toegangscode | Kies een toegangscode | Pick a passcode |
| Toegangscode, hulp | Minstens 8 tekens. Vergeten is kwijt: niemand kan hem herstellen. | At least 8 characters. Forget it and it's gone: nobody can reset it. |
| Thuis, leeg | Nog geen groep. Begin er een! | No group yet. Start one! |
| Knop | Maak groep | Make a group |
| Knop | Scan | Scan |
| Knop | Nodig uit | Invite |
| Uitnodigen | Laat de ander dit scannen | Let them scan this |
| Uitnodigen, waarschuwing | Wie deze code heeft, kan erin. Deel er geen foto van. | Anyone with this code can get in. Don't share a photo of it. |
| Knop | Scan de ander terug | Scan them back |
| Binnen | Je bent binnen! | You're in! |
| Terugcode | Laat dit aan {naam} zien | Show this to {name} |
| Compleet | De draad zit vast! | You're connected! |
| Afspraak, leeg | Wanneer zien jullie elkaar weer? | When do you meet again? |
| Afspraak, terugval | Niemand er? Dan een week later, zelfde plek en tijd. | Nobody there? Same place and time, one week later. |
| Afspraak, veiligheid | Ken je iemand nog niet? Spreek af op een drukke, openbare plek. | Don't know someone yet? Meet in a busy, public place. |
| Wissen | Alles wissen van deze telefoon | Erase everything on this phone |

Uitleg in de app, maximaal deze vier punten:

**Nederlands: Zo werkt het**

1. Alles staat op je eigen telefoon, op slot met jouw code.
2. Je komt in een groep door elkaar te scannen.
3. Je telefoon weet alleen wat hij zelf heeft gescand. Nieuws komt mee als jullie elkaar weer zien.
4. Telefoon kwijt en geen reservekopie? Dan ben je alles kwijt.

**English: How it works**

1. Everything stays on your own phone, locked with your passcode.
2. You join a group by scanning each other.
3. Your phone only knows what it has scanned. News travels when you meet again.
4. Lost your phone and no backup? Then it's all gone.

Beweer nergens "100% anoniem", "onkraakbaar" of "niemand kan dit ooit zien". GitHub ziet het IP-adres van wie de site opent, en groepsleden kunnen doorvertellen wat ze weten. Zet deze twee grenzen in één zin onder de uitleg.

## 5. Installeren op de iPhone

De opslag van Safari en die van de app op het beginscherm zijn gescheiden, en Safari kan opslag na een periode zonder gebruik wissen. Daarom:

- Opent iemand een uitnodiging in de browser op iOS, toon dan eerst in twee plaatjes hoe je Systemplot op het beginscherm zet. Daarna: "Open Systemplot en scan de code nog een keer."
- Bied daaronder klein *Toch hier proberen* aan, met de melding dat de groep hier kan verdwijnen.
- Bij een link: laat de gebruiker de link kopiëren en in de geïnstalleerde app plakken.
- Gebruik op Android de installatievraag van de browser als die beschikbaar is.

## 6. Vormgeving

Doelgroep: volwassenen van 18 tot ongeveer 29 in Seoul, en iedereen die van diezelfde energie houdt. De app moet voelen als een feestje dat in je broekzak zit.

**Idee: het stickerboek.** Koreaanse dagboekversiering (dakku) en fotohokjes zijn het vertrekpunt. Groepen, leden en afspraken zijn stickers met een dikke witte rand, licht gedraaid, alsof je ze zelf hebt geplakt. Draden verbinden ze, want Systemplot is een web.

- **Mascotte:** een kleine, ronde, vrolijke spin met feesthoed. Eigen ontwerp in SVG, met vier standen: zwaait, zoekt, juicht, slaapt. Schattig, niet eng.
- **Kleur:** heet roze `#FF4F9A`, limoen `#CCFF33`, elektrisch blauw `#3B4DFF`, druif `#7A2BFF`, warm wit `#FFFBF2`, inkt `#17112B`. Elk scherm krijgt één dominante achtergrondkleur. Tekst op roze en limoen is altijd inkt, tekst op blauw en druif altijd wit.
- **Letter:** Bagel Fat One voor koppen en Pretendard voor de rest. Beide bevatten Hangul. Controleer de licenties en zet de lettertypen in de repo; laad niets van Google Fonts of een CDN.
- **Knoppen:** groot, dik en rond, met een harde inktrand en schaduw. Ze zakken zichtbaar in als je drukt. Minstens 56 px hoog.
- **QR-code:** zwart op wit, met een ruime witte rand. Versier eromheen, nooit erin. Scannen gaat vóór mooi.
- **Feest:** bij "Je bent binnen!" en "De draad zit vast!" springt een draad van de ene naar de andere sticker, vliegt er confetti en juicht de spin. Maximaal twee seconden en over te slaan met een tik.
- **Fotostrip:** het voltooide moment verschijnt als een fotostrip van vier vakjes met emoji, codenamen en datum. Dit is getekend; er wordt geen foto gemaakt en er is geen deelknop.
- **Beweging:** veerkrachtig en kort. Volg `prefers-reduced-motion`. Geluid is er niet.

Gebruik geen bestaande figuren, logo's, groepsnamen of beelden van merken, K-popgroepen of apps. Vermijd het standaardbeeld van paarse verlopen, glazen kaartjes en grijze randjes.

Ontwerp voor 390 × 844 en controleer op 360 × 640. Op een breed scherm staat de app gecentreerd op telefoonbreedte. Zorg voor zichtbare focus, labels bij alle velden en een contrast van minstens 4,5:1 voor gewone tekst.

## 7. Techniek

- Statische webapp op GitHub Pages, met manifest en service worker. Kies de eenvoudigste opzet die past bij wat er al in de repo staat.
- Alle code, lettertypen en bibliotheken staan in de repo. Na het laden doet de app **geen enkel verzoek** naar een ander domein. Geen analytics, geen foutmelddienst.
- Zet een Content Security Policy in een metatag, met `default-src 'self'` als uitgangspunt en zonder externe bronnen. Zet `referrer` op `no-referrer`.
- De service worker maakt alles offline beschikbaar. Een nieuwe versie wordt pas actief nadat de gebruiker op *Vernieuw* tikt. Toon het versienummer in de instellingen.
- Laat de QR-lezer ook werken waar `BarcodeDetector` ontbreekt, zoals op de iPhone. Gebruik een kleine, onderhouden bibliotheek uit de repo.
- Stop de camera zodra het scanscherm sluit of er een geldige code is.
- Behandel alles uit een QR-code, link of reservekopie als onbetrouwbaar: controleer versie, lengte en type, en toon namen uitsluitend als tekst, nooit als HTML.

### Opslag

- Eén kluis in IndexedDB, versleuteld met AES-256-GCM via WebCrypto.
- Sleutel uit de toegangscode via PBKDF2-SHA-256, minstens 600.000 rondes, met willekeurig zout. Nieuwe willekeurige IV bij elke keer opslaan.
- Niets leesbaars buiten de kluis, behalve taal, zout en versie. Geen codenaam of groepsnaam in logs, `localStorage` of paginatitel.
- De sleutel staat alleen in het geheugen. Vergrendel na vijf minuten op de achtergrond.
- De reservekopie is dezelfde versleutelde kluis als bestand.

### Gegevens

- **Groep:** willekeurig geheim van 32 bytes, naam, emoji, leden en afspraak. Het kenmerk is `SHA-256("systemplot/v1/group" || geheim)` en verlaat de telefoon niet.
- **Lid:** per groep een nieuw willekeurig kenmerk van 8 bytes, codenaam, emoji en ontmoet of niet. Gebruik nooit hetzelfde kenmerk in twee groepen.
- Maximaal 12 leden, zodat de QR-code leesbaar blijft. Dit is een technische grens; zet hem als één instelbare constante in de code.

### Uitnodigen en terugscannen

1. De uitnodiging is `https://systemplot.com/#i=...` met versie, groepsgeheim, naam, emoji, bekende leden, afspraak en een eenmalig nummer van 16 bytes. Het deel achter `#` gaat niet naar de server. Lees het direct uit en wis het daarna uit de adresbalk met `history.replaceState`.
2. De ontvanger kiest een codenaam en wordt lokaal lid.
3. De terugcode is `https://systemplot.com/#r=...` met lidkenmerk, codenaam, emoji en het eenmalige nummer. Versleutel die met AES-GCM en een sleutel uit het groepsgeheim via HKDF.
4. De uitnodiger accepteert de terugcode alleen als het nummer bij een openstaande uitnodiging hoort, niet ouder is dan 24 uur en nog niet gebruikt is.

Een lid dat een uitnodiging scant van een groep waar hij al in zit, werkt zijn gegevens bij: leden worden samengevoegd op kenmerk en de laatst gewijzigde afspraak wint. Zo reist nieuws mee. "Ontmoet" is een eigen waarneming en wordt nooit van een ander overgenomen.

**Link op afstand.** Versleutel de uitnodiging met een sleutel uit een willekeurige code van 10 tekens, zonder verwarrende tekens zoals 0 en O, via dezelfde PBKDF2-instelling. Toon die code apart met de tekst "Zeg deze code door de telefoon. Zet hem niet in hetzelfde bericht." / "Say this code over the phone. Don't put it in the same message." De terugcode mag bij deze route als link worden geplakt; het lid blijft dan *nog niet ontmoet*.

Gebruik geen digitale handtekeningen. De eigenaar wil dat lidmaatschap tegenover buitenstaanders niet te bewijzen is. Verzin geen eigen cryptografie; gebruik uitsluitend WebCrypto.

## 8. Klaar als

Automatisch getest, met twee gescheiden browserprofielen als twee telefoons:

1. A maakt een groep, B komt binnen via de uitnodiging, A verwerkt de terugcode. Beide tonen dezelfde groep, leden en afspraak.
2. Test 1 slaagt ook volledig offline nadat de app één keer is geladen.
3. Tijdens de hele route is er geen verzoek naar een ander domein, en komt de inhoud achter `#` in geen enkel verzoek voor.
4. In IndexedDB en `localStorage` is geen codenaam, groepsnaam of geheim leesbaar terug te vinden.
5. Een verkeerde toegangscode, een beschadigde code, een hergebruikte terugcode en een terugcode van een andere groep geven een begrijpelijke melding en veranderen niets.
6. Een naam als `<img src=x onerror=alert(1)>` verschijnt als gewone tekst.
7. Een gewijzigde afspraak bereikt B nadat B de nieuwe code van A scant.
8. Reservekopie maken, alles wissen en terugzetten herstelt alles.
9. Beide talen zijn compleet en geen tekst valt buiten beeld op 360 × 640.
10. De gemaakte QR-code met 12 leden wordt door de eigen scanner gelezen.

De camera, installatie op het beginscherm en vliegtuigstand moeten op echte telefoons worden getest. Dat kun jij niet; schrijf daarvoor `TESTEN.md` met hooguit tien stappen die iemand zonder technische kennis met twee telefoons kan volgen.

## 9. Volgorde

1. Onderzoek de repo en schrijf een kort plan.
2. Kluis en uitwisseling, met tests en zonder opmaak.
3. Alle schermen werkend in twee talen.
4. Vormgeving, mascotte en feest.
5. Offline, installatie en `TESTEN.md`.
6. Doorloop hoofdstuk 8 en bekijk van elk scherm een schermafbeelding.

Botst deze opdracht met iets in de repo, kies dan de eenvoudigste oplossing en meld het. Stop en vraag het alleen als er gegevens verloren kunnen gaan of als een beveiligingseis niet haalbaar is.

## 10. Rapport

Sluit af in het Nederlands met: wat werkt, wat niet, de testuitslagen, welke bibliotheken en lettertypen je hebt toegevoegd met hun licentie, en de opdrachten die de eigenaar zelf uitvoert om te pushen. Noem niets getest wat je niet hebt uitgevoerd.
