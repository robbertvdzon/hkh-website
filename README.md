# hkh-website

De nieuwe website van de Historische Kring Heemskerk: de statische site op de hosting, de
Kotlin-server `hkh-server` op de eigen Windows-server, en het beheer.

Er is nog niets gebouwd. Het ontwerp staat in de map `docs` en is in de browser te lezen op
**[robbertvdzon.github.io/hkh-website](https://robbertvdzon.github.io/hkh-website/)**.

| | Als pagina | De bron |
|---|---|---|
| **Specs** | [het voorstel en het ontwerp](https://robbertvdzon.github.io/hkh-website/specs/), in hoofdstukken | [docs/specs](docs/specs): de hoofdstukken als html |
| **API** | [de API's van `hkh-server`](https://robbertvdzon.github.io/hkh-website/api/) | [docs/api/bron](docs/api/bron) |
| **Modules** | [de modules van `hkh-server`](https://robbertvdzon.github.io/hkh-website/modules/): interfaces, controllers, tabellen, en de diagrammen | [docs/modules/bron](docs/modules/bron) |
| **ADR's** | [de besluiten over de opbouw van de code](https://robbertvdzon.github.io/hkh-website/adr/) | [docs/adr](docs/adr): één html-bestand per besluit |
| **AI-skills** | [de vaste werkwijze voor een AI die aan de code werkt](https://robbertvdzon.github.io/hkh-website/skills/) | [.claude/skills](.claude/skills) |
| **Beheer (UX)** | [een klikbaar voorbeeld van het beheerscherm](https://robbertvdzon.github.io/hkh-website/ux/beheer.html) | [docs/ux](docs/ux) |
| **Mockup van de site** | [losse pagina's zonder werkende knoppen](https://robbertvdzon.github.io/hkh-website/mockup-website/) | [docs/mockup-website](docs/mockup-website) |

Verder: [de besluiten bij de API](https://robbertvdzon.github.io/hkh-website/api/besluiten-bij-de-api.html) en
[de schema's voor het bestuur](docs/presentatie-bestuur).

De pagina's worden door GitHub Pages uitgeleverd uit de map `docs` van de tak `main`. Een paar
minuten na een push staat de nieuwe versie er. Lokaal kan ook: open `docs/index.html`.

Alle documentatie is html. De uitzonderingen zijn dit bestand en de `SKILL.md`-bestanden, omdat
een AI-programma die naam en die vorm verwacht.

## De pagina's opnieuw maken

De pagina's van de specs, de API en de modules worden gemaakt uit hun bron. Na een wijziging in
de bron:

```bash
python3 docs/specs/bouw.py
```

```bash
python3 docs/api/bouw.py
```

```bash
python3 docs/modules/bouw.py
```

De controles van het ontwerp:

```bash
node docs/api/bron/controle.js
```

```bash
node docs/modules/bron/controle.js
```

Het programma hkh-workflow staat in een eigen repository en hoort hier niet bij.
