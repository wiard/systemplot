# Beoordeling taak 8: Uitnodiging en Signal

- Branch: `codex/uitnodiging`
- Vergelijking: `git diff main index.html`

## Eindoordeel

**Goedgekeurd.** De implementatie voldoet aan de opdracht.

## Controle per punt

### 1. Signal-groepslink validatie

**Voldoet.** De functie `signalGeldig()` controleert dat de link leeg is of begint met `https://signal.group/`. WhatsApp-links worden geweigerd. Bij ongeldige invoer verschijnt een foutmelding en wordt de groep niet opgeslagen.

### 2. Uitnodigingslink met hash

**Voldoet.**
- `canon()` bouwt canonieke JSON met vaste veldvolgorde
- `hash()` berekent SHA-256 via WebCrypto
- `uitnodigingslink()` maakt link met `#data=<base64url>&h=<hash>`
- `leesUitnodiging()` parseert en valideert bij openen
- Bij ongeldige hash: "Deze uitnodiging is gewijzigd"

### 3. Betalen blijft wallet naar wallet

**Voldoet.** Geen wijzigingen aan betalingslogica.

### 4. Geen externe verzoeken

**Voldoet.** Zoeken naar `https?://` geeft alleen `https://signal.group/` voor validatie. Geen fetch, XMLHttpRequest of andere netwerkaanroepen.

## Browsertest

Geslaagd op 390 × 844 in headless Chromium. Startscherm toont, geen JS-fouten.

## Opmerkingen

1. De hash is geen handtekening: iemand kan gegevens aanpassen en een nieuwe hash berekenen. Dit is gedocumenteerd in het verslag.
2. Eigen groepen krijgen in de uitnodiging een apart id (`u-<code>`) om de eigen groep van de ontvanger niet te overschrijven.
