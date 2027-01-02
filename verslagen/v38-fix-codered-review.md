# Beoordeling: versie 38 — fix code rood lek

Beoordeeld: commit `dc321ef` (`Voeg ontvangerkeuze en persoonlijke berichten toe in versie 38`) op branch `codex/geheim-bericht-voor-wie` tegen `opdrachten/v38-fix-codered.md`.

## Samenvatting per controlepunt

| # | Controlepunt | Status |
|---|---|---|
| 1 | Code rood naar tafels stuurt alleen `'red'`, niet de werkelijke `codeRedText` | Voldaan |
| 2 | Bij openen vult de ontvanger lokaal de `codeRedText` in van de gematchte tafel | Voldaan |
| 3 | Code rood naar één persoon mag wel de `codeRedText` meesturen | Voldaan |
| 4 | Regressietest aanwezig en groen | Voldaan |
| 5 | Randvoorwaarden (`VERSION` 38, bestaande tests groen, niets gepusht) | Voldaan |

## Gedetailleerde bevindingen

### 1. Versturen van Code rood naar tafels (`index.html:900`, `913`, `496`)
- In `makeRecipientMessage` (`index.html:900`) staat:
  ```js
  if(kind==='red')text=mode==='person'?(kringGegevens.get(gids[0]).codeRedText||t('red')):'red';
  ```
- Omdat `kind === 'red'` voor `mode === 'word'` en `mode === 'public'` al op regel 896 wordt geweigerd (en in de UI op regel 347 niet wordt aangeboden), geldt voor zowel `mode === 'table'` als `mode === 'tables'` dat `text` altijd exact de vaste placeholder `'red'` is.
- De `codeRedText` van `gids[0]` (of eventuele eerder in `#messageBox` getypte tekst) wordt nooit in het pakket opgenomen. Bij `mode === 'tables'` blijft bovendien `table: ''` in de versleutelde JSON (`index.html:913`), zodat er geen namen of noodinstructies tussen tafels lekken.
- De helper `makeMessage` (`index.html:496`) gebruikt eveneens `'red'` en delegeert naar `makeRecipientMessage` met `mode: 'table'`.

### 2. Lokaal invullen bij openen (`index.html:924-930`, `488`, `533`)
- In `readRecipientMessage` (`index.html:925`) staat binnen `attempt(wrapper, route, gid)`:
  ```js
  if(route==='table'&&o.kind==='red')o.text=kringGegevens.get(gid).codeRedText||t('red');
  ```
- De tafellus (`index.html:930`) probeert de groepssleutel van elke `gid` in `st.kies` met `route === 'table'`, en regel 924 dwingt af dat `o.mode` dan `'table'` of `'tables'` is. De ontvanger krijgt daardoor altijd de lokale `codeRedText` van de eigen gematchte tafel te zien, of bij een lege instelling `t('red')` in de eigen taal (`Code rood` / `Code red`).
- Oude v35–v37-berichten via `readNote` (`index.html:488`) voerden deze lokale opzoeking al uit, en de 24-uurs ouderdomsbeveiliging in `A.readNote` (`index.html:533`) blijft intact.
- *Niet-blokkerende opmerking:* wanneer één gebruiker zelf lid is van meerdere doel-tafels in hetzelfde `tables`-bericht, stopt de lus op regel 930 bij de eerste matchende `gid` in `st.kies` en toont de eigen lokale betekenis van die tafel. Dit volgt exact de voorgeschreven oplossing in `opdrachten/v38-fix-codered.md` en lekt niets van tafels waar de lezer niet in zit.

### 3. Code rood naar één persoon (`index.html:898`, `900`, `925`, `929`)
- Voor `mode === 'person'` dwingt regel 898 af dat `gids.length === 1` (de gedeelde tafel van afzender en ontvanger) en stuurt regel 900 `kringGegevens.get(gids[0]).codeRedText || t('red')` mee.
- Bij het openen ontsleutelt de ontvanger via de ECDH-route (`route === 'person'`, `index.html:929`). Regel 925 (`route === 'table'`) wordt overgeslagen, zodat de ontvanger de meegestuurde betekenis van de gedeelde tafel te zien krijgt.

### 4. Regressietest (`testen/systemplot-slank.cjs:196-210`)
- De test richt twee tafels in met verschillende noodinstructies (`Proef noodinstructie tafel 1` en `Proef noodinstructie tafel 2`), waarbij lezer `b` alleen in tafel 1 zit en `c`/`d` alleen in tafel 2.
- Voor zowel `mode: 'table'` als `mode: 'tables'` opent de test het pakket via de volledige UI-route (`paste` → `A.readNote()`) en verifieert dat `#messageBody` bij `b` exact de betekenis van tafel 1 toont en bij `c` en `d` exact de betekenis van tafel 2.
- Daarnaast verifieert de test dat een ontbrekende lokale `codeRedText` terugvalt op de taal van de lezer (`Code rood` in NL, `Code red` in EN), en dat persoonlijke Code rood (`mode: 'person'`) de gedeelde tafelbetekenis behoudt.
- *Niet-blokkerende opmerking:* de test inspecteert de rauwe ontsleutelde JSON-payload (`o.text === 'red'`) niet rechtstreeks, maar bewijst het ontbreken van lekkage functioneel via verschillende tafelbetekenissen en lege lokale tekst; statische inspectie van `index.html:900` en `913` bevestigt dat alleen `'red'` op de draad staat.

### 5. Randvoorwaarden en oplevering
- `index.html:101`: `const VERSION=38;`.
- `sw.js:2`: `const VERSION = '38';`.
- `verslagen/v38-fix-codered.md` en `HANDOFF.md` zijn aanwezig en kloppend bijgewerkt.
- `git ls-remote --heads origin`: `codex/geheim-bericht-voor-wie` is niet gepusht.

## Zelf uitgevoerde verificatie

- `git diff --check dc321ef~1..dc321ef`: schoon, geen witruimtefouten.
- `node --check testen/systemplot-slank.cjs` en inline-JS-syntaxcontrole van `index.html` via `vm.Script`: geslaagd (`index.html JS OK`).
- Gerichte berichttest uitgevoerd:
  `SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer node testen/systemplot-slank.cjs messages`
  - `PASS messages: nl 390×844`
  - `PASS messages: nl 1280×900`
  - `PASS messages: en 390×844`
  - `PASS messages: en 1280×900`
- Volledige testsuite uitgevoerd:
  `SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer node testen/systemplot-slank.cjs`
  - `PASS all: nl 390×844`
  - `PASS all: nl 1280×900`
  - `PASS all: en 390×844`
  - `PASS all: en 1280×900`
  - `PASS offline installation, explicit update and offline reload`

AKKOORD
