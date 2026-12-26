# Review opdracht 3: Kleine gebreken 4 en 6

Beoordeeld: branch `codex/kleine-gebreken`, commit `403ffeb` ten opzichte van `main` (`d7b316d`), getoetst aan `opdrachten/3-kleine-gebreken.md`.

## Eindoordeel

Goedgekeurd. Beide gebreken zijn gericht opgelost en er zijn geen andere codewijzigingen gedaan.

## Controle per punt

### 1. `slots()` sorteert momenten op datum (gebrek 4)

- **Voldoet.** Op regel 65 van `index.html` berekent `slots()` voor donderdag (4), zaterdag (6) en zondag (0) het aantal dagen tot de eerstvolgende dag met `(d - vandaag + 7) % 7 || 7` (bereik 1 tot en met 7), sorteert oplopend op dat aantal dagen en geeft `[dag(d), tijd]` terug.
- Die verschuiving is gelijk aan de berekening in `dag(d)`. Gecontroleerd voor alle zeven dagen van de week (inclusief een maand- en jaarwisseling): de drie momenten staan altijd op oplopende datumvolgorde.
- De teruggegeven structuur blijft identiek aan voorheen, waardoor `k.slot`, het selecteren van een moment in `afspraak` en het vastleggen in `bevestig` blijven kloppen. `dag()` zelf is niet gewijzigd, dus `tafel()` blijft onaangetast.
- **Kleine kanttekening (geen blokkade):** `slots()` maakt een keer `new Date()` aan voor `vandaag` en `dag(d)` roept drie keer opnieuw `new Date()` aan. Alleen precies op de millisecondengrens van middernacht kunnen die theoretisch één dag uiteenlopen.

### 2. `eerste()` geeft uitnodiging voorrang op eigen groep (gebrek 6)

- **Voldoet.** Op regel 109 van `index.html` zoekt `eerste()` eerst via `st.kies.find(id => id !== 'own' && st.k[id]?.status !== 'lid')` en valt pas daarna terug op `(st.eigen && st.kies.includes('own') ? 'own' : st.kies[0])`.
- Wie met een uitnodiging binnenkomt (`metcode` zet `'a'` vooraan in `st.kies`) en daarna een eigen groep aanmaakt (`'own'`), krijgt na "Ik heb hem bewaard" kring `'a'` (scherm `afspraak`) in plaats van de eigen groep.
- Wie zonder uitnodiging alleen een eigen groep aanmaakt (`st.kies = ['own']`), krijgt geen treffer in `find()` en valt terug op `'own'`, zodat de eigen groep direct op `home` opent.
- De overige aanroepplekken (`naarnaam` bij een bestaande sleutel, `bewaard` en `herstel`) en de routes voor afwijzing, verlaten, wissen en terugzetten blijven intact.
- **Kleine kanttekening (geen blokkade):** deze oplossing volgt de tweede variant uit de opdracht ("de eerste kring met status die een afspraak nodig heeft") en kijkt niet apart naar `st.code`. Wie zonder uitnodiging zowel een gewone groep als een eigen groep kiest, komt daardoor ook eerst bij de gewone groep terecht. Dat valt binnen de opdracht.

### 3. Geen andere wijzigingen

- **Voldoet.** `git diff main..HEAD` bevat uitsluitend twee gewijzigde regels in `index.html` (regel 65 en regel 109). Er zijn geen andere bestanden in de commit aangepast of toegevoegd.
- Het commitbericht luidt exact `"Momenten op datumvolgorde, uitnodiging voorrang (taak 3)"`, zoals gevraagd onder Oplevering.
- De JavaScript-syntax in `index.html` is zonder fouten geparsed met Node. Een browserdoorloop in Chromium is bij deze review niet uitgevoerd; die hoort bij de eindtest voor samenvoegen.
