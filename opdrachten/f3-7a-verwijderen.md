# Taak F3-7A: Iemand uit de groep

## Doel

Een lid kan een ander lid verwijderen. De groep krijgt een nieuwe sleutel; iedereen die blijft moet opnieuw scannen. Nergens wordt vastgelegd wie is verwijderd.

## Wijzigingen

### 1. Sleutelvolgnummer

Voeg een volgnummer `seq` toe aan de kringgegevens (binnen de versleutelde payload, naast `naam`, `sym` en `afspraak`). Dit nummer is 0 voor nieuwe groepen en voor bestaande groepen uit versie 13 (migratie). Elke sleutelvernieuwing verhoogt `seq` met 1.

Pas `kringPak` en `kringLees` aan om `seq` mee te nemen. Valideer dat `seq` een niet-negatief geheel getal is.

### 2. Lid verwijderen

**In `S.group`:** maak lidkaartjes klikbaar, behalve het eigen kaartje. Voeg `data-a="removeMember"` en `data-v="{lid.id}"` toe.

**Nieuwe actie `A.removeMember(lidId)`:**

1. Zoek het lid in `st.k[st.cur].leden`. Haal de huidige kringgegevens op.
2. Toon bevestiging met `confirm()`:
   - NL: `"{naam} uit de groep halen?\n\nEr komt een nieuwe sleutel. Iedereen die blijft, moet jouw code opnieuw scannen. {naam} houdt wat al op zijn telefoon staat, maar krijgt niets nieuws meer."`
   - EN: `"Remove {name} from the group?\n\nThe group gets a new key. Everyone who stays must scan your code again. {name} keeps what is already on their phone, but gets nothing new."`
3. Bij annuleren: stop.
4. Genereer een nieuwe willekeurige kringsleutel (32 bytes).
5. Verhoog `seq` met 1.
6. Herversleutel de kringgegevens met de nieuwe sleutel en het nieuwe `seq`.
7. Verwijder het lid uit de ledenlijst.
8. Probeer op te slaan met `store.set()`. Als dit mislukt, doe niets (oude sleutel blijft).
9. Bij succes: wis de oude sleutel uit geheugen, werk `kringGegevens` bij.
10. Open het invite-scherm met een extra melding bovenaan:
    - NL: `"Laat iedereen die blijft dit scannen."`
    - EN: `"Let everyone who stays scan this."`

Voeg `rescanNotice` toe aan `L` en toon deze in `S.invite` als een boolean `showRescan` waar is. Zet `showRescan` op false bij `clearQR()`.

### 3. Scannen met andere sleutel

**In `processCode`, bij een uitnodiging (`match[1]==='i'`):**

Als `st.k[p.gid]` al bestaat en `p.kring.sleutel !== st.k[p.gid].kring.sleutel`:

1. Ontsleutel de binnenkomende kringgegevens met `kringLees(p.kring)` om `seq` te lezen.
2. Lees de lokale `seq` uit de bestaande kringgegevens.
3. Vergelijk:

**Binnenkomend `seq` > lokaal `seq`:**
- Vraag: `"{naam} heeft de sleutel van {groep} vernieuwd. Overnemen?"` / `"{name} renewed the key of {group}. Accept?"`
- Bij ja:
  - Vervang de kring met de nieuwe sleutel en gegevens.
  - Vraag eenmalig met checkboxes: `"Wie hoort er nog bij?"` / `"Who is still in?"`. Toon alle huidige leden met checkboxes (standaard aan). De afzender (`p.host`) is altijd aan en niet uitvinken. Uitvinken haalt iemand alleen uit de eigen lijst.
  - Sla op en ga door met de normale uitnodigingsflow (terugcode tonen).
- Bij nee: stop, geen foutmelding.

**Binnenkomend `seq` < lokaal `seq`:**
- Weiger met melding:
  - NL: `"Deze code heeft een oude sleutel. Laat {naam} jouw code scannen als die er nog bij hoort."`
  - EN: `"This code has an old key. Let {name} scan yours if they still belong."`
- Voeg `oldKey` toe aan `L`.

**Binnenkomend `seq` === lokaal `seq` (maar sleutel verschilt):**
- Twee mensen hebben tegelijk vernieuwd.
- Vraag: `"Deze groep heeft twee sleutels. Die van {naam} overnemen?"` / `"This group has two keys. Switch to {name}'s?"`
- Bij ja: vervang de kring, vraag "Wie hoort er nog bij?" zoals hierboven, ga door.
- Bij nee: stop, geen foutmelding.
- Voeg `twoKeys` toe aan `L`.

### 4. Waarschuwing bij restore

Voeg onder het restore-formulier een waarschuwing toe:
- NL: `"Een oude reservekopie zet ook de oude sleutels terug. Scan daarna de nieuwste code van een groepslid."`
- EN: `"An old backup also restores old keys. After restoring, scan the newest code from a group member."`

Voeg `restoreWarning` toe aan `L` en toon deze als `<small>` in `S.restore`.

### 5. Geen logging

Leg nergens vast wie is verwijderd, door wie of wanneer. Geen veld voor uitsluitingen in de opslag.

## Migratie

Bij `leesToestand`: als een kring geen `seq` heeft in de ontsleutelde gegevens, behandel als `seq: 0`. Dit zorgt dat groepen uit versie 13 blijven werken.

## Tests

Schrijf `testen/f3-7a-verwijderen.cjs` met drie gescheiden Chromium-profielen (A, B, C):

| Test | Verwacht |
|------|----------|
| A, B en C in dezelfde groep via QR | Alle drie zien elkaar |
| A verwijdert C | A ziet invite-scherm met rescan-melding; C niet meer in A's ledenlijst |
| B scant A's nieuwe code | B krijgt "Overnemen?" vraag, accepteert, ziet "Wie hoort er nog bij?", vinkt C uit |
| B's ledenlijst | Alleen A en B |
| C toont zijn oude code aan A | A krijgt "oude sleutel" melding |
| C toont zijn oude code aan B | B krijgt "oude sleutel" melding |
| B weigert de nieuwe sleutel (tweede run) | B's opslag ongewijzigd |
| Twee leden vernieuwen tegelijk (A en B elk apart) | Bij scannen "twee sleutels" melding |
| Opslaan mislukt halverwege | Oude sleutel blijft, geen corrupte opslag |
| Versie-13-opslag zonder `seq` | Werkt, behandeld als seq 0 |
| XSS in codenaam bij confirm | Veilig (confirm is plaintext) |
| Geen netwerkverzoeken | DevTools network tab leeg |
| Bestaande tests | Alle slagen |

Verhoog VERSION in sw.js. Werk testen/TWEE-TELEFOONS.md bij met een stap voor verwijderen.

## Klaar als

1. Tik op een lid toont bevestiging met uitleg
2. Na bevestiging: nieuwe sleutel, lid weg, invite-scherm met rescan-melding
3. Scannen van code met hogere seq vraagt om overname + "Wie hoort er nog bij?"
4. Scannen van code met lagere seq weigert met melding
5. Scannen van code met gelijke seq maar andere sleutel vraagt welke te kiezen
6. Restore-scherm toont waarschuwing over oude sleutels
7. Groepen uit versie 13 werken (seq behandeld als 0)
8. Nergens logging van verwijderingen
9. Alle tests slagen
10. Geen consolefouten op 390×844 en 1280×900

## Wat niet mag

- Opslagnaam of -formaat wijzigen (behalve seq toevoegen aan kringgegevens)
- Groepskenmerk (gid) wijzigen bij verwijderen
- Vastleggen wie verwijderd is
- Nieuwe externe afhankelijkheden
- Netwerkverzoeken

## Oplevering

Commit op de branch `codex/f3-verwijderen`. Schrijf `verslagen/f3-7a-verwijderen.md` met per wijziging wat je deed en hoe je het testte.
