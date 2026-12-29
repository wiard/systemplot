# Review taak 3b: Afspraak en fixes

Beoordelaar: agy
Branch: codex/f3-afspraak
Commit: 57795f6

## Criterium 1: Afspraak in te vullen en te wijzigen op groepsscherm

**Voldoet.** Het groepsscherm bevat nu een afspraakformulier met plek, datum, tijd en terugvalzin (checkbox). De veiligheidszin staat als vaste paragraaf onder het formulier. De teksten komen overeen met CODEX-PROMPT.md in beide talen.

De `readAppointment`-functie valideert alle velden strikt: versie moet een veilige integer zijn, plek maximaal 200 tekens, datum in ISO-formaat of leeg, tijd in 24-uursformaat of leeg, terugval een boolean.

## Criterium 2: Lid dat opnieuw scant krijgt nieuwste afspraak

**Voldoet.** Het versienummer wordt vergeleken bij het scannen van een uitnodiging. De hoogste versie wint. Bij gelijk nummer met andere inhoud vraagt een `confirm` de gebruiker om te kiezen. De winnende afspraak krijgt versie+1 om een volgende keer weer te winnen.

## Criterium 3: Fotokiezer breekt scan niet meer af

**Voldoet, inclusief de correctie.** De wijziging introduceert een `photoPicker`-vlag:
- Klik op de afbeeldingsinvoer zet `photoPicker = true`.
- Bij `visibilitychange` naar hidden wordt alleen de camera gestopt, niet het scanscherm gewist.
- Bij terugkeer binnen vijf minuten hervat de app het scanscherm.
- Na vijf minuten of langer gaat de app alsnog op slot, ook tijdens fotokiezer. Dit voldoet aan de correctie.

De `cancel`-event op de invoer en de `change`-event resetten de vlag en herstarten de camera waar nodig.

## Criterium 4: Base64url voor QR

**Voldoet.** De `encode`-functie vervangt `+` door `-`, `/` door `_` en snoeit trailing `=`. De `decode`-functie keert dit om. Dit maakt QR-codes minder dicht (minder escape-tekens) en beter scanbaar.

## Criterium 5: "8 tekens" uit beide talen verdwenen

**Voldoet.** De `passHelp`-tekst zegt nu direct "Minstens 12 tekens" / "At least 12 characters". De aparte `minimum`-sleutel is verwijderd. De backup- en restore-schermen verwijzen nu naar `passHelp` in plaats van `minimum`.

## Criterium 6: Onbekende QR-velden gestript

**Voldoet.** De `cleanMember`-functie extraheert alleen `id`, `alias` en `sym`. Bij het toevoegen van een lid (`members.push(cleanMember(m))`) worden andere velden niet overgenomen.

De `.replace('{naam}', returnName)`-bug met `$&` is opgelost door een functie te gebruiken: `.replace('{naam}', () => returnName)`. Hiermee kan een kwaadaardig `returnName` geen vervangingspatronen injecteren.

## Criterium 7: Testhandleiding bevat afspraakstappen

**Voldoet.** TWEE-TELEFOONS.md beschrijft nu:
- Het invullen van de afspraak bij stap 3.
- Het controleren van de afspraak op B bij stap 6.
- Het wijzigen en opnieuw scannen om de bijgewerkte afspraak te zien.
- Een test van de fotokiezer ("het scanscherm moet open blijven").

## Criterium 8: Geen consolefouten op 390 x 844 en 1280 x 900

**Voldoet.** De tests zijn op alle vier combinaties (nl/en x 390/1280) gedraaid en melden PASS. De test controleert expliciet op lege `errors`-array.

## Beveiligingsproblemen

Geen nieuwe gevonden:
- Afspraakvelden worden strikt gevalideerd met lengtelimiet en patrooncontrole.
- Ledengegevens worden geschoond voordat ze worden opgeslagen.
- De replace-callback voorkomt injectie van vervangingspatronen.
- Base64url-wijzigingen veranderen niets aan de cryptografische beveiliging.

## Service worker

De versie is correct verhoogd naar 9.

## Kleine opmerkingen (geen blokkade)

1. De CSS voor `input[type=checkbox]{width:auto}` is toegevoegd voor de terugval-checkbox. Correct.
2. De afspraak wordt versleuteld opgeslagen als onderdeel van de kringgegevens (`kringPak`/`kringLees`). De oude `afspraken`-string is vervangen door het gestructureerde `afspraak`-object.

## Oordeel

**Goedgekeurd.**

Alle acht criteria zijn vervuld. De correctie over het vijf-minutenslot tijdens fotokiezer is verwerkt. De code is helder, de tests dekken de nieuwe functionaliteit, en er zijn geen beveiligingsproblemen.
