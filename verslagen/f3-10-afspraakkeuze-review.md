# Beoordeling commit `17d0ba3` (F3-10: Afspraakkeuze bij conflict)

**Oordeel: GOEDGEKEURD**

Beoordeelde commits op `codex/f3-afspraakkeuze` tegen `opdrachten/f3-10-afspraakkeuze.md`:
- basisimplementatie: `068469b9a4064df6ad2e901480598fd6a0a554bc`
- herstelcommit na eerdere afkeuring: `17d0ba3f9e6b6c7ccc3d72984955793ad62fc66a`

Beide blokkerende punten uit de eerdere afkeuring zijn schoon opgelost. De herstelcommit raakt alleen `index.html` en `testen/f3-7b-briefje.cjs` en `testen/f3-7b-briefje.cjs` slaagt opnieuw volledig op NL en EN in 390×844 en 1280×900 zonder fouten.

---

## Controle herstelpunten (`17d0ba3`)

### 1. `toast(t('alreadyHave'))` na `celebrate('joined')` — Voldoet
- In `processCode` (`index.html:542`, `552`, `566`) wordt bij gelijke inhoud eerst alleen `same = true` gezet (`if(sameAppointment(a,b)){g.afspraak=a;same=true}`).
- Pas na `await store.set(next)`, de geldigheidscontrole, `draw()` en `celebrate('joined')` volgt op regel 566 `if(same)toast(t('alreadyHave'));`.
- Doordat `celebrate('joined')` eerst de oude toast sluit en `toast(t('alreadyHave'))` pas daarna draait, krijgt `#toast` de klasse `on` en blijft de melding zichtbaar voor de gebruiker. De melding vuurt bovendien niet meer als de scan tussentijds afbreekt.

### 2. Zichtbaarheidscontrole `#toast` in de test — Voldoet
- In `testen/f3-7b-briefje.cjs:93` (identieke briefjes voor versies 1, 7 en 20) en `testen/f3-7b-briefje.cjs:99` (identieke scans voor versies 1, 7 en 20) wordt naast `#toast.textContent` nu expliciet gecontroleerd dat `#toast` de klasse `on` heeft:
  `assert(await b.$eval('#toast',e=>e.classList.contains('on')));`

---

## Samenvatting alle criteria uit `opdrachten/f3-10-afspraakkeuze.md`

1. **Keuzescherm bij lager, gelijk en hoger volgnummer met andere inhoud:** voldoet (`A.readNote` op `index.html:502-506` en `chooseAppointment` op `index.html:518-525`, met veilige `esc()`-weergave).
2. **Gelijke inhoud toont alleen de melding zonder keuzescherm:** voldoet voor zowel briefjes (`index.html:503`) als scans (`index.html:552`, `566`).
3. **Nieuw volgnummer bij overnemen is `max(beide) + 1`:** voldoet voor briefjes (`index.html:506`) en scans (`index.html:556`).
4. **Bewaar afspraak verhoogt alleen bij echte wijziging:** voldoet (`index.html:351-355`).
5. **Scenario B 5×, A 1× werkt correct:** voldoet (`testen/f3-7b-briefje.cjs:77-88`: B wordt 6 na A versie 1 en 7 na A versie 2).
6. **Scannen van een bestaande groep gebruikt hetzelfde keuzescherm:** voldoet (`index.html:550-558`, met label `Deze scan:` / `This scan:`).
7. **Teksten, cacheversie en randvoorwaarden:** alle zes tekstsleutels komen overeen met de opdracht, `alreadyNewer` is verwijderd, `sw.js` staat op versie `20`, geen automatische weigering van lagere afspraaknummers en geen netwerkverzoeken.

---

## Verificatie op `17d0ba3`

- `git diff --check 17d0ba3~1 17d0ba3`: schoon (exitcode 0).
- `node testen/f3-7b-briefje.cjs` tegen `17d0ba3`: geslaagd voor `nl` 390×844, `nl` 1280×900, `en` 390×844 en `en` 1280×900 (exitcode 0).

---

## Eindoordeel

**GOEDGEKEURD** — Commit `17d0ba3` lost de eerder afgekeurde punten volledig op en voldoet aan alle vereisten van `opdrachten/f3-10-afspraakkeuze.md`.
