---
name: voor-het-mergen
description: De vaste controle voordat een branch in main wordt gezet in hkh-website. Gebruik deze skill altijd voordat je een branch merget, een pull request klaarmeldt of direct op main pusht met een wijziging in de code. Loopt na of de documentatie klopt met de code, controleert op beveiliging (OWASP), kijkt of Maven-afhankelijkheden en Spring bij zijn, en meldt botsingen met bestaande functies aan Robbert.
---

# Voor het mergen

Voer deze stappen uit voordat een branch in `main` gaat. Sla geen stap over. Meld aan het eind per
stap wat je hebt gedaan en wat je hebt gevonden; zeg het ook als een stap niet kon.

Een branch gaat niet in `main` zolang een stap een probleem laat zien dat niet is opgelost of door
Robbert is geaccepteerd.

## 1. De documentatie klopt met de code

De documentatie in `docs/` is het ontwerp en moet gelijk lopen met de code
(`docs/adr/0009-documentatie-gelijk-met-code.html`). Gebruik de skill `specs-bijwerken`.

Kijk naar de wijzigingen van de branch (`git diff main...HEAD`) en loop na:

| Als dit is gewijzigd | Dan moet dit kloppen |
|---|---|
| een controller: adres, payload, antwoord, code, toegang | `docs/api/bron/*.js` |
| een interface, DTO of gebeurtenis van een module; een nieuwe afhankelijkheid tussen modules; een nieuwe controller of module | `docs/modules/bron/modules.js` |
| een tabel (een bestand van Flyway) | de tabellen in `docs/api/bron/70-algemeen.js` en de eigenaar en verwijzingen in `docs/modules/bron/modules.js` |
| gedrag dat in een hoofdstuk staat (publiceren, de vraagbaak, het archief, beveiliging) | het hoofdstuk in `docs/specs/*.html` |
| een keuze over de opbouw | een nieuwe ADR in `docs/adr/` |

Draai daarna de controles en bouw de pagina's opnieuw. De gebouwde `index.html`-bestanden horen
in dezelfde commit.

## 2. Beveiliging van de wijziging

Loop de wijziging na met de OWASP Top 10 als lijst. Gebruik de skill
`afhankelijkheden-en-beveiliging` voor de punten en de opdrachten.

## 3. Afhankelijkheden en Spring

Ook met de skill `afhankelijkheden-en-beveiliging`:

- controleer de afhankelijkheden op bekende lekken;
- kijk welke afhankelijkheden in Maven naar een nieuwere versie kunnen, en verhoog ze;
- de code gebruikt altijd de laatste versie van Spring Boot en Spring Modulith.

**Bij een nieuwe hoofdversie van Spring** (bijvoorbeeld van 4 naar 5): werk niet bij. Meld het aan
Robbert in deze sessie: welke hoofdversie er is, sinds wanneer, en wat de overstap raakt. Ga door
met de rest van de controle.

## 4. Botst de wijziging met een bestaande functie?

Lees wat de wijziging doet en leg het naast het ontwerp. Er is een botsing als:

- een bestaand adres iets anders gaat doen of teruggeven;
- een regel een eerdere regel tegenspreekt (bijvoorbeeld wie iets mag zien);
- de wijziging ingaat tegen een ADR in `docs/adr/` of een besluit in
  `docs/api/besluiten-bij-de-api.html`;
- een bestaande functie niet meer werkt of overbodig wordt.

Bij een botsing: stop met mergen. Meld aan Robbert in deze sessie wat er botst en welke
mogelijkheden er zijn. Kies niet zelf.

## 5. De tests

Alle tests zijn groen, ook de test op de grenzen tussen de modules. Zonder groene tests geen merge.

## 6. Het verslag

Sluit af met een kort verslag: per stap wat er is gecontroleerd, wat er is aangepast, en wat er
openstaat voor Robbert.
