# Versie 38 — geheim bericht: voor wie?

Uitgevoerd volgens `opdrachten/geheim-bericht-voor-wie.md` en besluit 31. Niet gepusht.

## Wat is gebouwd

Geheim bericht begint op Mijn tafels en in een tafel met **Voor wie?**. Blauw: één persoon, één tafel, meer tafels met bovenaan Al mijn tafels. Oranje: met een woord of openbaar. De vervolgstap noemt precies wie kan lezen. Een afspraak kan alleen naar één tafel; code rood alleen naar besloten ontvangers. Openbaar vraagt een afzonderlijke bevestiging. Een woord vereist minstens drie losse woorden, met de afgesproken mondeling-doorgeven-tip.

Open bericht probeert de persoonlijke sleutel, de eigen tafels en de vaste openbare sleutel. Daarna verschijnt de vraag naar het woord; een verkeerd woord geeft “Dit bericht is niet voor jou.” De lezer toont het blauwe of oranje ontvangerlabel, het verzendmoment en bij oude berichten de bestaande ouderdomsmelding. Oude code rood toont geen alarmtekst. Berichten, woorden en verzendmomenten worden niet opgeslagen. Wijzigen van de geplakte tekst maakt een lopende leesactie ongeldig; navigatie en achtergrond verbergen de gevoelige invoer.

## Techniek en compatibiliteit

Elke identiteit krijgt een afzonderlijk ECDH P-256-paar naast het bestaande ECDSA-paar. Bestaande opslag wordt bij ontgrendelen aangevuld en direct weer versleuteld bewaard; reservekopieën behouden het paar. Publieke ECDH-sleutels reizen gecomprimeerd als 33 bytes in de versleutelde uitnodiging, boeking en bijwerkcode. Vóór raw import worden ze met de bestaande P-256-conversie naar 65 bytes omgezet. Wie een oud lid zonder bekende encryptiesleutel kiest, krijgt de vraag eerst diens bijwerkcode te scannen.

De inhoud wordt één keer met een willekeurige AES-GCM-sleutel versleuteld. Die sleutel krijgt per ontvanger een AES-GCM-verpakking: ECDH plus HKDF voor een persoon, een afgescheiden groepssleutel voor tafels, PBKDF2-SHA-256 met 600.000 iteraties en willekeurig zout voor een woord, en een vaste appsleutel voor openbaar. Alle varianten hebben dezelfde buitenstructuur, inclusief een eenmalige publieke sleutel, willekeurige ongebruikte verpakkingsplaatsen en authentificatie van de verpakkingen bij de inhoud. Ontvangertype, afzender, tijd en inhoud staan binnen de versleuteling. Een meertafelbericht noemt alleen het aantal tafels; het deelt geen adressen of namen van andere tafels.

Er zijn drie vaste pakketmaten: **4124 bytes** voor één ontvanger, **4636 bytes** voor twee tot zes tafels, **8220 bytes** voor zeven tot 24 tafels. De tekst is uitsluitend base64url, zonder kop of link. Meer dan 24 tafels wordt geweigerd. De gekozen maten laten ruimte voor Unicode en ontvangergegevens. Openbaar is bewust leesbaar voor iedereen met Systemplot.

Nieuwe boekingen hebben wireversie 5, met de ondertekende ECDH-sleutel binnen de versleuteling. Oudere wireversies blijven leesbaar; grote pakketten gebruiken de bestaande QR-fragmenten. De bijwerkcode kan sleutels overdragen zonder boekingen. Uitnodigingen dragen alleen de publieke encryptiesleutel van degene die de code toont, geen volledige ledenlijst. De oude berichtenlezers en de envelop van versie 35–37 zijn behouden. Opslagformaat blijft 5. App en serviceworker zijn versie 38.

## Gewijzigde bestanden

- `index.html`: ontvangerkeuze, labels, berichtverpakking, leesroute, ECDH-paar en sleuteloverdracht.
- `sw.js`: cacheversie 38.
- `testen/systemplot-slank.cjs`: vier aparte browserprofielen, twee tafels, ontvangersmatrix, woord/public-bevestigingen, maten en grenzen, bestaande berichten, sleutelmigratie en Safari-importregressie.
- Overige `testen/*.cjs`: versieaanduiding van de gedeelde testingangen bijgewerkt.
- `testen/README.md`, `plan/fase-3.md`, `HANDOFF.md` en dit verslag: verificatie en overdracht.

## Verificatie

Alle 15 `.cjs`-ingangspunten zijn groen: 60 taal-/schermmaatcombinaties (NL/EN op 390×844 en 1280×900) en vijf offlinecontroles, inclusief update 37→38 en offline herladen. De gezamenlijke volledige suite is ook na de laatste codewijziging groen. Geen app-JavaScript-fouten, onverwachte appnetwerkverzoeken of horizontale overflow in de geteste schermen. Syntaxcontrole en `git diff --check` slagen. De ontvangerkeuze, tafelselectie, woordroute en openbare leesroute zijn ook visueel bekeken op beide maten; schermafbeeldingen staan uitsluitend onder `/tmp/voor-wie-review`.

Lokaal herhalen vanuit de repository:

```sh
SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer node testen/systemplot-slank.cjs
```

Alle testingangen:

```sh
for test in testen/*.cjs; do
  SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer node "$test" || exit $?
done
```

Handmatig: `python3 -m http.server 8000`, open localhost:8000, maak proefidentiteiten in aparte browserprofielen en wissel uitnodigingen/bijwerkcodes uit. Kies Geheim bericht en controleer de zes keuzes, blauw/oranje labels en de extra openbare bevestiging.

Native Safari en fysieke telefoons zijn niet uitgevoerd. De automatische Safari-regressie weigert raw P-256-importen die niet precies 65 bytes zijn, ook voor ECDH. Een onafhankelijke review is niet uitgevoerd; geen merge of push.
