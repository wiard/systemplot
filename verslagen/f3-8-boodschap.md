# F3-8: Geheime boodschap

Gebouwd op `codex/f3-boodschap`. Niet gepusht; beoordeling en samenvoegen staan open.

## Gewijzigde bestanden en uitvoering

- `index.html`: onder Maak geheim briefje staat Schrijf geheime boodschap. Het nieuwe scherm heeft de gevraagde NL/EN-uitleg, een tekstvak met limiet van 500 UTF-16-eenheden (dezelfde telling als HTML `maxlength`), een resterende teller, Versleutel en een selecteerbare uitvoer met Kopieer. Bewerken wist eerdere uitvoer.
- `index.html`: `makeMessage` gebruikt de bestaande Web Crypto-sleutelafleiding met eigen doel `systemplot-message-v1`, AES-256-GCM en een nieuwe willekeurige 12-byte IV. De plaintext bevat een big-endian lengteprefix van twee bytes, uitsluitend de UTF-8-boodschap en willekeurige padding tot een veelvoud van 256 bytes. Het pakket bevat IV, ciphertext en authenticatietag en wordt base64url zonder paddingtekens. Geen afzender, groepsnaam, JSON-object of voorvoegsel in de inhoud. De bestaande PBKDF2-fallback van `purposeKey` blijft behouden.
- `index.html`: het plakscherm probeert het bestaande afspraakbriefje eerst en daarna de boodschap. Dezelfde selectie van het langste base64url-stuk uit begeleidende tekst blijft gelden. Het leesscherm toont alleen Uit/From met de lokaal bekende groepsnaam en de boodschap. Beide worden met `textContent` gevuld; nieuwe regels blijven zichtbaar en URLs worden geen links.
- `index.html`: boodschappen staan uitsluitend in tijdelijke lokale functievariabelen en schermvelden, nooit in `st`, opslag of een reservekopie. Navigatie en opnieuw tekenen wissen oude DOM-velden vóór vervanging, ook als iemand nog een DOM-referentie vasthoudt. Achtergrond, pagehide en de bestaande automatische vergrendeling wissen invoer, uitvoer en gelezen tekst. Een schermgeneratie voorkomt dat vertraagde crypto na vertrek opnieuw tekst toont.
- `sw.js`: cacheversie 18.
- `testen/f3-3-telefoon.cjs`: updatecontrole van cache 17 naar 18 aangepast.
- `testen/f3-8-boodschap.cjs`: nieuwe Chromium-test met drie geïsoleerde profielen, beide talen en 390×844 en 1280×900. De test deelt groepsgegevens als fixture; de bestaande briefjestest controleert daarnaast de echte QR-overdracht en ledenverwijdering.
- `HANDOFF.md` en `plan/fase-3.md`: taak geregistreerd als gebouwd, ter beoordeling.
- `opdrachten/f3-8-boodschap.md`: aangeleverde opdracht meegenomen in de commit.

## UX-probleem

Groepsleden kunnen nu een korte tekst voor hun groep delen zonder afzenderinformatie in het pakket. Ontvangers gebruiken het bestaande plakscherm; afspraakbriefjes behouden hun bestaande bevestiging en versieafhandeling. Er ontstaat geen berichtenarchief.

## Verificatie

Alle negen scripts onder `testen/*.cjs` slagen (exitcode 0), inclusief de bestaande QR-, verwijder-, afspraak-, briefjes- en offline-updatetests. De nieuwe test slaagt in alle vier taal/formaatcombinaties. Getoetst: encryptie en kopiëren, selectie, afzonderlijke willekeurige uitvoer, pakketlengte en payload zonder metadata, gescheiden briefje- en boodschapsleutels, actuele tegenover oude groepssleutel en seq, beschadiging, emoji, HTML en URL als tekst, maximumlengte, bestaande briefjes, ongewijzigde opslag, geen netwerkverzoeken of consolefouten. Invoer, uitvoer en gelezen tekst worden ook via bewaarde DOM-referenties gecontroleerd na teruggaan, visibilitychange, pagehide en vergrendeling. Vertraagde encryptie en decryptie zijn getest na vertrek en pagehide.

Schermen op mobiel visueel bekeken: `/tmp/f38-nl-390-write.png` en `/tmp/f38-nl-390-read.png`. Schermafbeeldingen voor alle combinaties staan buiten de repository in `/tmp/f38-*.png`. Safari en fysieke telefoons zijn niet getest.

## Lokaal controleren

Start in de repository `python3 -m http.server 8000`. Gebruik een bestaande Puppeteer-installatie buiten de app:

```sh
export SYSTEMPLOT_URL=http://localhost:8000
export SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer
node testen/f3-8-boodschap.cjs
for testfile in testen/*.cjs; do node "$testfile" || break; done
```

Handmatig: open een groep, kies Schrijf geheime boodschap, schrijf tekst en versleutel. Kopieer en plak bij een ander lid met dezelfde actuele groepssleutel via Plak geheim briefje. Controleer groepsnaam en tekst; ga terug en controleer dat het schrijfscherm weer leeg is. Na sleutelvernieuwing kan het profiel met de oude sleutel nieuwe boodschappen niet lezen.
