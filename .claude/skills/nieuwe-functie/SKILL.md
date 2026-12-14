---
name: nieuwe-functie
description: De werkwijze bij het bouwen van een nieuwe functie of een wijziging van gedrag in hkh-website. Gebruik deze skill aan het begin van elk stuk werk aan de code: eerst het ontwerp en de ADR's lezen, de juiste module kiezen, de regels voor modules, DTO's en tabellen volgen, en een botsing met een bestaande functie melden aan Robbert in plaats van zelf te kiezen.
---

# Een nieuwe functie bouwen

## 1. Eerst lezen

- `docs/modules/index.html` (de bron: `docs/modules/bron/modules.js`): welke module doet wat, en
  wie mag wie aanroepen.
- `docs/adr/index.html`: de besluiten over de opbouw. Ze gelden voor alle code.
- Het deel van `docs/api/` en het hoofdstuk in `docs/specs/` waar de functie over gaat.

## 2. Botst het?

Leg de functie naast wat er al is. Botst ze met een bestaande functie, met een ADR of met een
besluit in `docs/api/besluiten-bij-de-api.html`, bouw dan niet door op een eigen keuze. Meld aan
Robbert in deze sessie wat er botst en welke mogelijkheden er zijn, en wacht op zijn antwoord.

## 3. De regels bij het bouwen

- **De juiste module.** Een module heeft één onderwerp. Past de functie in geen enkele, stel dan
  een nieuwe module voor, met wat hij aanbiedt en van wie hij afhangt.
- **Eén verantwoordelijkheid per klasse.** Een controller vertaalt; een dienst bevat de regels; een
  opslagklasse kent de tabel.
- **DTO's op elke grens.** Een rij uit de database komt de module niet uit.
- **Eigen tabellen.** Een module leest en schrijft alleen zijn eigen tabellen. Heeft hij iets van
  een ander nodig, dan via de interface van die module.
- **Geen kringen.** Wijst een afhankelijkheid de verkeerde kant op, gebruik dan een gebeurtenis of
  een interface die de andere module invult.
- **Toegang.** Elk adres controleert inlog en recht via `auth`.
- **Geen npm en geen JavaScript-bibliotheken.**

## 4. Samen met de code

- tests voor de regels van de functie;
- de documentatie, in dezelfde branch (skill `specs-bijwerken`);
- een ADR als er een keuze over de opbouw is gemaakt.

## 5. Voor het mergen

Gebruik de skill `voor-het-mergen`.
