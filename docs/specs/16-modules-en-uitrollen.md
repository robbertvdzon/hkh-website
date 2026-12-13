# 16. De modules en wat er apart wordt uitgerold

Dit hoofdstuk zegt welke onderdelen er gebouwd worden, hoe ze in de repository staan, en welke
daarvan een eigen image krijgen die los wordt uitgerold. Het tweede deel gaat over de HTML, de
sjablonen en het JavaScript.

## Het overzicht

Er worden drie programma's gebouwd. Elk is een Maven-module en wordt een eigen image. Een vierde
module is gedeelde code en wordt niet uitgerold.

| Maven-module | Wat het is | Wordt een image | Draait als container |
|---|---|---|---|
| `hkh-server` | de hele API, het beheerscherm, de sjablonen en het opbouwen van de site | ja | `hkh-server-production` en `hkh-server-test` |
| `hkh-ai` | het programma om de AI heen: neemt een vraag aan, voert haar uit in stappen met Claude Code, levert het antwoord in | ja | `ai-production` en `ai-test` |
| `hkh-updater` | de bijwerker: start en vervangt de andere containers, en zet een back-up terug | ja | `updater` |
| `hkh-contracts` | de afspraken tussen de drie: de vorm van de berichten die ze elkaar sturen | nee | zit in de andere drie |

Alle vier staan in de repository `hkh-website`, onder één bovenliggend Maven-project. Maven is
gekozen omdat hkh-workflow en het proefmodel het ook gebruiken.

Twee containers zijn niet van ons en worden dus niet gebouwd: de database (de image van PostgreSQL)
en de tunnel (de image van Cloudflare). Daar wordt alleen een versie van gekozen.

Buiten deze repository blijven:

- **hkh-workflow.** Dat blijft een eigen repository en een eigen programma op de bestaande server,
  met zijn eigen manier van bijwerken ([hoofdstuk 4](04-windows-server.md)).
- **De site zelf.** Die wordt niet gebouwd en uitgerold als programma. `hkh-server` maakt de
  bestanden en stuurt ze naar de hosting; dat is publiceren ([hoofdstuk 6](06-08-publiceren-en-omgevingen.md)).

## De indeling van de repository

```text
hkh-website/
  pom.xml                     het bovenliggende Maven-project
  hkh-contracts/              gedeelde code, geen image
  hkh-server/
    src/main/kotlin/          het programma, met de modules van hoofdstuk 5
    src/main/resources/
      templates/              de sjablonen van de site (Pebble)
      site-assets/            de CSS, het JavaScript en de plaatjes van de site
      beheer/                 het beheerscherm: HTML, CSS en JavaScript
      db/                     het schema van de database
    Containerfile
  hkh-ai/
    src/main/kotlin/
    Containerfile             met Claude Code erin
  hkh-updater/
    src/main/kotlin/
    Containerfile
  tests-browser/              tests die de site en het beheer in een echte browser doorlopen
  lokaal/                     de containers voor de eigen computer, met één opdracht te starten
  docs/                       dit ontwerp
```

## Per module

### `hkh-server`

Eén Spring Boot-programma in Kotlin. De modules van [hoofdstuk 5](05-hkh-server.md) (`content`,
`render`, `publish`, `media`, `forms`, `auth`, `collection`, `aisearch`, `workflowlog`,
`environment`) zijn onderdelen binnen dit ene programma, geen Maven-modules. Spring Modulith
controleert bij het bouwen dat ze elkaar alleen via de afgesproken ingangen gebruiken.

Ze zijn bewust geen aparte Maven-modules: ze worden altijd samen uitgerold en delen één database.
Tien losse Maven-modules zouden vooral meer bestanden en langere bouwtijden geven.

In de image zitten ook de sjablonen, de bestanden van de site en het beheerscherm. Een wijziging
in een sjabloon of in het beheer is dus een nieuwe versie van `hkh-server`.

### `hkh-ai`

Een klein programma in Kotlin, met Claude Code in dezelfde image. Het doet drie dingen:

- het neemt van `hkh-server` de opdracht aan om een vraag te beantwoorden, of een samenvatting te
  maken;
- het verdeelt een vraag in stappen (zoeken, kort antwoord, opzet, hoofdstukken, geheel) en start
  per stap Claude Code als eigen programma, met het model van die stap en alleen de gereedschappen
  om in het archief te zoeken ([hoofdstuk 10](10-zoeken-met-ai.md));
- het houdt een wachtrij van stappen bij, met één grens voor alle stappen samen;
- het meldt de voortgang, breekt af als de server dat vraagt, en vertelt of de inlog van het
  abonnement nog werkt.

De API van dit programma staat volledig beschreven in [api/index.html](../api/index.html), onder
"Ander programma": hoe het werkt, en per adres de functionele en de technische uitleg.

Het is een eigen image omdat het los van `hkh-server` moet kunnen worden bijgewerkt: Claude Code
krijgt vaak nieuwe versies. Test heeft een eigen container, zodat een nieuwe versie daar eerst wordt
geprobeerd.

### `hkh-updater`

Een klein programma in Kotlin. Het is de enige container die Podman mag aanspreken. Het haalt
images op, start en stopt containers, controleert of een nieuwe versie gezond is en zet anders de
vorige terug. Het zet ook een back-up terug; maken doet `hkh-server` zelf ([hoofdstuk 4](04-windows-server.md)).

Het is een eigen image omdat het moet blijven werken als `hkh-server` niet start. Het wordt zelden
gewijzigd.

### `hkh-contracts`

Gedeelde code, geen programma. Hierin staat de vorm van de berichten tussen de drie: de opdracht
aan de AI, de melding van voortgang, de opdracht om een container bij te werken. Zo kunnen server,
AI en bijwerker niet ongemerkt verschillende dingen verwachten: past het niet, dan mislukt het
bouwen.

## Versies en uitrollen

- **Eén nummer voor alles.** "Versie maken" ([hoofdstuk 8](06-08-publiceren-en-omgevingen.md))
  draait alle tests en bouwt de drie images, alle drie met hetzelfde versienummer. Zo is altijd na
  te gaan welke code er draait.
- **Los uitrollen.** In het technische beheer wordt per container een versie gekozen. Je kunt dus
  alleen de AI van test naar een nieuwe versie brengen en de rest laten staan.
- **Eerst test.** De gewone volgorde is: de container van test, kijken of het werkt, dan die van
  productie.
- **Niet elke combinatie past.** Verandert een bericht tussen de server en de AI, dan moeten die
  twee samen naar de nieuwe versie. Het beheer laat bij een versie zien of dat zo is, net als bij
  een versie die de database aanpast.

## HTML, sjablonen en JavaScript: zonder npm en zonder bibliotheken

Er komt geen npm en geen aparte bouwstap voor de HTML en het JavaScript. Alles zijn gewone
bestanden in de map `resources` van `hkh-server`, en Maven neemt ze mee in de image.

| Wat | Waar het staat | Hoe het bij de bezoeker komt |
|---|---|---|
| de sjablonen van de site (Pebble) | `templates/` | `hkh-server` maakt er bij het publiceren HTML-bestanden van en stuurt die naar de hosting |
| CSS, JavaScript en plaatjes van de site | `site-assets/` | gaan bij het publiceren ongewijzigd mee naar de hosting |
| het beheerscherm | `beheer/` | `hkh-server` levert het zelf uit op `/beheer/` |

**De sjablonen** zijn Pebble. Dat is een bibliotheek voor Kotlin en Java en komt mee via Maven; er
is niets anders voor nodig. Tijdens het ontwikkelen leest de server een sjabloon bij elke aanroep
opnieuw, dus een wijziging is meteen te zien.

**Het JavaScript** is gewoon JavaScript, zoals de browser het leest: losse bestanden, zonder
omzetten, samenvoegen of verkleinen. Zo is het in het proefmodel ook: het beheerscherm daar is drie
bestanden van samen ruim 2.600 regels, zonder npm.

**Geen bibliotheken.** Er wordt geen jQuery en geen andere JavaScript-bibliotheek gebruikt. Wat daar
vroeger voor nodig was, zit nu in elke browser: gegevens ophalen (`fetch`), elementen zoeken en
aanpassen (`querySelector`), code verdelen over bestanden (`import`) en datums en getallen op zijn
Nederlands (`Intl`). Het proefmodel laadt ook geen enkel bestand van buiten.

Daarmee is er aan de kant van het JavaScript niets te beheren. Het beheer van bibliotheken zit aan
de kant van Kotlin, en dat doet Maven: de versies staan in de `pom.xml`.

**Een bestand per scherm.** Het beheerscherm wordt opgedeeld in een bestand per scherm, plus een
paar gedeelde bestanden (aanroepen van de API, inloggen, meldingen). Dat kan zonder bouwstap, en
het voorkomt één bestand van duizenden regels.

Waarom zonder npm:

- **Er is niets om te bouwen.** De browser leest de bestanden zoals ze zijn. Een bouwstap zou alleen
  nodig zijn voor TypeScript of voor een raamwerk als React, en die gebruiken we niet.
- **Minder om bij te houden.** Een project met npm haalt al snel honderden pakketten van anderen
  binnen, die elk bijgewerkt moeten worden en elk een risico zijn voor de beveiliging.
- **Eén gereedschap.** Wie de code wil bouwen, heeft alleen Java en Maven nodig, of alleen een
  container.

Wat we daarmee laten liggen:

- **Geen controle op typen in het JavaScript.** Een tikfout in een naam blijkt pas in de browser.
  Dat vangen de tests in de browser op.
- **Geen verkleinde bestanden.** De bestanden zijn klein; het verschil is voor een bezoeker
  niet te merken.
- **Wat een bibliotheek zou doen, schrijven we zelf.** Dat geldt vooral voor de teksteditor in het
  beheer. Die blijft daarom eenvoudig: koppen, vet, cursief, lijsten, links en afbeeldingen.

Blijkt er later toch een bibliotheek nodig, dan komt die via Maven binnen, als WebJar. De versie
staat dan in de `pom.xml`, net als bij de Kotlin-bibliotheken. Ook dan wordt er niets van een
andere site geladen: alles staat in de eigen image of op de eigen hosting.

**Versies in de adressen.** Omdat er niets wordt gebouwd, krijgen de bestanden geen andere naam bij
een wijziging. Om te voorkomen dat een browser een oude versie bewaart, zet `hkh-server` bij het
opbouwen een kenmerk van de inhoud achter het adres, bijvoorbeeld `site.css?v=3f9a2c`.

**Testen.** De tests van de site en het beheer draaien in een echte browser, met Playwright voor
Java, gestart vanuit Maven. hkh-workflow gebruikt dat ook al. Daar is evenmin npm voor nodig.

Het enige waar Node voor wordt gebruikt, is het controleren van dit ontwerp
([hoofdstuk 15](15-ontwerp-van-de-api.md)). Dat hoort bij de documentatie, niet bij het programma.

Mocht het beheerscherm later zo groot worden dat TypeScript of een raamwerk de moeite loont, dan
kan dat alsnog: het wordt dan een eigen map met npm, en Maven roept die bouwstap aan. Dat verandert
niets aan de images.

---

[Terug naar het overzicht](README.md)
