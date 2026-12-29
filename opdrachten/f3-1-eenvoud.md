# Opdracht taak 1: Eenvoud

Bouwer: Codex. Beoordelaar: agy.

## Doel

Maak Systemplot zo eenvoudig mogelijk. Alleen de schermen uit CODEX-PROMPT.md hoofdstuk 3, met de teksten uit hoofdstuk 4. Alles wat niet nodig is gaat eruit.

## Wat eruit gaat

- De naam "Tafel" overal (wordt Systemplot)
- Zes voorbeeldgroepen (Zeezwemmers, Nachtlezers, etc.)
- Instaan door twee leden, nagespeelde stappen
- SimpleX-veld en SimpleX-link
- Betalen, stablecoins, wallet-adres tonen
- Berichten
- Proefmeldingen en proefkaders
- Alle teksten en code die bij het bovenstaande horen

## Wat blijft

- Versleutelde opslag in localStorage (taak 2 en verder gebruiken dit)
- Wachtzinscherm (slot) om te openen
- Wallet (sleutelpaar en vingerafdruk)
- Reservekopie maken en terugzetten
- Alles wissen
- Taalwisseling NL/EN

## Schermen na deze taak

Volg hoofdstuk 3 van CODEX-PROMPT.md:

1. **Welkom** — Mascotte (voorlopig een placeholder), één zin, één knop. Taalknop rechtsboven.
2. **Jij** — Codenaam, een emoji, een toegangscode.
3. **Thuis** — Je groepen als kaarten. Twee knoppen: "Maak groep" en "Scan". Scan is visueel lichter.
4. **Maak groep** — Emoji, naam, klaar.
5. **Groep** — De groepsnaam en emoji. Knop "Nodig uit". Placeholder voor leden.
6. **Instellingen** — Taal, reservekopie, reservekopie terugzetten, uitleg, versie, alles wissen.

Geen tabbladen onderaan. Geen tafels, berichten of betalingen.

## Teksten

Gebruik de teksten uit CODEX-PROMPT.md hoofdstuk 4, letterlijk:

| Plek | Nederlands | English |
|---|---|---|
| Welkom, kop | Jouw groep. Jullie telefoons. Verder niemand. | Your crew. Your phones. Nobody else. |
| Welkom, zin | Maak een groep, laat de code scannen en jullie zijn binnen. | Make a group, let them scan, and you're in. |
| Welkom, knop | Begin | Start |
| Codenaam | Hoe noemen ze je hier? | What do they call you here? |
| Codenaam, hulp | Liever niet je echte naam. | Better not your real name. |
| Toegangscode | Kies een toegangscode | Pick a passcode |
| Toegangscode, hulp | Minstens 8 tekens. Vergeten is kwijt: niemand kan hem herstellen. | At least 8 characters. Forget it and it's gone: nobody can reset it. |
| Thuis, leeg | Nog geen groep. Begin er een! | No group yet. Start one! |
| Knop | Maak groep | Make a group |
| Knop | Scan | Scan |
| Knop | Nodig uit | Invite |
| Wissen | Alles wissen van deze telefoon | Erase everything on this phone |

Voeg de uitleg toe uit hoofdstuk 4:

**Nederlands: Zo werkt het**
1. Alles staat op je eigen telefoon, op slot met jouw code.
2. Je komt in een groep door elkaar te scannen.
3. Je telefoon weet alleen wat hij zelf heeft gescand. Nieuws komt mee als jullie elkaar weer zien.
4. Telefoon kwijt en geen reservekopie? Dan ben je alles kwijt.

**English: How it works**
1. Everything stays on your own phone, locked with your passcode.
2. You join a group by scanning each other.
3. Your phone only knows what it has scanned. News travels when you meet again.
4. Lost your phone and no backup? Then it's all gone.

Voeg de grenzen toe onder de uitleg:
> GitHub ziet het IP-adres van wie de site opent. Groepsleden kunnen doorvertellen wat ze weten.

## Technisch

- Verander de paginatitel naar "Systemplot"
- Verander de manifest-naam naar "Systemplot"
- Laat de bestaande opslagsleutel `tafel-opslag-2` ongewijzigd (migratie is niet nodig, maar oude proefgegevens mogen worden gewist)
- Verwijder ongebruikte code, maar laat de crypto-functies staan die taak 2 nodig heeft
- Zet alle teksten in de taalstructuur `L.nl` / `L.en`
- De wachtzin blijft minimaal 12 tekens (bestaande eis)

## Niet bouwen

- QR-code tonen of scannen (taak 2)
- Terugcode (taak 2)
- Auto-lock (taak 2)
- iPhone-installatieroute (taak 3)
- Vormgeving, mascotte, confetti (taak 4)

## Klaar als

1. Een nieuwe gebruiker maakt in hooguit vier schermen na Welkom een groep.
2. Beide talen zijn compleet: alle zichtbare tekst staat in `L.nl` en `L.en`.
3. Geen dode knoppen: elke knop doet iets of is verborgen.
4. Geen consolefouten op 390 × 844 en 1280 × 900.
5. Niets van de oude voorbeeldgroepen, SimpleX of betalen is nog zichtbaar.

## Oplevering

Commit op je branch. Schrijf `verslagen/f3-1-eenvoud.md` met wat je hebt gedaan en wat je hebt getest.
