# Beoordeling commit `c18b661` (F3-5c: herstel versie 23)

**Oordeel: GOEDGEKEURD**

Beoordelaar: agy  
Branch: `codex/f3-5c-herstel` ten opzichte van `main` (`fd489ac`)  
Beoordeelde commit: `c18b661481492079a39b6a031959b2b3cbe36a1a` (`Herstel joined-scherm en invite-tekst`)  
Opdracht: `opdrachten/f3-5c-herstel.md`  
Bouwverslag: `verslagen/f3-5c-herstel.md`

Alle vier de eisen uit opdracht F3-5c zijn exact en minimaal uitgevoerd, zonder wijzigingen aan opslagsleutels, versleuteling of QR-pakketstructuur. De commit is klaar om samen te voegen naar `main`.

---

## Controle per punt

### 1. Safari-advies op `joined`: juiste tekst zonder beginschermstappen — **In orde**
- In `index.html:98` (`L.nl.installWarning`) staat letterlijk de gevraagde Nederlandse tekst:
  > `"Je groep staat nu in Safari. Open systemplot.com daar minstens elke week, anders kan Safari hem wissen. Op je beginscherm begint de app leeg en moet je opnieuw scannen."`
- In `index.html:157` (`L.en.installWarning`) staat letterlijk de gevraagde Engelse tekst:
  > `"Your group is now in Safari. Open systemplot.com there at least once a week, or Safari may erase it. On your home screen the app starts empty and you need to scan again."`
- In `S.joined` (`index.html:603`) staat:
  ```js
  ${needsInstall()?`<aside><p>${t('installWarning')}</p></aside>`:''}
  ```
- Het blok verschijnt uitsluitend wanneer `needsInstall()` waar is (iPhone Safari, niet in standalone-modus, niet in Chrome/Firefox/Edge/Opera op iOS).
- De beginschermstappen (`installStep1`, `installStep2`, `<ol>`) en de titel (`installTitle`, conform de opdracht optioneel) zijn volledig uit dit adviesblok verwijderd.

### 2. Terug-QR niet vanzelf, alleen via knop met 'Hoeft niet' / 'Optional' — **In orde**
- In `S.joined` (`index.html:603`) staat:
  ```js
  S.joined=()=>`${top('group')}${mascot('cheer')}<h1>${t('joined')}</h1>${button('done','ga','group','pri')}${button('showName','showName')}<small>${t('optional')}</small>${needsInstall()?`<aside><p>${t('installWarning')}</p></aside>`:''}`;
  ```
- `qrMarkup()` wordt niet meer direct op `joined` gerenderd, ongeacht of deelname via een `#i=`-uitnodigingslink of via de in-app scanner verliep.
- De knop `showName` (`"Laat je naam zien"` / `"Show your name"`, `data-a="showName"`) is altijd zichtbaar.
- Direct onder de knop staat `<small>${t('optional')}</small>` met `"Hoeft niet"` (`index.html:98`) en `"Optional"` (`index.html:157`).
- `A.showName` (`index.html:604`) schakelt nog steeds direct naar `st.s = 'return'; draw()` zonder `clearQR()` aan te roepen, waardoor `S.return` (`index.html:606`) de terug-QR en de naam van de uitnodiger (`returnName`) ongewijzigd blijft tonen.

### 3. `inviteWarning` zonder `systemplot.com`-zin — **In orde**
- `L.nl.inviteWarning` (`index.html:98`):
  `"Dit is de sleutel van je groep. Laat hem scannen, stuur hem niet door."`
- `L.en.inviteWarning` (`index.html:157`):
  `"This is the key to your group. Let them scan it, don't send it."`
- De zin over het sturen van `systemplot.com` is in beide talen verwijderd; de rest van de waarschuwing staat exact intact op `S.invite` (`index.html:605`).

### 4. `VERSION` 24 en app `0.1.4` — **In orde**
- `sw.js:2`: `const VERSION = '24';` (verhoogd van `'23'`).
- `index.html:325` (`S.settings`): `<p>${t('version')} 0.1.4</p>` (verhoogd van `0.1.3`).
- Geen achtergebleven verwijzingen naar `0.1.3` of `'23'` in `index.html`, `sw.js` of `manifest.json`.

---

## Randvoorwaarden en oplevering

- **Geen wijzigingen aan opslagsleutels of versleutelingslogica:** bevestigd (`index.html` heeft alleen wijzigingen op regels 98, 157, 325 en 603).
- **Geen wijzigingen aan de QR-pakketstructuur:** bevestigd (`encode`, `decode`, `urlFor`, `processCode`, `A.invite` zijn ongewijzigd).
- **Commitbericht en verslag:** commitbericht is exact `"Herstel joined-scherm en invite-tekst"`; kort bouwverslag aanwezig in `verslagen/f3-5c-herstel.md`.
- **NL/EN-sleutelpariteit:** `L.nl` en `L.en` bevatten exact dezelfde 115 sleutels.

---

## Niet-blokkerende opmerkingen

1. **Ongebruikte tekstsleutels in `L`:** `installTitle`, `installStep1` en `installStep2` staan nog in `L.nl` en `L.en`, hoewel ze nergens meer worden gebruikt. Geen functioneel effect; kan bij een volgende opruimronde weg.
2. **Niet-gelezen vlag `joinedFromInvite`:** `joinedFromInvite` wordt nog gezet en gereset in `clearQR`, `resetAdmission` en `processCode`, maar na het vereenvoudigen van `S.joined` nergens meer gelezen. Het laten staan is hier verstandig omdat `testen/f3-5b-herstel.cjs` er nog expliciet op controleert.
3. **Twee verouderde Puppeteer-tests:** Zoals ook eerlijk gemeld in `verslagen/f3-5c-herstel.md` falen `testen/f3-3-telefoon.cjs` (controleert o.a. nog op historische assets en `tafel-offline-22`) en `testen/f3-6-camera-only.cjs` (vergelijkt CSS met pre-woff2 baseline `1a3af40` en controleert versie `0.1.2`). Beide waren al verouderd op `main` (`fd489ac`) en zijn geen regressie van `c18b661`.

---

## Uitgevoerde verificatie

- `git show --stat c18b661`, `git diff fd489ac..c18b661`, `git diff --check fd489ac..c18b661`: schoon (3 bestanden, 33 toevoegingen, 5 verwijderingen).
- Syntaxiscontrole: `node --check sw.js` en `new Function(...)` op het inline script van `index.html`: **PASS**.
- `node testen/f3-5-qr-compact.cjs`: **PASS**.
- `node testen/f3-5b-herstel.cjs`: **PASS**.
- Dynamische `node:vm`-verificatie op het inline script van `index.html`:
  - `S.joined` in NL en EN, voor zowel `joinedFromInvite = true` als `false`, met iPhone Safari (`needsInstall() === true`) én met standalone/Android/Chrome-iOS/macOS (`needsInstall() === false`): geen `.qr`, altijd knop `showName` gevolgd door `<small>Hoeft niet</small>` / `<small>Optional</small>`, exacte `<aside><p>…</p></aside>` alleen bij `needsInstall()`, geen `<ol>` of installatiestappen;
  - `A.showName()` rendert `S.return` met `.qr` en `returnName`;
  - `S.invite` in NL en EN toont de ingekorte `inviteWarning` zonder `systemplot.com`;
  - `S.settings` in NL en EN toont `Versie 0.1.4` / `Version 0.1.4`.
  Alle assertions: **PASS**.

---

## Eindoordeel

**GOEDGEKEURD** — Commit `c18b661` voldoet volledig aan alle vier de controlepunten van `opdrachten/f3-5c-herstel.md` zonder regressies.
