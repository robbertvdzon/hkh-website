# hkh-website

De nieuwe website van de Historische Kring Heemskerk: de statische site op de hosting, de
Kotlin-server `hkh-server` op de eigen Windows-server, en het beheer.

Er is nog niets gebouwd. Het ontwerp staat in de map `docs`. Open
[docs/index.html](docs/index.html) in een browser; van daaruit is alles te bereiken:

| | Als pagina, in een browser | De bron |
|---|---|---|
| **Specs** | [docs/specs/index.html](docs/specs/index.html): het voorstel en het ontwerp, in hoofdstukken | [docs/specs](docs/specs/README.md): de hoofdstukken als Markdown |
| **API** | [docs/api/index.html](docs/api/index.html): de API's van `hkh-server` en van `hkh-ai` | [docs/api/bron](docs/api/bron) |
| **Beheer (UX)** | [docs/ux/beheer.html](docs/ux/beheer.html): een klikbaar voorbeeld van het beheerscherm | hetzelfde bestand |
| **Mockup van de site** | [docs/mockup-website/index.html](docs/mockup-website/index.html): losse pagina's zonder werkende knoppen | [docs/mockup-website](docs/mockup-website) |

Verder: [de besluiten bij de API](docs/api/besluiten-bij-de-api.md) en
[de schema's voor het bestuur](docs/presentatie-bestuur).

GitHub toont een html-bestand als broncode. Om de pagina's te zien: haal de repository binnen en
open `docs/index.html`. De hoofdstukken zijn op GitHub wel direct te lezen, als Markdown.

## De pagina's opnieuw maken

De pagina's van de specs en de API worden gemaakt uit hun bron. Na een wijziging in de bron:

```bash
python3 docs/specs/bouw.py
```

```bash
python3 docs/api/bouw.py
```

Het programma hkh-workflow staat in een eigen repository en hoort hier niet bij.
