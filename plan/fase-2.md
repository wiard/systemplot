# Plan fase 2: een kring met geheugen, zonder dossier

*Plan, versie 2 (27 december 2026). Uitgevoerd door de harnas volgens CLAUDE.md.*

> Hoe kan een gemeenschap een collectief geheugen hebben zonder een collectief dossier over haar leden te creëren?

## Doel

Twee of meer telefoons vormen samen een kring die afspraken, symbool en gesprekslink deelt, terwijl niemand buiten de kring iets kan vinden en niets achteraf te bewijzen is. Dit plan voert besluit 9, 10 en 11 uit: ontkenbaarheid, onvindbaar, geen metadata naar buiten. Geen server, geen database, geen journaal, geen blockchain.

## Vaste eisen voor elke taak

- Geen eigen cryptografie. Gebruik Web Crypto (AES-GCM, PBKDF2, SHA-256, en Ed25519 of X25519 waar de browser het heeft) of een kleine, onderzochte bibliotheek (bijvoorbeeld @noble/curves), lokaal meegeleverd in `lib/` met licentie. Niets van een CDN.
- Geen bouwstap: gewone HTML, CSS en JavaScript. Losse bestanden in `lib/` mogen.
- Na de eerste keer openen doet de app geen enkel netwerkverzoek meer. Elke taak controleert dat.
- Nergens wordt vastgelegd wie wie uitnodigde, wie voor wie instond, wie aanwezig was, wie werd uitgesloten of wie betaalde. Ook niet versleuteld, ook niet als hash.
- Niets in de repo, in een link of in een QR-code waaruit een groep of lid te herleiden is zonder de sleutel van een lid.
- De proefversie van fase 1 blijft werken tot taak 8 is samengevoegd.

## Beslismomenten voor de eigenaar (ASK)

| # | Wanneer | Wat |
|---|---|---|
| B1 | Na taak 8 | De eigenaar pusht en test zelf met twee telefoons: kring maken, iemand toevoegen aan tafel via QR, SimpleX-link openen, offline openen, alles wissen. |

## Taken

| # | Taak | Bouwer | Beoordelaar | Hangt af van | Klaar als |
|---|---|---|---|---|---|
| 1 | **Nulmeting en bronnen.** Ga na welke Web Crypto-functies Safari op iOS en Chrome op Android ondersteunen (AES-GCM, PBKDF2, Ed25519, X25519). Ga na hoe een SimpleX-groepsuitnodiging eruitziet en of een webpagina die als link kan tonen. Ga na welke kleine, onderzochte QR-bibliotheek (maken en scannen) lokaal kan draaien. Schrijf alles met bronnen in `verslagen/f2-1-nulmeting.md`. | dirigent | | | per functie: werkt, werkt niet, onbekend |
| 2 | **Versleutelde opslag.** De opslagmodule uit fase 1 versleutelt alles met AES-GCM. De sleutel komt uit een wachtzin van de gebruiker (PBKDF2-SHA256, minstens 600.000 rondes, eigen zout). Zonder wachtzin is de opslag onleesbaar. "Alles wissen" blijft werken. Oude proefgegevens mogen weg. | Codex | agy | 1 | in localStorage staat alleen versleutelde tekst; een verkeerde wachtzin geeft niets prijs |
| 3 | **Wallet als identiteit.** Een sleutelpaar per gebruiker dat de schuilnaam is, versleuteld bewaard via taak 2. Reservekopie als versleuteld bestand dat de gebruiker zelf bewaart, en terugzetten daarvan. Geen geld, geen blockchain. | Codex | agy | 2 | sleutel overleeft herladen; reservekopie terugzetten in een schone browser werkt; sleutel staat nooit onversleuteld op schijf |
| 4 | **Kring zonder dossier.** Per kring een willekeurige kringsleutel. De kringgegevens (naam, symbool, afspraken, SimpleX-link) worden met die sleutel versleuteld bewaard. Er is geen ledenlijst met relaties: een lid kent hooguit de schuilnamen die hij zelf aan tafel zag, zonder wie wie binnenbracht. De teksten over instaan en instemmen worden aangepast aan besluit 9, in NL en EN. | Codex | agy | 3 | kringgegevens staan alleen versleuteld; er bestaat geen veld voor uitnodiger, borg, aanwezigheid of uitsluiting |
| 5 | **Uitwisseling aan tafel.** Een lid draagt een kring over aan een nieuwe telefoon via een QR-code, rechtstreeks en zonder internet. De QR-code bevat geen leesbare groepsnaam of schuilnaam en is kort geldig. Gebruik de QR-bibliotheek uit taak 1, lokaal in `lib/`. | Codex | agy | 4 | twee browsers delen via QR dezelfde kring; geen netwerkverkeer tijdens de overdracht; een verlopen code werkt niet |
| 6 | **Offline.** Service worker en manifest, zodat Tafel na het eerste bezoek volledig offline werkt en op het beginscherm gezet kan worden. Een nieuwe versie wordt pas actief na bevestiging door de gebruiker. | Codex | agy | 1 | met netwerk uit opent en werkt de app; een nieuwe versie vraagt eerst toestemming |
| 7 | **SimpleX in plaats van Signal.** Het veld voor de gesprekslink accepteert alleen SimpleX-uitnodigingen (vorm volgens taak 1). Signal en WhatsApp eruit. Teksten in NL en EN aangepast, zonder beloften die de code niet waarmaakt. | agy | Codex | 1 | Signal-links worden geweigerd; een SimpleX-link wordt als knop getoond; teksten kloppen in beide talen |
| 8 | **Toets en afronding.** Codex en agy beoordelen elk apart het gebouwde geheel op vier eisen: (a) kan iemand die geen lid is een groep of lid vinden, (b) staat er iets onversleuteld op de telefoon, (c) gaat er na installatie iets naar buiten, (d) is er iets achteraf te bewijzen over wie lid was of wie wie binnenbracht. Verslagen in `verslagen/f2-8-toets-codex.md` en `-agy.md`. Daarna statustabel, OVERDRACHT.md en HANDOFF.md bijwerken, met bovenaan "Voor de eigenaar" de stappen voor B1. | dirigent | Codex, agy | 2 t/m 7 | beide toetsen staan er; gevonden lekken staan in HANDOFF.md, niet weggepoetst |

Taak 2, 6 en 7 mogen tegelijk, elk in een eigen worktree. Taak 3 na 2, taak 4 na 3, taak 5 na 4.

## Status

| # | Status | Branch | Opmerking |
|---|---|---|---|
| 1 | klaar | main | verslagen/f2-1-nulmeting.md |
| 2 | open | | |
| 3 | gebouwd; review open | codex/f2-wallet | Versleutelde .tafel-reservekopie en bestandsherstel; Chrome gecontroleerd. Safari nog handmatig toetsen. Zie verslagen/f2-3-wallet.md. |
| 4 | open | | |
| 5 | open | | |
| 6 | gebouwd; review open | codex/f2-offline | Service worker, manifest, iconen en updateknop; Chromium offline/update gecontroleerd. Zie verslagen/f2-6-offline.md voor browsergrens bij sluiten. |
| 7 | open | | |
| 8 | open | | |
