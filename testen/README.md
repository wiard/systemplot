# Regressies voor Systemplot 36

De actuele scenario’s staan in `systemplot-slank.cjs`. De veertien bestaande `.cjs`-namen blijven uitvoerbare ingangspunten en roepen het passende deel van dezelfde suite aan. Assertions voor vervallen terugcodes, losse sleutelscans, aparte afspraakbriefjes en geplakte boekingen zijn vervangen door assertions voor de nieuwe routes.

Gebruik Node en een bestaande Puppeteer-installatie. Er zijn geen nieuwe appafhankelijkheden toegevoegd.

```sh
SYSTEMPLOT_PUPPETEER=/pad/naar/node_modules/puppeteer node testen/systemplot-slank.cjs
```

Als Puppeteer lokaal resolveerbaar is, kan de omgevingsvariabele wegblijven. De suite gebruikt vier geïsoleerde browsercontexten, onderschept lokale bestanden en test Nederlands en Engels op 390×844 en 1280×900. De afzonderlijke offlinecontrole start en sluit zelf een HTTP-server op een vrije lokale poort. Er is geen bestaande server op 8000/8001 nodig.

Alle ingangspunten uitvoeren:

```sh
for test in testen/*.cjs; do
  SYSTEMPLOT_PUPPETEER=/pad/naar/node_modules/puppeteer node "$test" || exit $?
done
```

De subsets zijn `scanner`, `ledger`, `messages`, `legacy` en `lifecycle`. Bijvoorbeeld:

```sh
SYSTEMPLOT_PUPPETEER=/pad/naar/node_modules/puppeteer node testen/systemplot-slank.cjs messages
```

Optioneel bewaart `SYSTEMPLOT_SCREENSHOTS=/tmp/systemplot-review` schermafbeeldingen buiten de repository. Alle accounts en groepen zijn tijdelijke proefgegevens. Sleutels en reservekopieën worden tijdens de test alleen in browsergeheugen en geïsoleerde browseropslag gebruikt.

De automatische tests vervangen geen controle van cameratoestemming, klembordtoestemming en delen op fysieke iOS-/Android-toestellen.

Slank 2 voegt de tien scenario’s uit `opdrachten/slank-2-open-vragen.md` toe: berichtleeftijd, stille dubbele boekingen, afspraakvolgnummers, vertrek vóór sleutelwisseling, tweerichtingsbijwerken en versiegebonden code-roodinstellingen. De bijwerkreeks bevat nu ook een instellingsrecord wanneer er geen boekingen zijn. De offlineproef controleert update 37→38.

Kas v36 test betaalvoorstellen per eenheid, Geregeld via echte boeking-QR’s, een kort verplicht uitgavenformulier, Meer met deelnemers/eenheid/categorie/borg, uitgaventotalen, borgwaarschuwing vóór opslaan en ontgrendelen van bewaard home/group naar scanner. De bestaande regressies voor handtekeningen, QR-structuur, oude boekingen en vertrek blijven actief.

Versie 38 voegt de ontvangersmatrix toe: één persoon, één tafel, meer tafels, Al mijn tafels, met drie losse woorden en openbaar. Vier onafhankelijke identiteiten gebruiken twee tafels. Tests controleren de blauwe/oranje labels, extra openbare bevestiging, geweigerde berichtsoorten, vaste pakketmaten 4124/4636/8220 bytes, grenzen 6/24/25 tafels, versie 35–37-berichten, sleuteloverdracht bij uitnodigen/boeken/bijwerken en migratie van oude opslag. De Safari-nabootsing weigert ook voor ECDH raw-importen zonder 65-byte decompressie. Native Safari blijft een handmatige controle. Optionele screenshots omvatten de ontvangerkeuze, tafelselectie, woordroute en openbare leesroute.
