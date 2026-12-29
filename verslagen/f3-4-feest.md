# F3-4 — Feest

Gebouwd op codex/f3-feest. Het genoemde opdrachten/f3-4-feest.md ontbreekt; de gebruikersopdracht, CODEX-PROMPT hoofdstuk 6 en plan/fase-3.md zijn gevolgd.

## Uitvoering

- index.html: eigen inline SVG-spin (zwaait, zoekt, juicht, slaapt), maximaal 100 CSS-pixels; stickerkaarten, draden tussen leden, schermkleuren, lokale typografie en knoppen van minstens 56 pixels.
- Succes toont maximaal 1,8 seconden confetti, een juichende spin en een geanimeerde draad. Eén tik of toetsenbordactivatie sluit het feest. prefers-reduced-motion schakelt animaties uit.
- Getekende polaroid met vier vakjes, emoji, codenamen en datum na een scan. Alleen in werkgeheugen; verdwijnt bij achtergrond, wissen of herladen. Geen foto's, deelknop of nieuwe opslagvelden.
- Oude fouttoast verdwijnt bij succes, zodat die de terug-QR niet afdekt.
- fonts/: Bagel Fat One (Google Fonts repository) en Pretendard Regular (orioncactus/pretendard), beide SIL OFL 1.1; volledige licenties meegeleverd. Geen nieuwe bibliotheken.
- sw.js: cacheversie 10 met beide fonts en licenties. Bestaande updatebevestiging behouden.
- testen/: mobiele visuele controle en bestaande regressies bijgewerkt voor groepssymbool en feestknop.

De UX verandert van sobere formulieren naar een vrolijk stickerboek met herkenbare schermkleuren en duidelijke fysieke knoppen. De QR zelf blijft zwart op wit.

## Uitgevoerde controle

Chromium, NL en EN:

- f3-4-feest.cjs: 390×844 en 360×640, lokale fonts geladen, schermen zonder horizontale overflow of JavaScript-fouten; screenshots in /tmp/feest-*.png.
- f3-3b-afspraak.cjs: 390×844, 360×640 en 1280×900. Twee geïsoleerde profielen, offline QR-afbeeldingen heen/terug, afspraken synchroniseren, corrupte/verlopen/vreemde codes, vergrendelen, versleutelde opslag. Toegevoegd: feest overslaan, automatische sluiting binnen 2,2 seconden, reduced-motion en vier fotostripvakjes.
- f3-1-eenvoud.cjs: NL/EN, mobiel en desktop; onboarding, twee groepen, HTML als tekst, ontgrendelen met verkeerde/juiste code, reservekopie/wissen/herstel.

Echte telefooncamera, Safari en installatie op echte toestellen zijn niet getest. Lange schermen scrollen verticaal op kleine telefoons. Fotostrip is bewust tijdelijk; geen connectiegeschiedenis.

## Lokaal herhalen

Start `python3 -m http.server 8015`. Open http://localhost:8015 en gebruik de browser op de gevraagde formaten.
Met Puppeteer beschikbaar:

```
SYSTEMPLOT_URL=http://localhost:8015 node testen/f3-4-feest.cjs
SYSTEMPLOT_URL=http://localhost:8015 SYSTEMPLOT_WIDTHS=360,390,1280 node testen/f3-3b-afspraak.cjs
SYSTEMPLOT_URL=http://localhost:8015 node testen/f3-1-eenvoud.cjs
```

Eventueel SYSTEMPLOT_PUPPETEER instellen op het lokale Puppeteer-pad. In deze omgeving: /Users/wiardvasen/tafel/node_modules/puppeteer.

Niet gepusht. Eigenaar kan na beoordeling uitvoeren: `git push -u origin codex/f3-feest`.
