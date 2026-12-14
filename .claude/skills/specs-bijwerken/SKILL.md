---
name: specs-bijwerken
description: Hoe de documentatie van hkh-website (de specs in docs/) is opgebouwd en hoe je haar bijwerkt, controleert en opnieuw bouwt. Gebruik deze skill bij elke wijziging aan de API, de modules, de tabellen, de hoofdstukken of de ADR's, en altijd als onderdeel van de controle voor het mergen.
---

# De specs bijwerken

Alle documentatie is html en is te bereiken vanaf `docs/index.html`. Er zijn twee soorten pagina's.

## Pagina's die uit gegevens worden gemaakt

Wijzig nooit de `index.html` zelf; wijzig de bron en bouw opnieuw.

| Pagina | Bron | Bouwen | Controleren |
|---|---|---|---|
| `docs/api/index.html` | `docs/api/bron/*.js` | `python3 docs/api/bouw.py` | `node docs/api/bron/controle.js` |
| `docs/modules/index.html` | `docs/modules/bron/modules.js`, plus de bron van de API | `python3 docs/modules/bouw.py` | `node docs/modules/bron/controle.js` |
| `docs/specs/index.html` | de hoofdstukken `docs/specs/*.html` | `python3 docs/specs/bouw.py` | het bouwen zelf |

De pagina van de modules leest de adressen en de tabellen uit de bron van de API. Na een wijziging
in de API bouw je dus ook de modules opnieuw.

Wat de controles afdwingen:

- elk adres heeft een titel, uitleg, antwoordcodes en beschreven velden;
- elke tabel die wordt genoemd, staat in het overzicht van tabellen;
- elk adres hoort bij precies één controller, en elke tabel bij precies één module;
- er zijn geen kringen tussen modules, en elke afhankelijkheid staat in het diagram.

Een controle is geslaagd als de uitvoer alleen de regel met de tellingen bevat (die begint met `---`).

## Pagina's die met de hand worden geschreven

- **De hoofdstukken** (`docs/specs/NN-naam.html`): schrijf binnen `<article>`. Zet geen `id` op
  koppen; de bouwer doet dat. Link naar een ander hoofdstuk met de bestandsnaam
  (`href="05-hkh-server.html"`). Een nieuw hoofdstuk komt ook in de lijst `PAGES` in `bouw.py`.
- **De ADR's** (`docs/adr/NNNN-naam.html`): één besluit per bestand, en een regel in
  `docs/adr/index.html`. Een bestaand besluit wordt niet herschreven; een nieuw besluit vervangt het.
- **De skills** (`docs/skills/index.html`): de beschrijving voor mensen van wat in `.claude/skills/` staat.

## Schrijfwijze

- Nederlands, in gewone zinnen. Namen in de code en in de API zijn Engels.
- De repository is openbaar: geen namen van personen, accounts, adressen of wachtwoorden. In
  voorbeelden alleen verzonnen gegevens.
- In de JavaScript-bron: let op een apostrof binnen een tekst tussen enkele aanhalingstekens.

## Na het bijwerken

Draai beide controles, bouw de drie pagina's, en open de gewijzigde pagina in een browser om te
zien dat ze goed wordt getoond. De gebouwde bestanden gaan mee in de commit.
