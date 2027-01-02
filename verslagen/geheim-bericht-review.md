# Beoordeling: versie 38 — geheim bericht: voor wie?

Beoordeeld: commit `690a820` (`Voeg ontvangerkeuze en persoonlijke berichten toe in versie 38`) op branch `codex/geheim-bericht-voor-wie` tegen `opdrachten/geheim-bericht-voor-wie.md` en Besluit 31 (`BESLUITEN.md`).

**Eindoordeel: NIET AKKOORD** — de cryptografische basis (ECDH P-256 33→65 bytes, eenmalige AES-GCM met verpakte sleutel `K`, kop-loze vaste envelopmaten, compatibiliteit met v35–37 en alle 15 testsuites) is degelijk uitgevoerd, maar er zit één blokkerend vertrouwelijkheids- en functioneel gebrek in **Code rood naar meerdere tafels** (`index.html:900` en `index.html:925`), waarbij de geheime code-roodbetekenis van de eerste tafel naar alle andere geselecteerde tafels lekt.

---

## Samenvatting per controlepunt

| # | Controlepunt | Status |
|---|---|---|
| 1 | ECDH P-256 sleutelpaar per lid, 33 bytes op de draad, 65 bytes vóór `importKey` | Voldaan (met aandachtspunt sleutelbinding) |
| 2 | Inhoud één keer AES-GCM versleuteld met willekeurige sleutel `K` | Voldaan |
| 3 | `K` verpakt per ontvanger: ECDH+HKDF, groepssleutel, PBKDF2, vaste sleutel | Voldaan |
| 4 | Envelop zonder kop, geen soort ontvanger of label buiten de versleuteling | Buitenkant voldaan; **blokkerend lek binnen inhoud bij Code rood naar meerdere tafels** |
| 5 | Vaste maten: één ontvanger (4124 B), tot 6 tafels (4636 B), tot 24 tafels (8220 B) | Voldaan |
| 6 | Alle zes ontvangersoorten werken | Deels (Code rood bij Meer tafels / Al mijn tafels toont verkeerde tafelbetekenis) |
| 7 | Labels en teksten correct in beide talen (NL/EN) | Voldaan |
| 8 | Oude berichten (v35–37) openen nog | Voldaan |
| 9 | Alle tests slagen, `VERSION`/cache op 38, niet gepusht | Voldaan |

---

## Blokkerende bevinding

### 1. Code rood naar meerdere tafels lekt `codeRedText` van tafel 1 naar andere tafels (`index.html:900`, `index.html:925`)

In `makeRecipientMessage` (`index.html:900`) staat:
```js
if(kind==='red')text=kringGegevens.get(gids[0]).codeRedText||t('red');
```
En `readRecipientMessage` (`index.html:925`) geeft `o.text` rechtstreeks terug als `message`, waarna `A.readNote` (`index.html:533`) die tekst toont.

**Gevolgen:**
1. **Vertrouwelijkheidslek tussen tafels:** Als een lid **Code rood** verstuurt naar *Meer tafels* of *Al mijn tafels* (bijvoorbeeld Tafel A met noodbetekenis `"Kom naar kelder nummer 14"` en Tafel B met `"Bel noodnummer X"`), wordt de `codeRedText` van `gids[0]` (Tafel A) in het gedeelde bericht versleuteld. Leden die uitsluitend in Tafel B zitten, krijgen daarmee de geheime noodinstructie/plek van Tafel A te zien en niet de code-roodbetekenis van hun eigen Tafel B. Dit is in strijd met de isolatie tussen tafels, Besluit 29.4 (*"De betekenis is een groepsinstelling"*) en de claim in `verslagen/geheim-bericht-voor-wie.md` (*"het deelt geen adressen of namen van andere tafels"*).
2. **Regressie t.o.v. v35–37 bij één tafel (`mode === 'table'`):** In v37 (`readNote`, `index.html:487`) stuurde de afzender alleen de placeholder `'red'` en vulde de ontvanger lokaal `kringGegevens.get(gid).codeRedText || t('red')` in. In v38 wordt nu de tekst (of de taalgebonden fallback `t('red')`) van de afzender letterlijk bij de ontvanger weergegeven.

**Benodigde herstelactie:**
- Voor `mode === 'table'` en `mode === 'tables'` bij `kind === 'red'`: stuur alleen een vaste placeholder (zoals `'red'`), nooit `kringGegevens.get(gids[0]).codeRedText`.
- Vul bij het openen in `readRecipientMessage` voor `route === 'table'` en `o.kind === 'red'` lokaal de `codeRedText` van de gematchte tafel(s) in (`kringGegevens.get(gid).codeRedText || t('red')`; als de lezer in meerdere gematchte tafels zit, kunnen de unieke lokale betekenissen van die tafels worden getoond, zonder ooit gegevens van een andere tafel over de draad te sturen).
- Voor `mode === 'person'` (waar de ontvanger via ECDH ontsleutelt zonder `gid`, terwijl afzender en ontvanger wel dezelfde tafel `gids[0]` delen) kan `kringGegevens.get(gids[0]).codeRedText || t('red')` wel worden meegestuurd zonder tafelgrenzen te overschrijden.
- Voeg een regressietest in `testen/systemplot-slank.cjs` toe: verstuur `code red` naar twee tafels met verschillende `codeRedText` en controleer dat Tafel 1 alleen de betekenis van Tafel 1 ziet en Tafel 2 alleen de betekenis van Tafel 2.

---

## Gedetailleerde beoordeling van de cryptografie

### 1. ECDH P-256 sleutelpaar, 33 bytes op de draad en 65-byte decompressie
- **Sleutelgeneratie en opslag (`index.html:292`, `326`, `380`, `854`):** Elke identiteit krijgt naast het ECDSA-paar een apart ECDH P-256-paar (`st.encKey`), opgeslagen in de versleutelde opslag en behouden in reservekopieën. Bestaande opslag zonder `encKey` wordt bij ontgrendelen in `leesToestand` aangevuld en direct versleuteld bewaard (`await save()`).
- **Compressie (`index.html:855`):** `compressedEncryptionKey` bouwt correct het 33-byte SEC1-gecomprimeerde punt (`0x02`/`0x03` op basis van pariteit van `y` + 32-byte `x`), gecodeerd als 44-tekens base64url.
- **Decompressie vóór `importKey` (`index.html:766-773`, `856`):** `decompressP256` controleert lengte (`33`), prefix (`2` of `3`), bereik (`x < p`), kwadratische rest (`y² ≡ x³ - 3x + b mod p`) en pariteit, en levert exact 65 bytes (`0x04 || x || y`). Alle `raw` P-256 `importKey`-aanroepen in `index.html` (zowel ECDSA op regel 781 als ECDH op regel 856) gaan via `decompressP256`. De ECDH publieke import gebruikt `usages = []`, conform WebCrypto/Safari.
- **Transport in alle drie paden (binnen AES-GCM):**
  - *Meedoen:* `A.invite` (`index.html:622`) zet alleen `{[st.memberId]: compressedEncryptionKey(st.encKey)}` in `kringPak` (veld `e`, versleuteld met de groepssleutel).
  - *Boekingen:* `appendBook` (`index.html:741`) zet `r.encPub` in `bookBody(r)` (dus ECDSA-ondertekend door `r.maker`). `encodeBookQR` (`index.html:760`) schrijft wireversie `5` met exact 33 ruwe bytes op offset `107..140` binnen het AES-GCM-pakket. `decodeBookQR` (`index.html:781-782`) leest zowel wireversie `2` (oud) als `5` (nieuw).
  - *Bijwerken:* `syncQRs` (`index.html:790`) neemt de encryptiesleutels op in wireversie `4` (`x[5]`), binnen AES-GCM en automatisch gefragmenteerd via wireversie `3` als de URL ≥ 600 tekens wordt.

### 2. Eenmalige AES-GCM inhoudsversleuteling met willekeurige sleutel `K`
- `makeRecipientMessage` (`index.html:910-915`) genereert per bericht een willekeurige 32-byte sleutel `raw` (`AES-GCM` 256-bit), vult de plaintext met willekeurige bytes (`crypto.getRandomValues`) en een 2-byte big-endian lengtevoorvoegsel, en versleutelt de inhoud één keer met een eigen 12-byte random IV en `additionalData: packet.slice(0, offset)`.
- Omdat `packet.slice(0, offset)` het zout, de efemere publieke sleutel én alle verpakkings-slots omvat, maakt elke wijziging aan kopbytes of aan welk verpakkings-slot dan ook de GCM-tag van de inhoud ongeldig.

### 3. Verpakking van `K` per ontvangersoort
- **Persoon (`sharedMessageKey`, `index.html:890-893`, `904-906`):** Vers eenmalig ECDH P-256 sleutelpaar (`ephemeral`) → `deriveBits` (256 bit) → HKDF-SHA-256 met 32-byte willekeurig `salt` (`packet.slice(0,32)`) en `info: 'systemplot-person-v38'` → AES-256-GCM verpakkingssleutel.
- **Tafel(s) (`index.html:909`):** Voor elke tafel afzonderlijk `purposeKey(sleutel, 'systemplot-wrap-v38')`, domeingescheiden van `systemplot-note-v1`, `systemplot-message-v1` en `systemplot-book-v1`.
- **Woord (`index.html:888`, `907`):** `reserveKey(normalizeWord(word), salt)` gebruikt exact de toegangscode-instellingen uit `store.get` (`PBKDF2`, `SHA-256`, `600.000` iteraties, 32-byte willekeurig `salt`, AES-256-GCM).
- **Openbaar (`index.html:889`, `908`):** Vaste appsleutel via `purposeKey(bytes64(new Uint8Array(32).fill(38)), 'systemplot-public-v38')`.
- Elk slot (60 bytes = 12-byte random IV + 32-byte versleutelde `K` + 16-byte GCM-tag) authenticeert `prefix` (`salt || ephemeralPub`) via `additionalData`, wordt op een willekeurig geschudde positie geplaatst (Fisher-Yates) en ongebruikte slots blijven cryptografisch willekeurige bytes.

### 4. Kop-loze envelop en anti-downgrade
- De uitvoer is uitsluitend base64url zonder kop, link, prefix of ontvanger-id.
- Ook bij `table`, `tables`, `word` en `public` wordt op bytes `32..64` een echte gecomprimeerde efemere P-256 publieke sleutel geplaatst (`index.html:904`), zodat zelfs een krommevalidatie op bytes `32..64` persoonlijke berichten niet van andere soorten kan onderscheiden.
- `readRecipientMessage` (`index.html:924`) dwingt af dat de gebruikte ontsleutelroute (`person`, `table`, `word`, `public`) overeenkomt met `o.mode` binnen de versleuteling. Een openbaar of woordbericht kan daardoor geen blauw besloten label nabootsen.

### 5. Vaste maten
- `RECIPIENT_SIZES = [4124, 4636, 8220]` bij `RECIPIENT_SLOTS = [1, 6, 24]` (`index.html:887`):
  - 1 ontvanger (persoon, 1 tafel, 1 gekozen tafel, woord, openbaar): 4124 bytes (5499 base64url-tekens), 3971 bytes plaintextruimte.
  - 2–6 tafels: 4636 bytes (6182 tekens), 4183 bytes plaintextruimte.
  - 7–24 tafels: 8220 bytes (10960 tekens), 6687 bytes plaintextruimte.
  - > 24 tafels: geweigerd met `tooManyTables` (`"Te veel tafels"` / `"Too many tables"`).

---

## Aanbevolen verbeteringen (niet-blokkerend, wel sterk aangeraden)

1. **Voorkom overschrijven van andermans ECDH-sleutel via onondertekende bijwerkcode of uitnodiging (`index.html:590`, `807`):**
   - In `processCode` (`index.html:590`) worden alle sleutels uit `g.encKeys` overgenomen, terwijl een uitnodiging volgens ontwerp alleen de sleutel van `p.host.id` draagt. Beperk dit bij uitnodigingen tot `p.host.id`.
   - In `receiveBookQR` (`index.html:807`) overschrijft `encKeys = {...g.encKeys, ...r.encKeys}` ook een eerder via een ECDSA-ondertekende boeking verkregen `encPub` van een ander lid. Gebruik `{...r.encKeys, ...g.encKeys}` in `receiveBookQR` zodat onondertekende bijwerkcodes alleen ontbrekende sleutels aanvullen en bestaande (ondertekende) sleutels niet stilzwijgend kunnen vervangen.
2. **Strengere base64url-validatie voor `r.encPub` en `readEncryptionKeys` (`index.html:695`, `857`):**
   - Controleer op beide plekken expliciet `typeof val === 'string' && /^[A-Za-z0-9_-]{44}$/.test(val)` vóór `importEncryptionPublic`. Nu accepteert `checkBook` bij JSON-invoer eventuele witruimte/`=` via `atob`, terwijl `readEncryptionKeys` bij herladen `length !== 44` weigert.
3. **Controleer `o.count <= slots` in `readRecipientMessage` (`index.html:923`):**
   - `o.count` wordt nu begrensd op `1..24`, maar niet op `slots` van de ontvangen envelopmaat.
4. **Kleine UI-/tekstpunten:**
   - De keuze-knoppen in `#recipientChoices` (`index.html:880`) missen `class="sec"` (geen standaard knopopmaak/volledige breedte).
   - Bij *Meer tafels* met precies 1 aangevinkte tafel verschijnt het meervoud `"1 tafels kunnen dit lezen."` / `"Voor 1 van je tafels, van ..."`.
   - Een gebruiker zonder tafels krijgt bij *Eén persoon* / *Eén tafel* een leeg keuzescherm (Terug werkt wel).
   - *Nuance rond `"Voor {N} van je tafels"`*: `{N}` is het totaal aantal ontvangende tafels dat de afzender koos; een lezer die maar in 1 van die 2 tafels zit ziet toch `"Voor 2 van je tafels, van {Afzender}"`. Dit sluit aan op test 3 in de opdracht (`leden van beide tafels lezen het; label "Voor 2 van je tafels"`).

---

## Controle van overige eisen

- **Alle zes ontvangersoorten:** *Eén persoon*, *Eén tafel*, *Meer tafels*, *Al mijn tafels*, *Met een woord* en *Openbaar* zijn alle zes aanwezig en via UI en API bereikbaar; *Afspraak* is beperkt tot *Eén tafel* en *Code rood* tot besloten ontvangers (zowel in UI als in `makeRecipientMessage` en `readRecipientMessage`).
- **Bevestigingen en labels (NL/EN):** Alle vijf lezerszinnen, de extra bevestiging bij *Openbaar*, de drie-losse-woorden-eis en mondelinge tip bij *Met een woord*, de ontsleutelvolgorde (persoon → tafels → openbaar → woordvraag → `"Dit bericht is niet voor jou."`) en alle vijf gekleurde labels (blauw/oranje) komen woordelijk overeen met `opdrachten/geheim-bericht-voor-wie.md` in zowel NL als EN.
- **Backward compatibility (v35–37):** `envelope`, `readNote` en `messageKey` zijn behouden; berichten uit v35–37 (en v34) openen via `readMessage` en krijgen een passend blauw label met verzendmoment en ouderdomsmelding.
- **Oplevering en git-status:** `VERSION=38` in `index.html:101`, `VERSION = '38'` in `sw.js:2`, `verslagen/geheim-bericht-voor-wie.md` aanwezig, `codex/geheim-bericht-voor-wie` is niet gepusht.

---

## Zelf uitgevoerde verificatie

- `git show --stat 690a820`, `git diff 690a820~1 690a820`, `git diff --check 690a820~1 690a820`: schoon, geen witruimtefouten.
- `git show 690a820~1:index.html` vergeleken voor backward compatibility van v35–37 enveloppen.
- Inline-JS-syntaxcontrole op `index.html` met `vm.Script` en `node --check testen/systemplot-slank.cjs`: geslaagd (`index.html JS OK`).
- Volledige testsuite uitgevoerd over alle 15 `.cjs`-ingangspunten (`testen/systemplot-slank.cjs` + alle 14 overige `testen/*.cjs`):
  - Alle 60 taal-/schermmaatcombinaties (`nl`/`en` × `390×844`/`1280×900`) geslaagd.
  - Alle 5 offlinecontroles (inclusief update `37→38` en offline herladen) geslaagd.
  - Geen consolefouten, geen onverwachte netwerkverzoeken en geen horizontale overflow.
