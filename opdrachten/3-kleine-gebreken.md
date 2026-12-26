# Opdracht 3: Kleine gebreken 4 en 6

## Doel

Los twee gebreken op:
- Gebrek 4: de drie momenten bij de kennismaking staan niet altijd op datumvolgorde.
- Gebrek 6: wie met een uitnodiging binnenkomt en ook een eigen groep begint, komt eerst in de eigen groep terecht.

## Bronnen

- `index.html`
- `verslagen/1-nulmeting.md` voor de analyse

## Wat te doen

### Gebrek 4

De functie `slots()` (regel 65) geeft drie momenten terug: donderdag, zaterdag, zondag. De functie `dag(d)` berekent de eerstvolgende dag met dagnummer `d`. Probleem: deze staan niet op datumvolgorde.

Oplossing: sorteer de drie momenten na berekening, of bereken ze zo dat ze altijd op volgorde staan.

### Gebrek 6

De functie `eerste()` (regel 109) bepaalt waar een nieuwe gebruiker terechtkomt na de kopie-stap. Nu checkt hij `st.eigen && st.kies.includes('own')` en kiest dan de eigen groep.

Probleem: wie met een uitnodiging binnenkomt (kring 'a' vooraan in `st.kies`) en daarna ook een eigen groep maakt, komt toch in de eigen groep.

Oplossing: `eerste()` moet de eerste kring kiezen die geen eigen groep is als er een uitnodiging was, of de eerste kring met status die een afspraak nodig heeft.

## Wat niet mag

- Geen andere wijzigingen aan de code.
- De hoofdroute, afwijzing, eigen groep (zonder uitnodiging), wissen en terugzetten moeten blijven werken.

## Klaar als

- Na het selecteren van een moment staan de drie momenten op datumvolgorde.
- Wie met een code binnenkomt en ook een eigen groep maakt, komt na "bewaard" in de kring van de uitnodiging terecht (niet in de eigen groep).
- De hoofdroute werkt zonder fouten.

## Oplevering

Commit op je branch met bericht "Momenten op datumvolgorde, uitnodiging voorrang (taak 3)".
