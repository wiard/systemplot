# Taak F3-7B: Geheim briefje

## Doel

Een lid kan een versleuteld briefje maken met alleen de afspraak. Dit briefje kan via een andere app verstuurd worden. Alleen groepsleden kunnen het lezen. Een briefje geeft nooit groepstoegang.

## Wijzigingen

### 1. Sleutel voor briefjes (HKDF)

Voeg een functie `noteKey(sleutel)` toe die via HKDF een aparte sleutel afleidt uit de kringsleutel:
- Algoritme: HKDF met SHA-256
- Salt: lege 32 bytes
- Info: `"systemplot-note-v1"` (UTF-8)
- Uitvoer: AES-256-GCM sleutel

Gebruik dezelfde HKDF-fallback als `returnKey` voor browsers zonder HKDF.

### 2. Briefje maken

**Nieuwe functie `makeNote(gid)`:**

1. Lees de afspraak uit `kringGegevens.get(gid)`.
2. Maak een object met alleen: `{ v: afspraak.versie, p: afspraak.plek, d: afspraak.datum, t: afspraak.tijd, f: afspraak.terugval }`. Geen groepsnaam, codenaam, kenmerk, link of herkenbaar voorvoegsel.
3. Serialiseer naar JSON.
4. Voeg een lengteprefix toe (2 bytes, big-endian) met de lengte van de JSON.
5. Vul aan met willekeurige bytes tot een veelvoud van 256 bytes.
6. Versleutel met AES-256-GCM, nieuwe IV (12 bytes), met de `noteKey`-afgeleide sleutel.
7. Uitvoer: `bytes64(iv + ciphertext)` als base64url (geen `+`, `/` of `=`), één regel.

**In `S.group`:** voeg een knop toe bij de afspraak:
- NL: `"Maak geheim briefje"`
- EN: `"Make a secret note"`
- Actie: `makeNote`

**Nieuw scherm `S.note`:**
- Toon de tekst van het briefje in een `<textarea readonly>` (geselecteerd bij focus).
- Knop `"Kopieer"` / `"Copy"` die de tekst naar het klembord kopieert en een toast toont.
- Uitleg eronder:
  - NL: `"Alleen je groep kan dit lezen. De app waarmee je het stuurt, ziet wel naar wie."`
  - EN: `"Only your group can read this. The app you send it with still sees who gets it."`
- Terug naar groep.

Voeg `makeNote`, `copyNote`, `noteExplain`, `copied` toe aan `L`.

### 3. Briefje plakken

**Nieuwe functie `readNote(text)`:**

1. Valideer dat `text` base64url is (alleen `A-Za-z0-9_-`).
2. Decodeer naar bytes.
3. Neem de eerste 12 bytes als IV, de rest als ciphertext.
4. Probeer voor elke groep in `st.kies`:
   - Leid `noteKey` af uit de kringsleutel.
   - Probeer te ontsleutelen met AES-256-GCM.
   - Bij succes: lees de eerste 2 bytes als lengte, neem die bytes als JSON, negeer de rest (padding).
   - Valideer het object: `v` is een niet-negatief geheel getal, `p` is een string ≤200, `d` matcht `/^(|\d{4}-\d{2}-\d{2})$/`, `t` matcht `/^(|([01]\d|2[0-3]):[0-5]\d)$/`, `f` is een boolean.
   - Retourneer `{ gid, afspraak: { versie: v, plek: p, datum: d, tijd: t, terugval: f } }`.
5. Als geen enkele groep past: gooi `Error('noteWrong')`.

**In `S.home`:** voeg een knop toe:
- NL: `"Plak geheim briefje"`
- EN: `"Paste a secret note"`
- Actie: `pasteNote`

**Nieuwe actie `A.pasteNote()`:**

1. Lees tekst van het klembord via `navigator.clipboard.readText()`.
2. Roep `readNote(text.trim())` aan.
3. Bij `noteWrong`: toon toast:
   - NL: `"Dit briefje is niet voor jouw groepen."`
   - EN: `"This note is not for your groups."`
4. Bij succes: vergelijk versies met bestaande regels:
   - Als de lokale versie hoger is: toon toast:
     - NL: `"Je hebt al een nieuwere afspraak."`
     - EN: `"You already have a newer plan."`
   - Als de versies gelijk zijn en de inhoud verschilt: vraag met `confirm()` welke te kiezen (zoals bij QR-conflicten).
   - Als de binnenkomende versie hoger is of de gebruiker kiest voor overname: werk de afspraak bij en sla op.
5. Na succesvolle overname: navigeer naar de groep en toon toast met de groepsnaam.

Voeg `pasteNote`, `noteWrong`, `noteOlder` toe aan `L`.

### 4. Geen groepstoegang

Een briefje bevat geen kringsleutel, groepskenmerk of lidgegevens. Het kan alleen door iemand die al lid is worden gelezen. Iemand zonder de kringsleutel kan het briefje niet ontsleutelen.

### 5. Geen eigen cryptografie

Gebruik alleen Web Crypto API (AES-256-GCM, HKDF). Geen handtekening.

## Tests

Breid `testen/f3-7a-verwijderen.cjs` uit of maak `testen/f3-7b-briefje.cjs` met drie profielen (A, B, C):

| Test | Verwacht |
|------|----------|
| A verwijdert C, B neemt nieuwe sleutel over | Reeds getest in F3-7A |
| A maakt briefje, B plakt het | B's afspraak wordt bijgewerkt |
| A maakt briefje, C (met oude sleutel) plakt het | C krijgt "niet voor jouw groepen" |
| Beschadigd briefje | "niet voor jouw groepen" |
| Briefje met oudere versie | "al een nieuwere afspraak" |
| Briefje van een andere groep (B heeft twee groepen) | Past alleen bij de juiste groep |
| XSS in pleknaam (bijv. `<img src=x onerror=alert(1)>`) | Veilig ge-escaped in weergave |
| Briefje heen en terug (A→B, B→A) | Beide afspraken gesynchroniseerd |
| Geen netwerkverzoeken | DevTools network tab leeg |
| Groep uit versie 13 blijft bestaan | Werkt |
| Alle bestaande tests | Slagen |

Verhoog VERSION in sw.js naar 15. Werk testen/TWEE-TELEFOONS.md bij met een stap voor briefjes.

## Klaar als

1. Knop "Maak geheim briefje" bij de afspraak
2. Briefje is één regel base64url, bevat alleen de afspraak
3. Lengte is een veelvoud van 256 bytes na versleuteling
4. Knop "Plak geheim briefje" op Thuis
5. Plakken probeert alle groepssleutels en toont de juiste groep
6. Foutmeldingen bij verkeerd briefje en oudere versie
7. Uitleg over metadata zichtbaar op note-scherm
8. Geen groepstoegang via briefje
9. Alle tests slagen
10. Geen consolefouten op 390×844 en 1280×900

## Wat niet mag

- Groepsnaam, codenaam, kenmerk of link in het briefje
- Handtekening of eigen cryptografie
- Groepstoegang via briefje
- Netwerkverzoeken
- Nieuwe externe afhankelijkheden

## Oplevering

Commit op de branch `codex/f3-verwijderen` (dezelfde branch als F3-7A). Schrijf `verslagen/f3-7b-briefje.md` met per wijziging wat je deed en hoe je het testte.
