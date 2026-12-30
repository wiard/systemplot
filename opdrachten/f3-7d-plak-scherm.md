# Taak F3-7D: Plak-scherm

## Doel

Vervang het automatisch klembord uitlezen door een eigen scherm met een tekstvak waar de gebruiker zelf plakt. Dit voorkomt het zwevende Paste-knopje dat sommige browsers tonen.

## Wijzigingen

### 1. Nieuw scherm `S.paste`

Maak een nieuw scherm `paste` met:
- Terug naar home
- Uitleg erboven:
  - NL: `"Houd je vinger op het vak en kies Plak."`
  - EN: `"Press and hold the box, then choose Paste."`
- Een groot tekstvak (`<textarea id="pasteBox">`)
- Knop `"Lees briefje"` / `"Read note"`

Voeg `pasteHelp`, `readNote` (als knoptekst) en `pasteEmpty` toe aan `L`:
- `pasteHelp`: de uitleg hierboven
- `readNote`: `"Lees briefje"` / `"Read note"`
- `pasteEmpty`: `"Plak eerst een briefje."` / `"Paste a note first."`

### 2. Pas `A.pasteNote` aan

De knop "Plak geheim briefje" op Thuis navigeert nu naar het `paste`-scherm in plaats van het klembord uit te lezen.

### 3. Nieuwe actie `A.readNote`

Lees de tekst uit `$('pasteBox').value`. Als het vak leeg is (na trimmen), toon toast `pasteEmpty` en stop.

Verder dezelfde logica als voorheen:
1. Zoek het langste base64url-stuk ≥379 tekens
2. Ontsleutel met `readNote()`
3. Toon bevestiging of foutmelding
4. Bij succes: navigeer naar de groep

### 4. Wis het vak

- Bij verlaten van het scherm (via `ga()`)
- Bij `hideSensitive()` (achtergrond/pagehide)

Voeg `pasteBox` toe aan de lijst in `hideSensitive()` naast `noteText`.

### 5. Verwijder klembordtoegang

Verwijder `navigator.clipboard.readText()` uit de code. De app leest het klembord niet meer zelf uit.

### 6. CSS voor het tekstvak

Voeg CSS toe voor `#pasteBox`:
- Volledige breedte
- Minimaal 150px hoog
- Zelfde stijl als andere inputs (border, border-radius, padding)

## Tests

Pas `testen/f3-7b-briefje.cjs` aan:
- Navigeer naar het paste-scherm
- Vul het tekstvak met de briefjetekst (via `page.type()` of `page.$eval()`)
- Klik op "Lees briefje"
- Test leeg vak → toast "Plak eerst een briefje"
- Test dat het vak wordt gewist bij verlaten en bij achtergrond

Verhoog VERSION in sw.js.

## Klaar als

1. "Plak geheim briefje" opent een eigen scherm
2. Uitleg over lang indrukken zichtbaar
3. Tekstvak aanwezig en bruikbaar
4. "Lees briefje" knop werkt
5. Leeg vak toont foutmelding
6. Vak wordt gewist bij verlaten en achtergrond
7. Geen `navigator.clipboard.readText()` meer in de code
8. Alle tests slagen
9. Geen consolefouten op 390×844 en 1280×900

## Wat niet mag

- Klembord automatisch uitlezen
- Bestaande briefjeslogica breken
- Netwerkverzoeken

## Oplevering

Commit op een nieuwe branch `codex/f3-plak-scherm`. Schrijf `verslagen/f3-7d-plak-scherm.md`.
