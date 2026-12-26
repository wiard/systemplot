# Overdracht (HANDOFF)

Stand: 26 december 2026. Dit bestand wordt na elke taak bijgewerkt.

## Voor de eigenaar

### Stap 1: Pushen en GitHub Pages aanzetten

De lokale repo is klaar. Om de testversie online te zetten:

1. Push de commits naar GitHub:
   ```
   git push origin main
   ```

2. Ga naar https://github.com/wiard/systemplot/settings/pages

3. Onder "Build and deployment":
   - Source: Deploy from a branch
   - Branch: main
   - Folder: / (root)
   - Klik Save

4. Zet "Enforce HTTPS" aan (verschijnt zodra de site beschikbaar is)

5. Wacht tot de site live is op https://systemplot.com (kan een paar minuten duren)

### Stap 2: Uitnodiging naar de eerste tester

Stuur deze tekst naar de eerste tester:

> Ik werk aan een idee voor een app: Tafel. Die brengt gelijkgestemden bij elkaar, eerst aan tafel, daarna in een kring die langzaam groeit. Er is nu een eerste proefversie en ik ben benieuwd of die voor zichzelf spreekt.
>
> Je opent hem gewoon in je browser, zonder account. De groepen en leden zijn verzonnen, en er gaat geen geld om. In de oranje kaders speel je na wat anderen zouden doen.
>
> Open https://systemplot.com en vertel me daarna:
> 1. Waar twijfelde je?
> 2. Wat begreep je niet?
> 3. Wat zou je ervan weerhouden om mee te doen?
> 4. Wat miste je?
> 5. Zou je het een vriend aanraden, en waarom?

Zie ook testen/TESTERS.md voor de volledige uitnodiging en testen/OBSERVATIE.md voor het observatieformulier.

---

## Laatste stand

Fase 1 is klaar. Alle zes taken zijn afgerond. Zie plan/fase-1.md voor de statustabel.

## Codex-aanroep

De aanroep `codex exec --full-auto` werkte niet in Codex CLI 0.180.0. De juiste aanroep is `codex exec --approve-for-me`. Dit is gecorrigeerd in CLAUDE.md. Taak 2 is door de dirigent zelf uitgevoerd, taak 3 en 4 met de correcte aanroep door Codex.

## Vastgelopen taken

Geen.

## Voorstellen voor de eigenaar

Geen nieuwe voorstellen.
