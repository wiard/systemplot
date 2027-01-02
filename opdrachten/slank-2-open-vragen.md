# Opdracht: slank 2 — de vier open vragen

*Start pas als de herstelronde van codex/systemplot-slank (QR-grootte, publieke sleutel binnen de versleuteling, drie bugs) is samengevoegd naar main.*

Lees CLAUDE.md, BESLUITEN.md en denkronde/slank-ontwerp.md. Bouw voort op de slanke versie. Werk in een eigen worktree en branch.

## Besluit 29 (eigenaar, 2 januari 2027)

Leg vast in BESLUITEN.md:

1. **Afspeelbescherming.** Opnieuw inlezen mag; de app herkent het en doet niets dubbel. Een boeking met een bekend id wordt stil genegeerd. Een afspraak wint alleen met een hoger volgnummer. Elk geheim bericht draagt binnen de versleuteling het verzendmoment; het wordt niet bewaard.
2. **Vertrek.** Verwijderen van een lid begint met een eindafrekening. De groep boekt zelf; de app dwingt niets af. Een open tekort blijft zichtbaar in de kerfstok.
3. **Bijwerken.** Om beurten; de app stelt de tweede beurt zelf voor.
4. **Code rood.** De betekenis is een groepsinstelling met volgnummer, mee in uitnodiging en bijwerkcode. Wijzigen alleen aan tafel.

## Bouwen

1. Verzendmoment (UTC, minuten) binnen de versleutelde envelop van elk geheim bericht. De envelop blijft even lang (besluit 20).
2. Bij openen: ouder dan 24 uur toont "Oud bericht, verstuurd N dagen geleden" / "Old message, sent N days ago". Code rood ouder dan 24 uur: geen alarm, alleen die melding.
3. Boeking met bekend id: stil negeren. Afspraak met lager of gelijk volgnummer: melding "Je hebt al een nieuwere afspraak."
4. Lid verwijderen: eerst een scherm met de eindafrekening (borg, schuld, "krijgt terug" of "tekort"), met knoppen om "verrekend" of "borg verrekend" te boeken via de gewone boekings-QR. Daarna pas de nieuwe groepssleutel. Een open tekort blijft in de kerfstok met het label "vertrokken".
5. Na het scannen van een bijwerkcode: "Laat nu jouw bijwerkcode zien" / "Now show your update code", met één knop.
6. Code rood: groepsinstelling met volgnummer. Mee in de uitnodiging en in de bijwerkreeks. Instellen en wijzigen in de groep, aan tafel.

Niets hiervan voegt een apart scherm toe aan het startscherm; de scanner blijft de kern.

## Tests

1. Dezelfde boeking twee keer scannen verandert niets.
2. Een oude afspraak overschrijft geen nieuwere.
3. Code rood van 25 uur geleden: melding "Oud bericht", geen alarm.
4. Bericht van 1 uur geleden: geen melding.
5. Berichtenvelop is nog steeds even lang als voorheen.
6. Vertrek met borg: eindafrekening klopt voor terugkrijgen en tekort.
7. Vertrek met open tekort: zichtbaar als "vertrokken" na de nieuwe groepssleutel.
8. Twee leden die elk andere boekingen missen, werken elkaar om beurten bij en hebben daarna dezelfde stand.
9. Nieuw lid kent de betekenis van code rood na één scan.
10. Alle bestaande tests groen; NL/EN, 390 en 1280 px.

## Afronding

Codex bouwt met gtimeout en < /dev/null; agy beoordeelt, of de dirigent als agy uitvalt. Poorten: alleen eigen servers stoppen. VERSION omhoog, verslag, HANDOFF, statustabel. Commit alleen eigen wijzigingen. Niet samenvoegen of pushen zonder akkoord van de eigenaar.
