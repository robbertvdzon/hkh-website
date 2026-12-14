---
name: afhankelijkheden-en-beveiliging
description: Controle op beveiliging en afhankelijkheden voor hkh-website: de OWASP Top 10 nalopen op een wijziging, de Maven-afhankelijkheden controleren op bekende lekken (OWASP Dependency-Check), kijken welke versies verhoogd kunnen worden, en nagaan of Spring Boot en Spring Modulith de laatste versie zijn. Gebruik deze skill voor elke merge, en als iemand vraagt om een beveiligingscontrole of om afhankelijkheden bij te werken.
---

# Afhankelijkheden en beveiliging

De opdrachten gelden vanuit de hoofdmap van de repository, zodra het Maven-project er staat.

## 1. De wijziging nalopen op beveiliging

Lees de wijziging (`git diff main...HEAD`) en loop deze punten na. Ze volgen de OWASP Top 10,
toegespitst op deze server.

| Punt | Waar je op let |
|---|---|
| toegang | elk nieuw adres controleert inlog en recht via `auth`; een adres in de Account-API werkt alleen op gegevens van de ingelogde persoon; `/v1/internal` is van buiten niet bereikbaar |
| niet-openbare stukken | elke plek die een archiefstuk, bron, foto, gedeeld antwoord of pdf toont, vraagt de zichtbaarheid opnieuw op bij `collection` |
| invoer | elke payload wordt gevalideerd; grenzen aan lengte en grootte; HTML uit de teksteditor wordt opgeschoond |
| SQL | alleen parameters, nooit tekst aan elkaar geplakt |
| geheimen | geen sleutels, wachtwoorden of codes in de code, in tests, in logregels of in een antwoord; van een code wordt alleen een vingerafdruk bewaard |
| persoonsgegevens | niet meer opslaan dan nodig; niet in logregels; gaan niet mee naar test |
| uploads en bestanden | soort en grootte gecontroleerd; een bestandsnaam van buiten wordt nooit als pad gebruikt |
| aanroepen naar buiten | alleen naar vaste adressen uit de instellingen (de hosting, de aanbieder van de AI, Google); nooit naar een adres uit een payload |
| de AI | een model krijgt alleen tekst; wat een model teruggeeft, wordt behandeld als invoer van buiten |
| grenzen | een nieuw open adres heeft een grens aan het aantal aanroepen |
| fouten | een foutmelding verraadt geen interne details |

Schrijf op wat je hebt gevonden. Los op wat binnen de wijziging valt; meld de rest.

## 2. Bekende lekken in afhankelijkheden

```bash
mvn org.owasp:dependency-check-maven:aggregate
```

- Het rapport staat in `target/dependency-check-report.html`.
- De eerste keer haalt de controle een grote lijst op; dat duurt lang. Met een sleutel van de NVD
  (instelling `nvdApiKey`) gaat het sneller. Vraag Robbert om die sleutel als hij er niet is; zet
  hem nooit in de repository.
- Een lek van het niveau hoog of kritiek houdt de merge tegen. Verhoog de afhankelijkheid, of meld
  aan Robbert waarom dat niet kan.

## 3. Welke versies kunnen omhoog

```bash
mvn versions:display-parent-updates
```

```bash
mvn versions:display-dependency-updates
```

```bash
mvn versions:display-plugin-updates
```

- Verhoog kleine en tussentijdse versies, draai alle tests, en neem ze mee in de branch.
- Neem geen voorlopige versies (alpha, beta, RC, milestone).
- Verhoog een hoofdversie van een andere bibliotheek alleen als de tests groen blijven en de
  wijziging klein is; meld het anders.

## 4. Spring

De code gebruikt altijd de laatste uitgebrachte versie van Spring Boot (de `parent` in de
`pom.xml`) en van Spring Modulith.

- Een nieuwe kleine of tussentijdse versie: verhogen, tests draaien, meenemen.
- **Een nieuwe hoofdversie: niet verhogen.** Meld aan Robbert in deze sessie dat er een hoofdversie
  is, sinds wanneer, en wat de overstap raakt (de aantekeningen bij de uitgave noemen wat er
  verandert). Hij beslist wanneer de overstap komt.

## 5. Het verslag

Meld: de gevonden punten bij stap 1, de lekken bij stap 2, welke versies zijn verhoogd, en of er
een hoofdversie van Spring klaarstaat.
