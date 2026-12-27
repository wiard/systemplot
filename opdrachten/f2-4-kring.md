# Opdracht: Kring zonder dossier

**Taak 4 van plan fase-2.md. Bouwer: Codex.**

## Doel

Per kring een willekeurige kringsleutel. De kringgegevens (naam, symbool, afspraken, SimpleX-link) worden met die sleutel versleuteld bewaard. Er is geen ledenlijst met relaties: een lid kent hooguit de schuilnamen die hij zelf aan tafel zag, zonder wie wie binnenbracht. De teksten over instaan en instemmen worden aangepast aan besluit 9 (ontkenbaarheid), in NL en EN.

## Bronnen

- `index.html`: de huidige kringstructuur (zoek naar `st.k[id]`)
- `BESLUITEN.md` besluit 9: niets wordt vastgelegd over wie wie uitnodigde of voor wie instond
- De teksten over "instaan" en "instemmen" in de tekstentabel

## Wat moet gebeuren

1. Per kring wordt een willekeurige 256-bits sleutel gemaakt met `crypto.getRandomValues`.
2. De kringgegevens (naam, symbool, afspraken, SimpleX-link) worden met AES-GCM versleuteld in de toestand opgeslagen.
3. De bestaande velden voor uitnodiger, borg, wie aanwezig was of wie werd uitgesloten worden verwijderd als ze bestaan. Er komt geen nieuw veld voor deze informatie.
4. De teksten over instaan, instemmen en toelating worden herschreven zodat ze passen bij besluit 9: niets wordt vastgelegd over relaties. Beschikbaar in NL en EN.
5. De proefdata (A, B in groepen) mag demo-schuilnamen bevatten, maar geen structuur voor wie wie uitnodigde.

## Wat mag

- De kringstructuur aanpassen
- Per kring een versleutelingssleutel genereren en opslaan (als onderdeel van de versleutelde toestand via taak 2)
- Teksten herschrijven zodat ze passen bij ontkenbaarheid
- Velden verwijderen die relaties vastleggen

## Wat niet mag

- Een ledenlijst bijhouden met wie wie uitnodigde of voor wie instond
- Een veld voor aanwezigheid, uitsluiting, of relaties toevoegen
- Externe bronnen of CDN
- Netwerkverkeer
- Eigen cryptografie schrijven: alleen Web Crypto

## Klaar als

1. Kringgegevens staan alleen versleuteld in de toestand (al via taak 2, maar nu ook met kringsleutel)
2. Er bestaat geen veld voor uitnodiger, borg, aanwezigheid of uitsluiting
3. De teksten over instaan en instemmen passen bij ontkenbaarheid (NL en EN)
4. Geen consolefouten in Chrome of Safari

## Oplevering

Commit op je branch. Schrijf `verslagen/f2-4-kring.md` met:
- Wat je hebt gedaan
- Welke velden zijn verwijderd
- Hoe de kringsleutel wordt gebruikt
- De nieuwe teksten (of verwijzing naar de regels in index.html)
