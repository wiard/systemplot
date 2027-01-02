# Slank herstel — versie 32

Uitgevoerd op `codex/systemplot-slank`, naar `opdrachten/slank-herstel.md` en de vier besluiten van de eigenaar. Niet gepusht of samengevoegd.

## Gewijzigde bestanden

- `index.html`: korte lidnummers, notitiegrens, versleuteld QR-formaat, reeks voor grote regels en de drie bugfixes.
- `testen/systemplot-slank.cjs`: zes herstelregressies en aangepaste bestaande scenario’s.
- `sw.js`: cacheversie 32; appversie eveneens 32.
- `verslagen/slank-herstel.md`: dit verslag.
- `HANDOFF.md` en `plan/fase-3.md`: actuele status en reviewblokkade.

De al aanwezige wijzigingen aan `BESLUITEN.md` en nieuwe opdracht-/reviewbestanden zijn niet door deze herstelronde aangepast.

## Implementatie en gebruikersprobleem

Nieuwe boekingen bewaren in `names` de korte nummers `1` tot en met `6` als tekst, volgens de huidige ledenvolgorde, in plaats van volledige namen. Stabiele lid-id’s blijven de identiteit en saldoberekening bepalen; de interface haalt de codenaam uit de actieve ledenlijst. Historische regels en handtekeningen worden niet herschreven. Het notitieveld heeft `maxlength="40"`.

Boekingpakketten hebben een header van precies 29 bytes: één byte formaatversie, 16 bytes groeps-id en 12 bytes IV. De header wordt als additional authenticated data aan AES-GCM gebonden. De gecomprimeerde P-256-publieke sleutel (33 bytes, SEC1-prefix plus x-coördinaat), de 64-byte handtekening, tien bytes reeksinformatie en de gecomprimeerde boeking zitten allemaal binnen AES-GCM. Import en verificatie gebeuren met Web Crypto; er is geen eigen elliptische-krommerekenwerk. Het nieuwe boekingformaat is versie 2, het fragmentformaat versie 3. App- en cacheversie zijn 32; deze versienummers hebben verschillende functies.

Een boeking die niet onder 600 URL-tekens past, wordt in afzonderlijk met AES-GCM beveiligde fragmenten verdeeld. De bestaande wisselende QR-weergave toont die als reeks. Dit geldt voor nieuwe boekingen, delen van een regel, tegenboekingen en Bijwerken. De ontvanger verzamelt fragmenten in begrensd vluchtig geheugen, kan ze buiten volgorde ontvangen en importeert pas na volledige reconstructie en handtekeningcontrole. De gegevens worden niet afgekapt. Reeksinformatie en fragmenten worden niet opgeslagen en bij het wissen van QR-toestand verwijderd.

`importBook` leest historische namen alleen als boekingsgegevens. De functie voegt geen leden toe, ook niet bij een volle tafel na verwijderen en opnieuw aanvullen. Alleen de bestaande meedoen-/verwijderroutes beheren leden.

Bij `settled` vindt de richtingswissel vóór `checkOverDeposit` plaats. Daardoor krijgt de aflosser geen borgwaarschuwing voor de schuld die hij juist aflost. De camera registreert een herkende code vóór de asynchrone verwerking en negeert dezelfde code gedurende één seconde; een andere code kan direct worden verwerkt.

## Verificatie

Alle 15 bestaande `.cjs`-ingangspunten zijn groen: 60 taal-/schermmaatcombinaties en vijf offlinecontroles. De volledige suite is groen op NL/EN, 390×844 en 1280×900, inclusief echte service-workerinstallatie, expliciete update en offline herladen. De nieuwe regressies controleren:

1. Zes leden en een notitie van 40 tekens passen in één QR onder 600 tekens; de opgeslagen namen zijn de nummers 1–6.
2. Ontsleuteling begint na de 29-byte header; de 33-byte sleutel zit binnen de ciphertext en kan via Web Crypto worden teruggelezen.
3. Verwijderde leden keren niet terug door Bijwerken, ook niet nadat de tafel weer zes leden heeft.
4. De aflosser met een te kleine borg krijgt bij Verrekend geen foutieve waarschuwing.
5. Twee identieke camerascans binnen één seconde leiden tot één verwerkingsactie, ook bij gelijktijdige aanroep.
6. Een grote ondertekende oude regel wordt via Bijwerken als meerdere QR’s getoond en buiten volgorde volledig teruggelezen.

De bestaande tests voor gewijzigde ciphertext, ongeldige handtekening, sleutelbinding, dubbele import zonder herschrijven van opslag, saldi, sleutelwisseling, reservekopieën, berichten, talen, schermmaten en offline blijven behouden. De testopzet wisselt uitnodigingen uit waar leden nodig zijn; historische boekingsnamen dienen niet langer als impliciete toetreding. Alleen in de browsertest worden twee functies overschrijfbaar gemaakt om bevestigingsvragen en verwerkingsacties te tellen.

`node --check testen/systemplot-slank.cjs` en `git diff --check` slagen.

Lokaal herhalen:

```sh
SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer node testen/systemplot-slank.cjs

for test in testen/*.cjs; do
  SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer node "$test" || exit $?
done
```

Gebruik elders het eigen pad naar Puppeteer. De poorten 8000 en 8001 waren vrij; de offlinetest gebruikt zelf een vrije poort. Chromium heeft in deze omgeving uitvoering buiten de sandbox nodig.

## Onafhankelijke beoordeling

Nog niet goedgekeurd door agy. Een read-only aanroep stopte zonder beoordeling omdat headless agy geen toestemming voor een leescommando kon vragen. De automatische goedkeuringscontrole wees daarna twee routes af: `--dangerously-skip-permissions` zou te brede toolrechten geven; volledige broncode als reviewtekst aanleveren zou volgens de controle private broncode naar de externe agy-dienst exporteren zonder expliciete toestemming daarvoor. Er is geen oordeel van agy verzonnen en de opdracht is dus nog niet volledig klaar volgens het criterium “agy keurt goed”. Voor afronding is expliciete toestemming nodig om de relevante code en opdracht voor deze externe agy-herbeoordeling te delen, met toolgoedkeuringen ingeschakeld.

De browsercontroles gebruiken Chromium. Camerascans op fysieke telefoons en ondersteuning van gecomprimeerde P-256-import in andere browsers zijn niet afzonderlijk op toestellen getest. Het oude lokale opslagformaat blijft leesbaar; reeds getoonde versie-31-boeking-QR’s met het oude headerformaat moeten vanuit de bijgewerkte app opnieuw worden getoond.
