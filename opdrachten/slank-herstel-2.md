# Opdracht: slank-herstel-2 — twee gerichte fixes

Herstel de twee blokkades uit `verslagen/slank-herstel-review.md` op branch `codex/systemplot-slank`.

## Fix 1: P-256 decompressie voor Safari/WebKit

Safari/WebKit weigert 33-byte gecomprimeerde P-256-sleutels in `crypto.subtle.importKey('raw', ...)`. Oplossing:

1. Behoud het 33-byte gecomprimeerde formaat op de draad (binnen AES-GCM).
2. In `decodeBookQR`: decomprimeer de 33 bytes naar 65 bytes (`0x04 || x || y`) vóór `importKey`.

De decompressie voor P-256:
- Parse prefix byte (`0x02` of `0x03`) en x-coördinaat (32 bytes).
- Bereken `y² = x³ - 3x + b mod p` met P-256 parameters.
- `y = y²^((p+1)/4) mod p` (want `p ≡ 3 mod 4`).
- Kies y met de juiste pariteit (prefix `0x02` = even, `0x03` = oneven).
- Retourneer `0x04 || x || y` (65 bytes).

P-256 parameters:
- p = 0xFFFFFFFF00000001000000000000000000000000FFFFFFFFFFFFFFFFFFFFFFFF
- b = 0x5AC635D8AA3A93E7B3EBBD55769886BC651D06B0CC53B0F63BCE3C3E27D2604B

Gebruik BigInt voor de berekeningen.

## Fix 2: checkOverDeposit bij schuldeiser met borg

Het probleem: bij `verrekend` krijgt de ontvangende schuldeiser een foutieve borgwaarschuwing als hij ook borg heeft en tegoed terugkrijgt.

Oplossing: in `checkOverDeposit`, bereken de werkelijke resulterende schuld vanaf het huidige getekende saldo:

```js
const currentBal = debts[unit]?.[memberId] || 0;
const afterBal = currentBal - newDebt; // negatief = schuld
const afterDebt = Math.max(0, -afterBal);
const deposit = deposits[unit]?.[memberId] || 0;
return deposit < afterDebt ? deposit - afterDebt : 0;
```

Bij `expense`: sla `memberId === payer` over (de betaler bouwt netto tegoed op).

## Tests

1. P-256 decompressie: test dat een 33-byte gecomprimeerde sleutel correct wordt gedecomprimeerd naar 65 bytes en dat `importKey` slaagt.
2. checkOverDeposit: test met zowel schuldenaar als schuldeiser met borg, waar de schuldeiser tegoed terugkrijgt (`confirmationsAsked === 0`).

## Oplevering

1. Wijzigingen in `index.html`
2. Tests bijgewerkt
3. VERSION omhoog (33)
4. Cache-versie in sw.js omhoog
5. Verslag in `verslagen/slank-herstel-2.md`
