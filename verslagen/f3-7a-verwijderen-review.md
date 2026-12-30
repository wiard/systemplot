# Review taak F3-7A: Iemand uit de groep

Beoordelaar: agy
Branch: `codex/f3-verwijderen`
Commit: `a43770d` (ten opzichte van `main` / `fa90a6c`)

## Oordeel

**GOEDGEKEURD**

De diff voldoet volledig aan `opdrachten/f3-7a-verwijderen.md`. Alle zeven testscripts in `testen/*.cjs` zijn onafhankelijk uitgevoerd en geslaagd, zonder consolefouten op 390×844 en 1280×900. Opslagnaam en -formaat zijn ongewijzigd gebleven (op `seq` binnen de versleutelde kringpayload na), compatibiliteit met versie-13-opslag is aangetoond en er wordt nergens vastgelegd wie is verwijderd.

## Beoordeling per onderdeel

### 1. Sleutelvolgnummer (`seq`) en migratie

**Voldoet.**

- `readSeq(g)` in `index.html` behandelt `g.seq === undefined` als `0` en valideert strikt met `Number.isSafeInteger(seq) && seq >= 0`; ongeldige waarden (`-1`, `1.5`, `null`, `'1'`) gooien `Error('kring')`.
- `kringPak` schrijft `seq: readSeq(g)` mee in de versleutelde payload naast `naam`, `sym` en `afspraak`. `kringLees` leest en valideert `seq` terug.
- Nieuwe groepen starten in `id==='make'` expliciet met `seq: 0`. Bij het opslaan van een afspraak blijft `seq` behouden via `{...g, afspraak}`.
- Bestaande groepen uit versie 13 zonder `seq` worden in `leesToestand` (via `kringLees`) probleemloos gelezen als `seq: 0`. Dit is zowel via code-inspectie als met een daadwerkelijk AES-GCM-versleutelde payload zonder `seq` geverifieerd.

### 2. Lid verwijderen (`S.group`, `A.removeMember`, `showRescan`)

**Voldoet.**

- In `S.group` blijft het eigen lidkaartje (`m.id === st.memberId`) een niet-klikbare `<div class="card sticker">`; kaartjes van andere leden worden klikbare `<button class="card sticker" data-a="removeMember" data-v="${esc(m.id)}">`.
- `A.removeMember(lidId)` controleert dat het lid bestaat en niet de eigen identiteit is, toont de exacte NL/EN-bevestigingsvraag via `confirm()` (met `.replaceAll('{naam}', () => lid.alias)`, veilig tegen `$`-substitutiepatronen en als platte tekst veilig tegen XSS), en stopt bij annuleren.
- Bij bevestigen wordt `seq` met 1 verhoogd, via `kringPak(updated)` een nieuwe willekeurige 32-byte sleutel gegenereerd, het lid uit `leden` verwijderd en eerst opgeslagen met `await store.set(next)` zonder `st` of `kringGegevens` vooraf te muteren.
- Bij een mislukte `store.set()` blijven zowel `localStorage` als geheugen (`st`, `kringGegevens`, `showRescan`) volledig ongewijzigd; `busy` wordt in `finally` altijd teruggezet.
- Bij succes worden `st` en `kringGegevens` bijgewerkt, tijdelijke referenties gewist (`moment = null; clearQR()`), `showRescan = true` gezet en `A.invite()` geopend.
- `S.invite` toont bovenaan `<p role="status">${t('rescanNotice')}</p>` met de exacte NL/EN-teksten wanneer `showRescan` waar is; `clearQR()` zet `showRescan = false`.

### 3. Scannen met andere sleutel (`processCode` en `chooseMembers`)

**Voldoet.**

- In `processCode` (`match[1] === 'i'`) wordt bij een bestaande groep (`st.k[p.gid]`) met afwijkende sleutel (`st.k[p.gid].kring.sleutel !== p.kring.sleutel`) de binnenkomende payload ontsleuteld met `kringLees(p.kring)` en `g.seq` vergeleken met `local.seq`:
  - **`g.seq < local.seq`:** geweigerd met exacte `oldKey`-melding (in `#scan-status` of toast), zonder opslagwijziging.
  - **`g.seq > local.seq`:** bevestigingsvraag met exacte `renewKey`-tekst (`{naam}` en `{groep}`); bij annuleren stopt de flow zonder foutmelding en zonder opslagwijziging.
  - **`g.seq === local.seq`:** bevestigingsvraag met exacte `twoKeys`-tekst; bij annuleren stopt de flow zonder foutmelding en zonder opslagwijziging.
- Bij acceptatie van een hogere of gelijke `seq` toont `chooseMembers(selected, p.host)` een eenmalige modale `<dialog>` met `"Wie hoort er nog bij?"` / `"Who is still in?"`, alle huidige leden (plus `p.host` indien niet aanwezig) standaard aangevinkt, en zowel afzender (`p.host`) als eigen identiteit (`st.memberId`) aangevinkt en uitgeschakeld (`disabled`). Namen en emoji's worden ge-escaped via `esc()`.
- Bij achtergrond/vergrendeling sluit `hideSensitive()` de open dialoog (`memberDialog?.close()`) en verhoogt `stopCamera()` de `scanEpoch`, waardoor `processCode` direct na `await chooseMembers(...)` veilig afbreekt zonder op te slaan.
- Uitvinken past uitsluitend de eigen lokale `leden`-lijst aan; daarna wordt de kring vervangen door de nieuwe sleutel en gegevens, opgeslagen en vervolgd met de normale terugcodeflow (`S.return`).

### 4. Waarschuwing bij restore

**Voldoet.**

- `restoreWarning` is met exacte NL/EN-teksten toegevoegd aan `L`.
- In `S.restore` staat `<small>${t('restoreWarning')}</small>` direct onder `</form>`. Visueel geverifieerd op 390×844.

### 5. Geen logging en controle op "Wat niet mag"

**Voldoet.**

- Nergens in opslag, geheugen of payload wordt vastgelegd wie is verwijderd, door wie of wanneer; `st.k[gid]` bevat uitsluitend `kring` en `leden`. `memberDialog` bestaat alleen tijdens de scan.
- Opslagnaam (`tafel-opslag-2`) en opslagformaat (`versie: 5`, `store`, `leesToestand`) zijn ongewijzigd, behalve `seq` binnen de versleutelde kringpayload.
- Het groepskenmerk (`gid`) blijft ongewijzigd bij verwijderen.
- Geen nieuwe externe afhankelijkheden en geen netwerkverzoeken toegevoegd.

### 6. Versie, tests en documentatie

**Voldoet.**

- `VERSION` in `sw.js` is verhoogd naar `'14'`; `testen/f3-3-telefoon.cjs` controleert de update-overgang van `13` naar `14`.
- `testen/f3-6-camera-only.cjs` zondert de expliciet gewijzigde `restore`-template uit van de v12-vergelijking en controleert de aanwezigheid van `restoreWarning`, terwijl CSS en overige schermtemplates streng gelijk blijven.
- `testen/f3-7a-verwijderen.cjs` dekt alle gevraagde scenario's uit de opdrachttabel met drie geïsoleerde browsercontexten (A, B, C), echte SVG-QR-decodering met `jsQR`, annuleren, opslagfout, versie-13-migratie, XSS, restore, netwerk- en consolecontrole in NL en EN op 390×844 en 1280×900.
- `testen/TWEE-TELEFOONS.md` bevat stap 9 voor verwijderen, afwijzen van een oude sleutel en opnieuw toelaten.
- `verslagen/f3-7a-verwijderen.md` beschrijft helder per wijziging wat is gedaan en hoe is getest, inclusief eerlijke nuancering over immutable JS-strings en fysieke telefoons.

## Kleine opmerkingen (geen blokkade)

1. **Herhaalde `confirm()` bij weigeren tijdens live camerascan:** Wanneer een gebruiker op het scherm `S.scan` met een actieve camerastream een QR-code met nieuwe/andere sleutel scant en in `confirm()` op Annuleren drukt, blijft `st.s === 'scan'` actief en roept de `requestAnimationFrame`-lus op het volgende frame direct opnieuw `processCode()` aan zolang de camera op de QR-code gericht blijft. Omdat de opdracht expliciet *"Bij nee: stop, geen foutmelding"* voorschrijft, is dit conform specificatie, maar voor gebruik op een fysieke telefoon is een korte negeerperiode voor dezelfde QR-waarde of terugkeren naar de groep bij annuleren het overwegen waard.
2. **Foutmelding bij opslagfout in `A.removeMember`:** Wanneer `store.set(next)` faalt, vangt de algemene klikhandler de fout op en toont `t('error')` (*"Dit is niet gelukt. Controleer je code en probeer opnieuw."*). Het al aanwezige `t('storageError')` (*"Opslaan is niet gelukt. Probeer opnieuw."*) zou hier duidelijker zijn.
3. **Zeer lange codenamen zonder spaties in `<dialog>`:** De pagina blijft zonder horizontale overflow (`scrollWidth <= innerWidth`), maar binnen de `<dialog>` zelf kan een zeer lange codenaam zonder spaties horizontaal afgesneden worden doordat `label` geen `overflow-wrap: anywhere` heeft.
4. **Kleine details:** De verwijderknoppen in `S.group` missen `type="button"` (onschadelijk omdat ze buiten `<form>` staan, gelijk aan `S.home`). In `processCode` vervangt `.replaceAll('{naam}', ...).replaceAll('{groep}', ...)` na elkaar; een codenaam die letterlijk `{groep}` bevat wordt daardoor in de bevestigingsprompt gesubstitueerd (alleen platte tekst in `confirm()`, geen veiligheidsrisico).

## Onafhankelijk uitgevoerde verificatie

- `git diff --check main...HEAD` — geen witruimtefouten.
- Volledige code-inspectie van de diff tussen `main` (`fa90a6c`) en `codex/f3-verwijderen` (`a43770d`).
- Visuele inspectie van de gegenereerde dialoog-screenshots (`/tmp/f37-nl-390-members.png`, `/tmp/f37-en-1280-members.png`) en aanvullende controle van `<dialog>` op `body[data-screen=scan]` (blauw scherm met goed zwart-op-wit contrast in de dialoog), `S.group` (klikbare lidkaartjes), `S.invite` met `rescanNotice` en `S.restore` met `restoreWarning` op 390×844.
- Alle zeven testscripts onafhankelijk uitgevoerd tegen een lokale server (`http://localhost:8147`):
  - `node testen/f3-1-eenvoud.cjs` — PASS (NL/EN, 390 & 1280)
  - `node testen/f3-3-telefoon.cjs` — PASS (20 combinaties + SW-update 13 → 14 + offline)
  - `node testen/f3-3b-afspraak.cjs` — PASS (NL/EN, 390 & 1280; QR-lengte 370, camerastream, verversing, offline)
  - `node testen/f3-4-feest.cjs` — PASS (NL/EN, 390 & 360)
  - `node testen/f3-5-qr-compact.cjs` — PASS (`i`: 301 tekens, `r`: 170 tekens)
  - `node testen/f3-6-camera-only.cjs` — PASS (CSS/templates, v12-opslag, restoreWarning, intervalbeheer, PNG-afmetingen)
  - `node testen/f3-7a-verwijderen.cjs` — PASS (NL/EN, 390 & 1280; 3 profielen, QR, verwijderen, overname, weigeren, oude/twee sleutels, opslagfout, v13-migratie, XSS, restore, 0 verzoeken, 0 consolefouten)

GOEDGEKEURD
