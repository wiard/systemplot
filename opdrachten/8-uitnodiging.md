# Opdracht 8: Uitnodiging en Signal

## Doel

Voeg een optioneel Signal-groepslink veld toe bij het maken van een groep. Maak de uitnodigingslink veilig met een hash. Controleer dat er geen externe verzoeken in de code staan.

## Wat te doen

### 1. Signal-groepslink bij eigen groep

In het formulier "Begin zelf een groep" (in `S.groepen`):
- Voeg een optioneel veld "Signal-groepslink" toe
- Alleen links die beginnen met `https://signal.group/` zijn toegestaan
- Geen WhatsApp-links
- Sla de link op in `st.eigen.signal` als die geldig is
- Als de link niet geldig is, toon een foutmelding en voorkom opslaan

### 2. Uitnodigingslink met hash

De uitnodigingslink moet groepsgegevens bevatten achter `#` met een SHA-256-hash ter controle:

1. Bouw een canonieke JSON van de uitnodigingsgegevens:
   - `code`: de uitnodigingscode
   - `groep`: groeps-id
   - Eventuele andere relevante velden

2. Maak een SHA-256-hash van deze canonieke JSON (gebruik WebCrypto)

3. De link wordt: `#data=<base64url-encoded JSON>&h=<hash>`

4. Bij het openen van een link met data achter `#`:
   - Parseer de gegevens
   - Bereken de hash opnieuw
   - Als de hash niet klopt: toon "Deze uitnodiging is gewijzigd" en doe niets
   - Als de hash klopt: ga door met de bestaande uitnodigingslogica

### 3. Betalen blijft wallet naar wallet

- Geen wijzigingen aan de betalingslogica
- Alleen een door de gebruiker ingevoerd adres tonen
- Niets opslaan van adressen
- Nooit zelf geld versturen

### 4. Geen externe verzoeken

Controleer met een zoekopdracht dat er geen `http://` of `https://` in de JavaScript staat (behalve `https://signal.group/` voor de validatie). Geen fetch, XMLHttpRequest of andere netwerkaanroepen.

## Wat niet mag

- Externe bibliotheken
- Verzoeken naar externe servers
- WhatsApp-links accepteren
- Automatisch geld versturen

## Klaar als

- Signal-groepslink veld werkt met validatie
- Uitnodigingslink bevat hash en wordt bij openen gecontroleerd
- Bij ongeldige hash verschijnt "Deze uitnodiging is gewijzigd"
- Geen externe verzoeken in de code (behalve signal.group validatie-string)
- Hoofdroute werkt nog steeds

## Oplevering

- Commit de wijzigingen op je branch
- Schrijf `verslagen/8-uitnodiging.md`
