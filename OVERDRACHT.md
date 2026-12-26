# Overdracht: Tafel

Stand: 26 december 2026. Bedoeld voor een AI die het project overneemt zonder eerdere context. Lees dit samen met `index.html`, dat het volledige prototype bevat.

## 1. Kern

Tafel (werknaam) brengt gelijkgestemden bij elkaar. Twee mensen ontmoeten elkaar aan een echte tafel, en ieder brengt daarna twee anderen mee. Zo groeit een kring langzaam uit tot een netwerk met fysiek contact. Meedoen is vrijwillig en gebeurt onder een schuilnaam.

Er is een klikbaar prototype voor één toestel. Er is geen server, geen wallet en geen echte uitwisseling tussen gebruikers. Alle groepen, leden, plekken, berichten en bedragen zijn verzonnen.

De eerstvolgende grote stap is twee telefoons echt een uitnodiging laten uitwisselen. Daarvoor moet eerst besluit 1 uit hoofdstuk 7 vallen.

## 2. Wat vaststaat en wat een voorstel is

Door de eigenaar bepaald:

- Deelname is vrijwillig, te vergelijken met een datingapp.
- Deelnemers zijn anoniem.
- Groei verloopt van klein naar groot: eerst twee mensen, daarna brengt ieder er twee mee.
- Betalingen lopen via stablecoins die niet van een overheid zijn.
- Screening via X of Facebook is afgevallen: omslachtig en onveilig.
- Groepen krijgen een vrij gekozen symbool.
- De app moet veel gebruiksvriendelijker zijn dan zijn eerdere project Greenbanaanas.

Vastgelegd in het ontwerp (pdf met zeven schermen, aangeleverd door de eigenaar):

- Twee leden staan in voor een nieuwkomer en beslissen samen na een ontmoeting.
- Ontmoeten gebeurt op een openbare plek, nooit bij iemand thuis.
- Geen e-mailadres, telefoonnummer of echte naam.
- De sleutel staat alleen op de telefoon. Zonder reservekopie is het account weg.
- Berichten zijn versleuteld, ook voor de beheerder.
- Tafel beheert nooit geld. Er wordt rechtstreeks van wallet naar wallet betaald.

Ingevuld door de vorige AI, en dus vrij te wijzigen:

- De tussenschermen: code invoeren, reservekopie bewaren en terugzetten, wachten op de tafel, afwijzing.
- Eén nee is genoeg, en niemand hoort wie nee zei of waarom.
- Wie een groep begint, is direct lid en slaat de kennismaking over.
- "Verstuur uitnodigingen" heet nu "Maak uitnodigingen", omdat de gebruiker de code zelf deelt.
- Alle voorbeeldgroepen en namen, het bedrag 5,00 en de munten USDC, EURC en DAI. Die munten zijn niet getoetst aan de wensen van de eigenaar.

## 3. Wat werkt en wat wordt nagespeeld

| Onderdeel | Stand |
|---|---|
| Schermen en navigatie | Werkt |
| Sleutel maken (ECDSA P-256, WebCrypto) | Werkt, maar de sleutel wordt nog nergens voor gebruikt |
| Reservekopie maken en terugzetten | Werkt, onversleuteld |
| Eigen groep, meerdere kringen, verlaten, wissen | Werkt op één toestel |
| Uitnodigingscodes | Link met SHA-256-controle op beschadiging. Dit is geen bescherming tegen wijzigen; echte bescherming vraagt een handtekening en hoort bij fase 2. |
| Instaan, ontmoeten, toelaten | Nagespeeld met knoppen in oranje stippelkaders |
| Berichten | Alleen lokaal, onversleuteld |
| Betalen | Alleen een notitie, geen wallet |
| Uitwisseling tussen toestellen | Bestaat niet |

## 4. Techniek

Eén bestand, `index.html`, met HTML, CSS en gewone JavaScript. Geen framework en geen bouwstap. De enige externe bron is Google Fonts (Inter en Space Grotesk).

Opbouw van het script:

- `st` is de volledige toestand en wordt bij elke wijziging opgeslagen in `localStorage` onder `tafel-proef-1`.
- `S` bevat de schermen, `T` de vier tabbladen binnen een kring, `A` de acties.
- `draw()` tekent het huidige scherm opnieuw. Knoppen verwijzen met `data-a` naar een actie en geven met `data-v` een waarde mee.
- `esc()` maakt gebruikersinvoer veilig voordat die in HTML komt. Gebruik dit altijd.

Belangrijkste velden in `st`:

| Veld | Betekenis |
|---|---|
| `s`, `tab` | Huidig scherm en tabblad |
| `kies` | Gekozen groepen |
| `eigen` | Zelf begonnen groep, hooguit één |
| `alias`, `sym` | Schuilnaam en symbool |
| `key`, `vp` | Privésleutel (JWK) en vingerafdruk |
| `cur` | Kring die nu open is |
| `k[groep]` | Stand per kring: `status`, `slot`, `moment`, `inv`, `note`, `ok`, `kom`, `betaald`, `msgs` |

`status` loopt van `kies` naar `wacht` naar `lid`. Bij een afwijzing wordt de kring uit `k` verwijderd.

Schermen: `start`, `code`, `herstel`, `groepen`, `naam`, `kopie`, `afspraak`, `wacht`, `nee`, `home`, `uitnodigen`, `betaal`. Tabbladen: `kring`, `tafels`, `berichten`, `ik`.

Vormgeving: achtergrond `#f3f2ec`, groen `#0f5c4d`, oker `#d88b1e` en `#a86208`, zacht groen `#e4ede9`. Er is ook een donkere variant. Oranje stippelkaders betekenen altijd: dit is een proef.

## 5. Bekende gebreken

1. De privésleutel staat leesbaar in `localStorage`. De reservekopie bevat de sleutel, berichten en kringen, ook leesbaar.
2. Op een adres als `gebruiker.github.io/tafel` delen alle projecten van die gebruiker dezelfde browseropslag. Voor echte accounts is een eigen (sub)domein nodig.
3. Google Fonts ziet het IP-adres van elke bezoeker. Zet de lettertypen in de repo voordat er echte gebruikers komen.
4. De drie momenten bij de kennismaking staan niet altijd op datumvolgorde.
5. Bij een zelf begonnen groep zegt de proef dat "een tweede lid" meebesliste, terwijl dat lid er nog niet is. Dit is ook een gat in het ontwerp, zie besluit 2.
6. Wie met een uitnodiging binnenkomt en ook een eigen groep begint, komt eerst in de eigen groep terecht.

De hoofdroute, een afwijzing, een eigen groep, wissen en terugzetten zijn één keer automatisch doorlopen in Chromium op 390 × 844, zonder scriptfouten. Niet getest: Safari, Firefox, een echte telefoon, schermlezers.

## 6. Risico's in het idee zelf

- **Relatiekaart.** Wie voor wie instaat, onthult het netwerk. Bewaart een server dat, dan beschermt een schuilnaam nauwelijks.
- **Betalingen.** Transacties op een openbare blockchain blijven zichtbaar. Eén herkende wallet kan een schuilnaam aan een persoon koppelen. Een optie: contant aan tafel.
- **Veiligheid.** Melden, blokkeren en een lid uitzetten ontbreken. Dat moet er zijn vóór de eerste echte ontmoeting tussen vreemden.
- **Privacywet.** Een schuilnaam is meestal nog een persoonsgegeven onder de AVG. Een groep kan bovendien geloof, gezondheid, politieke opvatting of geaardheid verraden, en daarvoor gelden strengere regels. Laat dit juridisch toetsen vóór een echte proef.
- **Beloftes in de tekst.** Noem berichten pas versleuteld als ze dat zijn, en noem de app niet anoniem zolang een server of betaling mensen herkenbaar maakt.

## 7. Wat Tafel niet bewaart

Dit is een proefversie die alleen op je eigen telefoon draait. Er is geen server.

Tafel bewaart niets buiten je telefoon: geen e-mailadres, telefoonnummer, echte naam of walletadres. De groepen, schuilnamen, berichten en keuzes staan alleen in de browseropslag van je eigen toestel. Niemand anders kan ze zien, ook de eigenaar niet.

Met "Alles wissen" verdwijnt alles definitief. Zonder reservekopie is er geen manier om iets terug te halen.

## 8. Open besluiten voor de eigenaar

1. **Mag de server weten wie voor wie instond?** Advies van de vorige AI: nee, bewaar dat alleen versleuteld op de telefoons van de betrokkenen. Dat is meer werk, maar past bij wat het startscherm belooft.
2. **Wie beslist er mee in een nieuwe groep met één lid?** Mogelijkheid: de eerste gast wordt door de oprichter alleen toegelaten, en vanaf drie leden gelden twee instemmers.
3. **Hoe vindt iemand zonder uitnodiging twee leden?** Het ontwerp toont het resultaat, niet de weg ernaartoe.
4. **Wat gebeurt er met wie voor iemand instond die zich misdraagt?**
5. **Welke stablecoins, en is contant ook goed?**
6. **Blijft Tafel de naam?**

Vul deze antwoorden niet zelf in. Leg ze voor.

## 9. Voorgestelde volgorde

**Fase 1: prototype aanscherpen.** Laat enkele mensen het zonder uitleg doorlopen en noteer waar ze aarzelen. Los de gebreken 3 tot en met 6 op. Klaar als een nieuwe tester zonder hulp van het startscherm tot in de kring komt.

**Fase 2: twee telefoons.** Een kleine server op de VPS van de eigenaar, met de pagina apart gehost. De server geeft alleen versleutelde pakketjes door en bewaart ze kort. Een uitnodiging is door de uitnodiger ondertekend, één keer te gebruiken en verloopt. Klaar als telefoon B met een code van telefoon A lid wordt, een tweede gebruik van die code mislukt, en de opslag van de server geen schuilnamen of relaties leesbaar bevat.

**Fase 3: berichten en veiligheid.** Versleutelde groepsberichten met een bestaande, onderzochte bibliotheek, geen eigen cryptografie. Daarnaast melden, blokkeren en uitzetten. Klaar als een verwijderd lid nieuwe berichten niet meer kan lezen.

**Fase 4: betalen.** Pas na besluit 5 en een juridische toets.

## 10. Werkafspraken

- De eigenaar doet elke `git push` zelf. Bereid commits voor, maar push nooit.
- Schrijf in het Nederlands: direct en droog, zonder reclametaal en zonder opsommingen met pijltjes.
- Geef eerlijke kritiek als er iets niet klopt. Dat wordt gewaardeerd boven instemming.
- Verzin geen gebruikers, cijfers of testresultaten. Markeer voorbeeldinhoud als proef.
- Zet geen sleutels, reservekopieën of gegevens van testers in de repo.

## 11. Hosting

Het plan is GitHub Pages, repo `wiard/tafel`, vanaf `main` en de hoofdmap. Of dat al is ingericht, is bij het schrijven niet bekend. GitHub Pages kan alleen vaste bestanden tonen, dus de server uit fase 2 draait elders.

## 12. Eerste opdracht

Lees `index.html` en doorloop de hoofdroute zelf. Controleer hoofdstuk 5 tegen de code. Meld wat afwijkt van dit document, leg de besluiten 1 en 2 voor, en wijzig nog niets voordat die beantwoord zijn.