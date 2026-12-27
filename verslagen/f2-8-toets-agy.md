# Toets fase 2 (agy)

Datum: 27 december 2026. Onafhankelijke beoordeling op `main` (`ab05428`) van `index.html`, `sw.js`, `manifest.json`, `lib/` en de fase-2-verslagen (`verslagen/f2-1` tot en met `f2-7`). `verslagen/f2-8-toets-codex.md` is niet geraadpleegd.

## Samenvatting van het oordeel

| Eis | Oordeel | Kern |
|---|---|---|
| (a) Kan een niet-lid een groep of lid vinden? | **Voldoet met aandachtspunt** | Geen server, geen index, geen leesbare gegevens in QR of `.tafel`. Wel staan QR en overdrachtswachtwoord tegelijk op één scherm; één foto maakt offline ontcijfering zonder tijdslimiet mogelijk. |
| (b) Staat er iets onversleuteld op de telefoon? | **Voldoet op schijf, aandachtspunten rondom** | In `localStorage` staat uitsluitend versleutelde `tafel-opslag-2`; `sessionStorage`, cookies en IndexedDB blijven leeg. Wel ontbreken vergrendelknop en auto-lock, en nodigen `autocomplete`-attributen de wachtwoordbeheerder en formulierinvulhulp uit. |
| (c) Gaat er na installatie iets naar buiten? | **Voldoet niet volledig (lek bij online gebruik)** | De app-code zelf en de offlinemodus doen 0 verzoeken. Zodra het toestel online is, stuurt de browser bij elk herladen of opnieuw openen wél automatisch `GET /sw.js` naar de server, en bij een nieuwe `sw.js` direct ook alle 13 bestanden vóór gebruikerstoestemming. |
| (d) Is er achteraf iets te bewijzen over lidmaatschap of binnenbrengen? | **Voldoet** | Geen relatievelden, geen handtekeningen (`crypto.subtle.sign` wordt 0 keer aangeroepen), symmetrische kringsleutel is ontkenbaar. Klein forensisch detail: `st.eigen` / sleutel `own` onderscheidt op een ontgrendeld toestel de oprichter van een QR-ontvanger (`u-<hash>`). |

---

## Methode en uitgevoerde tests op `localhost:8028`

Statische inspectie van `index.html`, `sw.js`, `manifest.json`, `lib/qrcode.js` en `lib/jsQR.js`, aangevuld met geautomatiseerde tests in headless Google Chrome (Puppeteer) tegen een lokale HTTP-server op `http://localhost:8028` die ieder inkomend HTTP-verzoek per fase logt, plus CDP-netwerkmonitoring en directe Web Crypto/Node-ontcijfering van `localStorage`, QR-payloads en `.tafel`-bestanden.

Getest in drie gescheiden browsercontexten (A, B, C) op 390 × 844 en 1280 × 900:
- Eerste installatie, activatie van `sw.js` en controle van alle 13 gecachete URL's in `tafel-offline-5`.
- Online herladen en openen in een nieuw tabblad na installatie, plus een gesimuleerde nieuwe `sw.js`-versie (alleen in het serverantwoord, zonder bestanden in de repo te wijzigen).
- Volledig offline heropenen met query en fragment (`/?foo=bar#baz`), ontgrendelen (eerst verkeerde wachtzin, daarna juiste), kring bekijken, QR genereren en QR-overdracht van A naar B in offlinemodus.
- Aanmaken eigen kring met herkenbare geheimen (naam, afspraken, geldige SimpleX-link), afwijzen van ongeldige links (Signal, WhatsApp, `http://`, SimpleX `/c#` en `/a#`, `smp0`), berichten sturen, `.tafel`-reservekopie maken en terugzetten.
- Forensische scan van `localStorage`, `sessionStorage`, `document.cookie`, `indexedDB.databases()`, alle bodies in Cache Storage, de ruwe QR-tekst (gedecodeerd met `jsQR`) en het `.tafel`-bestand.
- Afwijzen van verkeerd QR-wachtwoord, verlopen QR-code en gemanipuleerde buitenste verlooptijd `tot`.
- Hersteltest met een bewust gemanipuleerd `.tafel`-bestand waarin verboden velden (`inv`, `ok`, `kom`, `betaald`, `note`, `uitnodiger`, `borg`) waren geïnjecteerd.
- Opruimen van oude proefopslag `tafel-proef-1` en "Alles wissen".
- Runtime-spy op `crypto.subtle.sign` gedurende de hele sessie.

Bij alle tests: 0 consolefouten, 0 pagina-exceptions, 0 horizontale overflow op 390 × 844 en 1280 × 900, 0 verzoeken naar externe domeinen.

---

## (a) Kan iemand die geen lid is een groep of lid vinden?

### Wat klopt

- **Geen server, directory of publieke metadata:** De app draait volledig lokaal. In de repository en in `index.html` staan alleen zes duidelijk gemarkeerde voorbeeldgroepen. Er worden geen echte groepen, sleutels of reservekopieën meegeleverd.
- **Versleutelde QR-overdracht:** De QR-code gegenereerd door `maakOverdracht()` (`index.html`, regels 302–311) is JSON, geen URL, met uitsluitend de velden `formaat` (`tafel-qr`), `versie` (`1`), `zout` (32 bytes base64), `iv` (12 bytes base64), `data` (AES-256-GCM ciphertext) en `tot` (verlooptijd in ms). In de geteste QR (657 tekens) kwamen groepsnaam, afspraken, SimpleX-link, schuilnaam, vingerafdruk en kringsleutel nergens leesbaar voor.
- **Sterkte van het overdrachtswachtwoord:** `rnd() + '-' + rnd()` kiest 16 willekeurige tekens uit een alfabet van 31 tekens (~79,2 bits entropie; de kleine modulo-bias van `x % 31` op een byte is verwaarloosbaar) gecombineerd met 600.000 rondes PBKDF2-SHA256. Wie alleen de QR-code onderschept zonder wachtwoord kan deze niet offline kraken.
- **Verlooptijd en manipulatiecontrole:** Een verlopen QR en een QR waarvan het buitenste `tot`-veld was gewijzigd werden beide geweigerd door `leesQR()` en `ontvangKring()`.
- **Versleutelde reservekopie (`.tafel`):** Bevat alleen `formaat`, `versie`, `zout`, `iv` en `data` (PBKDF2-SHA256, 600.000 rondes, AES-256-GCM). Zonder reservewachtzin zijn groepen, leden en SimpleX-links onvindbaar.
- **URL-fragmenten opgeruimd:** Oude uitnodigingsfragmenten in `#...` worden genegeerd en bij openen verwijderd via `history.replaceState` (`index.html`, regel 527; geverifieerd met `/#oud-fragment-test`).
- **SimpleX-validatie:** Signal-links, WhatsApp-links, `http://`, SimpleX-kanaallinks (`/c#`), contactlinks (`/a#`), `smp0` en willekeurige domeinen werden alle geweigerd. De knop `Open in SimpleX` verschijnt alleen voor leden en niet op het wachtscherm.

### Gevonden zwakke plekken en grenzen

1. **QR-code en overdrachtswachtwoord staan tegelijk op één scherm (`index.html`, regel 456):** Op het scherm `uitnodigen` staat het wachtwoord direct onder de QR-afbeelding. Als een omstander of camera één foto van het scherm maakt, heeft die zowel QR als wachtwoord. Omdat de geldigheidsduur van 2 minuten (`tot`) uitsluitend lokaal door de klok van de ontvangende Tafel-app wordt gecontroleerd, kan een buitenstaander met die foto het pakket op elk later tijdstip offline ontcijferen (buiten Tafel om, zonder klokcontrole) en zo de permanente kringsleutel, groepsnaam, afspraken en SimpleX-groepslink verkrijgen. Met die SimpleX-link is de externe chatgroep te benaderen.
2. **Beperkte leesbare QR- en bestandsmetadata:** Zonder wachtwoord verraadt een QR-code nog wel dat het om een Tafel-overdracht gaat (`formaat: "tafel-qr"`), het exacte aanmaaktijdstip (`tot - 120000` ms) en de niet-opgevulde lengte van `data` (indicatie van de lengte van afspraken/link). Hetzelfde geldt voor het `.tafel`-bestand (`formaat: "tafel-reservekopie"` en bestandsgrootte).

---

## (b) Staat er iets onversleuteld op de telefoon?

### Wat klopt

- **`localStorage`:** Bevat uitsluitend één Tafel-sleutel (`tafel-opslag-2`) met exact drie velden: `zout` (32 bytes base64), `iv` (12 bytes base64) en `data` (AES-256-GCM ciphertext met 600.000 rondes PBKDF2-SHA256). Geen enkel geheim (wachtzin, reservewachtzin, schuilnaam, groepsnaam, afspraken, SimpleX-link, bericht, vingerafdruk, overdrachtswachtwoord) kwam voor in `localStorage`.
- **Oude onversleutelde proefopslag:** Een vooraf geplaatste `tafel-proef-1` werd bij het openen direct verwijderd.
- **Overige browseropslag:** `sessionStorage`, `document.cookie` en `IndexedDB` bleven volledig leeg.
- **Cache Storage:** `tafel-offline-5` bevat uitsluitend de 13 statische appbestanden; geen enkel gebruikersgegeven kwam voor in de gecachete bestanden.
- **Verkeerde wachtzin:** Geeft alleen een foutmelding, opent geen schermen en laat de opgeslagen waarde in `localStorage` byte-voor-byte ongewijzigd.
- **Alles wissen:** Verwijdert `tafel-opslag-2` uit `localStorage`, verhoogt `opslagGeneratie` (voorkomt late overschrijving), wist `opslagKey`, `zout`, `st`, `kringGegevens`, `invoer`, `overdracht`, `ontvangen` en trekt de Blob-URL van de reservekopie in.

### Gevonden zwakke plekken en grenzen

1. **Geen vergrendelknop en geen automatische vergrendeling:** Eenmaal ontgrendeld blijft `opslagKey` actief en blijven de ontcijferde toestand (`st`, inclusief de ECDSA-privésleutel `st.key.d`, `alias`, berichten en alle `kring.sleutel`-waarden), `kringGegevens` en de zichtbare DOM open staan totdat de pagina wordt herladen, de tab wordt gesloten of "Alles wissen" wordt gebruikt. Bij een op het beginscherm geïnstalleerde PWA (iOS/Android) houdt het besturingssysteem het webview op de achtergrond vaak langdurig in leven, inclusief schermafdruk in de app-wisselaar. Ook `wisOverdracht` hangt aan `pagehide` en niet aan `visibilitychange`, waardoor een open QR-scherm pas na het verstrijken van de 2-minutentimer verdwijnt als de gebruiker tussendoor van app wisselt.
2. **`autocomplete="new-password"` / `"current-password"` op het wachtzinscherm (`index.html`, regel 487):** De browser en OS-wachtwoordbeheerder (iCloud Keychain, Google Password Manager) worden actief uitgenodigd om de lokale wachtzin op te slaan. Als een gebruiker daarmee instemt, staat de sleutel tot de lokale opslag buiten Tafel opgeslagen en mogelijk gesynchroniseerd met een clouddienst.
3. **Ontbrekende `autocomplete="off"` op het eigen-kringformulier (`index.html`, regel 397):** `#oS`, `#oN`, `#oSimplex` en `#oA` hebben geen `autocomplete`-attribuut (geverifieerd in de DOM), waardoor browserinvulhulp of het toetsenbordwoordenboek op de telefoon groepsnamen, SimpleX-links en afspraken onversleuteld kunnen onthouden. (`#alias`, `#bericht`, `#reserveWachtzin` en `#qrWachtwoord` hebben wel `autocomplete="off"`.)
4. **Sporen van installatie en bezit:** Ook met versleutelde opslag en na "Alles wissen" blijven de Service Worker en Cache Storage (`tafel-offline-5`) aanwezig op het toestel. Daarmee is zichtbaar dat Tafel is geïnstalleerd. Zolang een kluis bestaat, tonen de sleutelnaam `tafel-opslag-2` en de ciphertextlengte dat er opgeslagen gegevens zijn en grofweg hoe groot die zijn. Eerder gedownloade `.tafel`-bestanden (versleuteld) of opgeslagen QR-afbeeldingen vallen buiten het bereik van "Alles wissen".
5. **Enkelvoudige vs. dubbele versleuteling binnen de kluis:** Op schijf (`localStorage`) is alles versleuteld. Na ontcijfering van de buitenste laag met de apparaatwachtzin staan `st.alias`, `st.vp`, `st.key` en lokale `msgs` leesbaar in de buitenste JSON, terwijl `kring.data` nog apart versleuteld is maar direct naast zijn eigen `kring.sleutel` staat. Op schijf is dit geen onversleuteld lek, maar een gelekte apparaatwachtzin ontsluit daarmee wel alles in één keer.

---

## (c) Gaat er na installatie iets naar buiten?

### Wat klopt

- **Geen netwerkcode in app of bibliotheken:** `index.html`, `lib/qrcode.js` en `lib/jsQR.js` bevatten geen `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon`, externe lettertypen, trackers of CDN-verwijzingen.
- **Strikte cache-only `fetch`-handler in `sw.js`:** Na installatie bedient `sw.js` alle 13 bestanden uit `tafel-offline-5` zonder netwerkfallback.
- **Volledig offline zonder netwerkverkeer:** Met het netwerk uit (`setOfflineMode(true)`) leverden openen in een nieuw tabblad (`/?foo=bar#baz`), ontgrendelen, kring bekijken, QR genereren en een volledige QR-overdracht naar browser B exact **0 serververzoeken** en **0 fouten** op.
- **SimpleX-link lekt geen `Referer`:** De knop opent alleen na expliciete klik van de gebruiker en gebruikt `target="_blank" rel="noopener noreferrer"`.

### Gevonden lek (in strijd met besluit 11 en de vaste eis uit `plan/fase-2.md`)

1. **Automatische `GET /sw.js` bij elk online openen of herladen:**
   In de Puppeteer-test op `localhost:8028` was het serverlog per fase ondubbelzinnig:
   - Fase `2-online-reload-1` (herladen na voltooide installatie, `sw.js` ongewijzigd): **`GET /sw.js [SW:script]`** bereikte de server.
   - Fase `3-online-new-tab` (nieuw tabblad openen terwijl online, `sw.js` ongewijzigd): opnieuw **`GET /sw.js [SW:script]`** naar de server.
   - Fase `5-offline-new-tab` (nieuw tabblad terwijl offline): **0 verzoeken**.

   Oorzaak: `index.html` roept bij elke paginalading `navigator.serviceWorker.register('./sw.js')` aan (regel 520), en browsers voeren bovendien bij navigatie onder een actieve service worker automatisch een byte-voor-byte updatecontrole op `sw.js` uit die de `fetch`-handler van de service worker omzeilt.
   Gevolg in productie (op `systemplot.com` via GitHub Pages): **elke keer dat een gebruiker Tafel opent terwijl de telefoon internet heeft, gaan DNS-query, TLS SNI (`systemplot.com`), IP-adres, tijdstip en User-Agent naar buiten naar de hostende server, CDN en internetprovider.** Dit botst rechtstreeks met besluit 11 (*"Tafel werkt na de eerste keer openen offline en praat daarna met geen enkele server. ... De eigenaar aanvaardt metadata van buiten niet als restrisico"*) en met de vaste eis in `plan/fase-2.md` (*"Na de eerste keer openen doet de app geen enkel netwerkverzoek meer"*).

2. **Automatische download van alle 13 bestanden bij een nieuwe `sw.js` vóór gebruikerstoestemming:**
   In fase `4-online-sw-update-available` (gesimuleerde nieuwe `VERSION` in `sw.js`) haalde Chrome zonder enige klik van de gebruiker niet alleen `GET /sw.js` op, maar tijdens het `install`-event meteen ook alle 13 bestanden uit `ASSETS` (met `{cache: 'reload'}`), en maakte cache `tafel-offline-6-test` aan. De knop "Ververs en gebruik nieuwe versie" houdt alleen de *activatie* tegen, niet het netwerkverzoek. (Dit is een bekende eigenschap van het Service Worker-model, maar wel een reëel uitgaand verzoek na installatie.)

3. **Indirect uitgaand verkeer buiten Tafel (geen automatisch lek, wel te benoemen):**
   - Klikken op **Open in SimpleX** verlaat Tafel en legt verbinding via de SimpleX-app (of bij afwezigheid daarvan via de browser naar `smpX.simplex.im` / `simplex.chat`, zonder `#fragment` in de HTTP-aanvraag en zonder `Referer`). Dit hoort bij besluit 11.
   - Het opslaan van `#wachtzin` via `autocomplete="new-password"` / `"current-password"` kan via iCloud Keychain of Google Password Manager tot cloudsynchronisatie leiden als de gebruiker dat toestaat.

---

## (d) Is er iets achteraf te bewijzen over wie lid was of wie wie binnenbracht?

### Wat klopt

- **Geen relatiedossier:** Inspectie van de ontcijferde toestand van zowel zender A als ontvanger B toont uitsluitend de velden `s`, `taal`, `kies`, `eigen`, `versie`, `alias`, `sym`, `key`, `vp`, `k`, `cur`, `coin`, `tab`, `proef`, en per kring uitsluitend `status`, `slot`, `kring` (`sleutel`, `iv`, `data`), `msgs` en (alleen tijdens status `wacht`) `moment` en `momentTs`. Er bestaat geen enkel veld voor uitnodiger, ontvanger, borg, aanwezigheid, uitsluiting of betaalbevestiging.
- **Strikte whitelist bij openen en herstel:** Bij het terugzetten van een bewust aangepast `.tafel`-bestand met geïnjecteerde velden (`uitnodiger`, `inv`, `ok`, `kom`, `betaald`, `note`, `borg`) stripte `leesToestand()` alle zeven velden volledig.
- **Geen afwijzings- of ontmoetingsgeschiedenis:** Bij afwijzing aan tafel (`klik`: `nee` of `zij`) verdween de kring volledig uit `st.k` en `st.kies`. Bij toelating (`klik`: `ja`) werden `moment` en `momentTs` direct verwijderd.
- **Anonieme QR-overdracht:** De ontcijferde QR-payload bevat uitsluitend `{tot, kring}`. In de opgeslagen toestand van ontvanger B kwamen schuilnaam, vingerafdruk en publieke sleutel van zender A niet voor. In de toestand van zender A kwam niets van ontvanger B, de QR-code of het wachtwoord voor.
- **Geen cryptografische handtekeningen:** De runtime-spy bevestigde **0 aanroepen** van `crypto.subtle.sign()`. Hoewel `maakKey()` een ECDSA P-256-sleutelpaar aanmaakt, wordt daarmee niets ondertekend en wordt de publieke sleutel nergens gedeeld. Lidmaatschap berust uitsluitend op bezit van de gedeelde symmetrische kringsleutel (`kring.sleutel`), waarmee iedere bezitter identieke kringpakketten of QR-codes kan namaken. Tegenover derden is dus niet cryptografisch te bewijzen dat een bepaald persoon lid was of iemand binnenbracht.

### Nuances en kleine sporen

1. **Oprichter versus QR-ontvanger zichtbaar op een ontgrendeld toestel (`own` vs. `u-<hash>`):** Op het toestel van de oprichter (A) wordt een zelf aangemaakte kring opgeslagen onder sleutel `own` met `st.eigen = {id: 'own', own: true}`. Op het toestel van een QR-ontvanger (B) krijgt exact dezelfde kring sleutel `u-<32 hex>` (afgeleid uit `SHA-256(kring.sleutel)`) en blijft `st.eigen` gelijk aan `null`. Dit levert geen onweerlegbaar bewijs aan derden op (wie de kringsleutel kent kan zelf een lokale opslag met `own` maken), maar bij onderzoek van een ontgrendelde telefoon of ontcijferde reservekopie is wel zichtbaar of die kring vermoedelijk op dat toestel is aangemaakt of via QR is ontvangen.
2. **Feitelijke (niet-cryptografische) sporen op een ontgrendeld toestel of in SimpleX:** Op een ontgrendeld toestel of in een ontcijferde reservekopie vormt bezit van dezelfde `kring.sleutel` (en identieke overgenomen `kring.iv` en `kring.data`), lokale `msgs` en de SimpleX-link natuurlijk wel een feitelijke aanwijzing van lidmaatschap. Dat valt onder het in besluit 11 aanvaarde restrisico van een ontgrendelde telefoon in verkeerde handen. Buiten Tafel houdt SimpleX Chat op telefoons een eigen lokale groepsstaat bij zodra de SimpleX-link is gevolgd.
3. **Kleine functionele kanttekening bij QR-ontvangst voor bestaande leden:** Zodra een gebruiker al lid is van een kring (`home`), is er in de navigatie geen knop meer om het scherm `code` (QR scannen) te bereiken zonder eerst de laatste kring te verlaten. Dit is geen bewijs- of privacylek, maar relevant bij B1 wanneer iemand op dezelfde telefoon een tweede kring via QR wil ontvangen.
4. **Verouderde metatekst:** `<meta name="claude:search">` op regel 9 van `index.html` noemt nog het oude proefverhaal ("laat de kring groeien door zelf twee mensen uit te nodigen"), en `L.nl`/`L.en` bevatten nog enkele ongebruikte sleutels uit fase 1 (`codeProef`, `uitLabel`, `uitGewijzigd`). Geen beveiligingsprobleem, wel opruimbaar.

---

## Open punten voor HANDOFF.md / vervolg

1. **Besluit/oplossing voor `GET /sw.js` bij online openen (eis c / besluit 11):** Een standaard gehoste PWA met actieve Service Worker op HTTPS stuurt bij elk online openen een updatecontrole naar de server (en haalt bij een nieuwe versie direct de bestanden op). Als nul metadata naar buiten ook bij online geopende telefoons hard blijft, moet dit expliciet met de eigenaar worden besproken: óf dit verzoek wordt als onvermijdelijke browsergrens van web-PWA's vastgelegd (of beperkt via een handmatige updateknop zonder automatische `register()`-herhaling, al blijft navigatie-updatecontrole browsergedrag zolang een SW actief is), óf distributie moet zonder online herbezoek van een web-origin.
2. **QR en wachtwoord scheiden op het scherm (eis a):** Toon het overdrachtswachtwoord pas na een extra tik of verberg de QR zolang het wachtwoord zichtbaar is, zodat één foto van het scherm niet direct beide geeft.
3. **Vergrendelknop, auto-lock en `autocomplete` aanscherpen (eis b):** Voeg een knop "Vergrendel" en vergrendeling bij achtergrond/inactiviteit toe (en wis een open QR ook bij `visibilitychange`). Overweeg `autocomplete="off"` op `#oS`, `#oN`, `#oSimplex`, `#oA` en heroverweeg `current-password`/`new-password` op `#wachtzin` tegen ongewenste cloudsynchronisatie.
4. **Uniforme kring-ID (`u-<hash>`) ook voor de oprichter (eis d):** Door ook zelf aangemaakte kringen onder `u-<hash>` op te slaan verdwijnt het zichtbare `own`-onderscheid tussen oprichter en QR-ontvanger.
5. **Handmatige controles die nog openstaan:** Safari (iOS/macOS), fysieke camera-naar-scherm QR-scan tussen twee echte telefoons en PWA-installatie op het beginscherm (B1).
