# Opdracht taak 3b: Afspraak en fixes

Bouwer: Codex. Beoordelaar: agy.

## Doel

Voeg de afspraak toe volgens CODEX-PROMPT.md en los een aantal kleine punten op uit eerdere reviews.

## 1. Afspraak

Volgens CODEX-PROMPT.md hoofdstuk 3 en 4:

**De afspraak heeft:**
- Plek (tekstveld)
- Datum
- Tijd
- De terugvalzin aan of uit: "Niemand er? Dan een week later, zelfde plek en tijd." / "Nobody there? Same place and time, one week later."
- De veiligheidszin (altijd zichtbaar, niet instelbaar): "Ken je iemand nog niet? Spreek af op een drukke, openbare plek." / "Don't know someone yet? Meet in a busy, public place."

**Waar:**
- In te vullen en te wijzigen op het groepsscherm
- Eén afspraak per groep, zonder geschiedenis

**Teksten uit CODEX-PROMPT.md:**

| Plek | Nederlands | English |
|---|---|---|
| Afspraak, leeg | Wanneer zien jullie elkaar weer? | When do you meet again? |
| Afspraak, terugval | Niemand er? Dan een week later, zelfde plek en tijd. | Nobody there? Same place and time, one week later. |
| Afspraak, veiligheid | Ken je iemand nog niet? Spreek af op een drukke, openbare plek. | Don't know someone yet? Meet in a busy, public place. |

## 2. Afspraak synchroniseren

Wie de code van een groep waar hij al in zit opnieuw scant, krijgt de nieuwste afspraak:
- Gebruik een oplopend versienummer in plaats van een tijdstip
- Bij gelijk nummer en andere inhoud: laat de gebruiker kiezen

## 3. Fotokiezer en visibilitychange

Een afbeelding kiezen bij Scan kan de app naar de achtergrond brengen. Daardoor sluit nu het scanscherm en vervalt de open uitnodiging.

**Oplossing:** maak onderscheid tussen:
- Echte achtergrondgang (auto-lock na 5 minuten)
- Tijdelijke achtergrondgang door fotokiezer (geen auto-lock, QR behouden)

## 4. Base64url voor QR

Maak de QR-code minder dicht door base64url te gebruiken in plaats van base64 met JSON. Dit maakt de code beter scanbaar op echte telefoons.

## 5. Toegangscode 12 tekens

De toegangscode is overal minstens 12 tekens. Haal de tekst "8 tekens" / "8 characters" uit beide talen. Pas de helptekst aan naar:
- "Minstens 12 tekens. Vergeten is kwijt: niemand kan hem herstellen."
- "At least 12 characters. Forget it and it's gone: nobody can reset it."

Verwijder de aparte "minimum"-tekst die de tegenstrijdigheid met 8 tekens probeerde op te lossen.

## 6. Alleen bekende velden uit QR

Neem uit QR-codes alleen de bekende velden over. Dit voorkomt dat een gemanipuleerde QR onverwachte velden injecteert.

Uit de review van taak 2:
- Strip onbekende extra velden op `p.host` / `r.m`
- Fix de `.replace('{naam}', returnName)` bug met `$&`

## 7. Testhandleiding

Voeg de afspraak toe aan `testen/TWEE-TELEFOONS.md`:
- Vul een afspraak in op A
- Controleer dat B de afspraak ziet na scannen

## Technisch

- De afspraak wordt versleuteld opgeslagen als onderdeel van de kringgegevens
- Het versienummer is een integer dat bij elke wijziging verhoogt
- De afspraak reist mee in de QR-code

## Klaar als

1. De afspraak is in te vullen en te wijzigen op het groepsscherm
2. Een lid dat opnieuw scant krijgt de nieuwste afspraak
3. Fotokiezer breekt de scan niet meer af
4. QR-codes zijn minder dicht door base64url
5. "8 tekens" is uit beide talen verdwenen
6. Onbekende QR-velden worden gestript
7. `testen/TWEE-TELEFOONS.md` bevat de afspraakstappen
8. Geen consolefouten op 390 × 844 en 1280 × 900

## Oplevering

Commit op je branch. Schrijf `verslagen/f3-3b-afspraak.md` met wat je hebt gedaan en wat je hebt getest.
