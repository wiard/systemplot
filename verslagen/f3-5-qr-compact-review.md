# Review taak F3-5: Compacte QR

Beoordelaar: agy
Branch: `codex/f3-qr`
Commit: `885ac0e`

## Oordeel

**Goedgekeurd.**

De binaire QR-codec is compact, correct en veilig geïmplementeerd zonder nieuwe cryptografie of kwetsbaarheden. Cameravoorkeur, tweetalige scantip en service worker-versieverhoging (`11` → `12`) zijn in orde.

## Beoordeling per punt

### 1. Binaire QR-structuur (`encode`/`decode`)

**Voldoet.**

- De buitenste laag bevat geen JSON meer in base64url, maar een vaste binaire veldvolgorde met korte veldnamen (`g`, `e`, `n`, `h: {i, a, s}`, `k: {s, i, d}` voor `#i=`; `g`, `i`, `d` voor `#r=`) en zonder `v:1`:
  - `#i=`: `g` (16B) + `e` (6B) + `n` (16B) + `h.i` (8B) + 2B-lengte + UTF-8 `h.a` + 2B-lengte + UTF-8 `h.s` + `k.s` (32B) + `k.i` (12B) + `k.d` (rest).
  - `#r=`: `g` (16B) + `i` (12B) + `d` (rest).
- Sleutels, nonce, IV en ciphertext gaan als ruwe bytes mee; alleen de volledige bytebuffer wordt één keer base64url-gecodeerd.
- `decode` wijst niet-base64url-tekens, onmogelijke lengte (`s.length % 4 === 1`), ongeldige `kind`, ongeldige UTF-8 (`fatal: true`) en afgekorte buffers af met `qrInvalid`. Oude JSON-QR’s worden veilig afgewezen.
- In `testen/f3-5-qr-compact.cjs` en aanvullende randwaardetests (inclusief echte `atob`/`btoa` over alle mod-4-lengtes) slagen roundtrip, Unicode/emoji en foutafhandeling. De uitnodigings-URL krimpt naar 301 tekens (voorbeeld) / 360 tekens (met ingevulde afspraak in `f3-3b-afspraak.cjs`); terugcode is 170 tekens.

### 2. Camera voorkeur 1280×720

**Voldoet.**

- `startCamera` (`index.html`) gebruikt `{video:{facingMode:'environment',width:{ideal:1280},height:{ideal:720}},audio:false}`.
- Door `{ideal: ...}` in plaats van `exact` valt de browser netjes terug op een beschikbare resolutie als een camera geen 1280×720 ondersteunt (geen `OverconstrainedError`).
- Geverifieerd via gemockte `navigator.mediaDevices.getUserMedia` in Chromium.

### 3. Scantip in NL en EN

**Voldoet.**

- NL: `"Houd wat afstand en zorg dat de hele code scherp in beeld is."`
- EN: `"Keep some distance and make sure the whole code is in focus."`
- Beide teksten zijn natuurlijk en correct vertaald en worden in `S.scan` direct onder `<video id="camera">` getoond als `<p>${t('scanTip')}</p>`.
- Zichtbaar geverifieerd op 390×844 in NL en EN (`rgb(255, 251, 242)` op `#3B4DFF`, voldoende contrast, geen horizontale overflow).

### 4. Beveiliging gelijk (nonce, verlooptijd, cryptografie)

**Voldoet.**

- **Nonce (`n`):** blijft 16 random bytes (128 bit), eenmalig opgeslagen in `pending`, versleuteld meegestuurd in de terugcode, strikt vergeleken met `pending.n` en gewist na terugscan of achtergrondwissel.
- **Verlooptijd (`e`/`exp`):** blijft `QR_TTL = 120000` ms, zonder precisieverlies gecodeerd als 6-byte unsigned integer (geldig tot jaar 10889). Zowel de ontvangerscontrole (`<= Date.now()` en `> Date.now() + QR_TTL + 5000`) als de strikte uitnodigerscontrole (`Date.now() >= pending.exp`) zijn ongewijzigd.
- **Cryptografie:** AES-256-GCM voor `kringPak`/`kringLees` en de terugcode, HKDF-SHA-256 (met PBKDF2-fallback) voor `returnKey`, en PBKDF2-SHA-256 (600.000 iteraties) voor lokale opslag en reservekopie blijven onveranderd.

### 5. Nieuwe kwetsbaarheden (buffer overflows, integer issues)

**Geen blokkerende kwetsbaarheden gevonden.**

- **Grenscontroles:** `take(n)` controleert `n < 0 || offset + n > bytes.length` vóór elke `bytes.slice(...)`; geen out-of-bounds reads of stille truncatie. `processCode` begrenst de invoer vooraf op maximaal 16.000 tekens.
- **UTF-8-lengte:** 16-bit unsigned big-endian (`0..65535`); `encode` weigert `b.length > 65535` (geen stille truncatie), `decode` berekent `n[0]*256 + n[1]` en gebruikt `TextDecoder('utf-8', {fatal: true})`.
- **48-bit tijdstempel (`e`):** `encode` eist `Number.isSafeInteger(p.e) && p.e >= 0 && p.e < 2**48` en splitst exact per byte (`Math.floor(p.e / 2**(8*(5-i))) & 255`); `decode` gebruikt `reduce((n,b)=>n*256+b,0)` zonder 32-bit bitshifts (dus geen signed 32-bit overflow). Randwaarden (`0`, `2**31`, `2**32`, `2**47`, `2**48 - 1`) zijn geverifieerd.
- **Geen stack overflow:** `bytes64` itereert per byte met `forEach` in plaats van spread-argumenten.

## Kleine opmerkingen (geen blokkade)

1. `encode()` controleert de vaste bytelengtes van `p.n` (16), `p.h.i` (8), `p.k.s` (32) en `p.k.i`/`p.i` (12) niet expliciet. Alle huidige aanroepers in `index.html` garanderen deze lengtes al, dus dit is niet uitbuitbaar, maar lengtechecks in `encode()` zouden extra verharding bieden tegen toekomstige programmeerfouten.
2. `decode()` staat een lege `d`-rest (0 bytes) toe; in de app wordt dit direct daarna veilig geweigerd door AES-GCM-decryptie (`qrInvalid`).
3. `sw.js` is correct verhoogd naar versie `12` en `testen/f3-3-telefoon.cjs` is daarop bijgewerkt. Het verouderde `testen/f3-2-scan.cjs` is verwijderd omdat `testen/f3-3b-afspraak.cjs` het al verving.

## Uitgevoerde verificatie

- `node testen/f3-5-qr-compact.cjs` — geslaagd (`i`: 301 tekens, `r`: 170 tekens).
- Aanvullende Node-randwaardetests op `encode`/`decode` (48-bit grenzen, 65535/65536 UTF-8-bytes, ongeldige UTF-8, lengte-overflow in header, volledige truncatiereeks `0..93` voor `i` en `0..27` voor `r`, oude JSON-QR, echte `atob`/`btoa` mod-4-cases) — allemaal geslaagd.
- `SYSTEMPLOT_WIDTHS=390 node testen/f3-3b-afspraak.cjs` — geslaagd in NL en EN (`QR lengte: 360`).
- Browsercontrole in Chromium op 390×844 (NL en EN) voor zichtbaarheid van `scanTip` en exacte `getUserMedia`-constraints — geslaagd.
