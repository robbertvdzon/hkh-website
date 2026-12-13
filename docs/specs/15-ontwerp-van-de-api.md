# 15. Ontwerp van de API

Dit is het ontwerp van de nieuwe API's van `hkh-server`. Het is nieuw opgezet en hoeft niet te
passen op het proefmodel. [Bijlage A](bijlage-a-adressen.md) is alleen gebruikt als lijst van wat
de server moet kunnen.

Het is een ontwerp: er is nog niets van gebouwd.

## Waar het ontwerp staat

**Openen:** [api/index.html](../api/index.html) in een browser. Dat is het ontwerp zelf; dit hoofdstuk
is alleen de inleiding erop. De pagina staat op zichzelf: wie haar leest, hoeft de rest van het
voorstel er niet bij te hebben.

Wat erin staat:

- **Overzicht:** de zeven API's, met wat elke API doet en niet doet.
- **Per API "Hoe het werkt":** de begrippen en de gang van zaken, met de adressen als stappen.
  Bijvoorbeeld: opslaan, klaarzetten en publiceren; of inschrijven, de wachtlijst en afmelden.
- **Per adres:** wat het doet en welke regels gelden, de toegang, elke variabele in het adres (wat
  het is en waar je het vandaan haalt), elk veld van de payload en van het antwoord, en de
  antwoordcodes.
- **Per adres, ingeklapt:** wat er in de server gebeurt. Welke gegevens hij leest en schrijft, wat
  hij in gang zet, en wat er gebeurt als het misgaat.
- **Begrippen:** de woorden die steeds terugkomen.
- **Afspraken:** wat voor alle adressen geldt, zoals de vorm van een fout.
- **Gegevens en taken:** wat de server bewaart, wat vanzelf gaat, hoe lang iets bewaard blijft, en
  welke e-mail hij verstuurt. Dit is het uitgangspunt voor het schema van de database.
- **Alle adressen** op één bladzijde, en een zoekveld.

**Wat nog bevestigd moet worden** staat apart, in
[api/besluiten-bij-de-api.md](../api/besluiten-bij-de-api.md). Om het ontwerp volledig te kunnen
uitschrijven, zijn daar keuzes gemaakt die nog niet zijn genomen.

## De hoofdregel: één API, één soort aanroeper

`hkh-server` heeft zeven API's. Elke API heeft een eigen begin van het adres, en bij elke API hoort
precies één soort aanroeper met één regel voor toegang.

![De zeven API's van hkh-server en wie ze aanroept](afbeeldingen/api.svg)

| API | Adres begint met | Wie roept aan | Toegang | Adressen |
|---|---|---|---|---|
| Inloggen | `/v1/auth` | de site en het beheer | geen; hier krijg je de inlog | 4 |
| Publiek | `/v1/public` | de site, voor elke bezoeker | geen inlog | 21 |
| Account | `/v1/account` | de site, voor een ingelogde bezoeker | inlog; alleen eigen gegevens | 10 |
| Redactie | `/v1/editorial` | het functionele beheer | inlog als redacteur, met rechten per onderdeel | 44 |
| Techniek | `/v1/technical` | het technische beheer | inlog als beheerder | 56 |
| Workflow | `/v1/workflow` | het programma hkh-workflow | eigen sleutel van het programma | 9 |
| Intern | `/v1/internal` | de bijwerker, binnen de server | alleen binnen de server; van buiten niet bereikbaar | 1 |

Samen 145 adressen. Inloggen is geen API met een eigen aanroeper, maar het gedeelde onderdeel dat
de andere gebruiken.

Wat dit oplevert:

- **De toegang is aan het adres te zien.** De beveiliging is één regel per API, niet een regel per
  adres. Een vergeten controle op één adres kan daardoor niet voorkomen.
- **Een API kan niet buiten zijn gebied.** Wat `/v1/public` teruggeeft, bevat nooit
  persoonsgegevens van een ander en nooit iets dat niet gepubliceerd is, wat er ook wordt gevraagd.
- **De tunnel kan een API afsluiten.** `/v1/internal` wordt door de tunnel niet doorgegeven.
- **Elk scherm gebruikt één API.** De site gebruikt `public` en `account`, het functionele beheer
  `editorial`, het technische beheer `technical`. Alleen inloggen delen ze.

Dezelfde gegevens komen daardoor soms in twee API's voor. Een activiteit is in `public` alleen de
vrije plaatsen, en in `editorial` het hele ding met de deelnemerslijst. Dat is zo bedoeld: elke API
laat zien wat zijn aanroeper mag zien, en niets meer.

## Wat geen deel van deze API's is

- **Afbeeldingen en pdf's van het archief.** Die haalt de browser rechtstreeks van de hosting. De
  API geeft alleen het adres.
- **De site zelf.** Pagina's, nieuws en agenda zijn bestanden op de hosting.
- **De ingang van de bijwerker.** `hkh-server` roept de bijwerker aan, binnen de server: "werk deze
  container bij". Dat is een aanroep de andere kant op. Ze wordt bij het bouwen van de bijwerker
  vastgelegd.

## Zoeken met AI heeft geen eigen API

Het zoeken met AI is een onderdeel van `hkh-server` ([hoofdstuk 10](10-zoeken-met-ai.md)). Er is
geen aparte container en dus ook geen API tussen de server en de AI. De Interne API is daardoor
klein: alleen de bijwerker gebruikt haar nog, om logregels te melden. Hoe een vraag in stappen
loopt, staat op de pagina van de API bij Techniek, onder "Hoe het werkt".

### Doorvragen binnen een gesprek

De Publieke API en de Account-API gebruiken dezelfde velden. Bij een vervolgvraag stuurt de
site met `POST …/conversations/{id}/questions` de tekst, `requestId` en `followUpTo` mee.
Dat laatste is het nummer van het gekozen antwoord of de verdieping binnen dit gesprek.
De server haalt de tekst zelf op, controleert de leesrechten en bewaart de koppeling.
De suggesties staan in `answer.suggestions` of `deepening.suggestions`. De knop voor een
verdieping gebruikt apart `POST …/questions/{question}/deepening` en een eigen teller.

## Wat ten opzichte van het proefmodel is weggelaten

| Weggelaten | Waarom |
|---|---|
| Dossiers en artikelen | vervalt; staat geparkeerd |
| Proeven met veel vragen tegelijk | gemaakt voor de Agent Runtime op het cluster |
| Testgegevens voor proefomgevingen van het cluster | er is geen cluster meer |
| Bijsturen tijdens een vraag, een antwoord laten uitbreiden, er een artikel van maken | niet nodig voor een eerste versie |
| Onderzoeken van medewerkers door het hele archief | niet nodig voor een eerste versie |

Een antwoord als pdf downloaden is wel overgenomen.

## Hoe de pagina wordt gemaakt

De pagina is één bestand dat zonder server opent. Ze wordt samengesteld uit de bestanden in
`api/bron/`:

| Bestand | Wat erin staat |
|---|---|
| `00-basis.js` | de voorbeelden, de variabelen in adressen, en de uitleg per veld |
| `10-auth.js` tot en met `60-workflow-internal.js` | de zeven API's: per adres de uitleg, de payload, het antwoord en de codes |
| `70-algemeen.js` | afspraken, begrippen, tabellen, taken, bewaartermijnen, e-mail |
| `80-uitleg.js`, `weergave.js`, `stijl.css`, `pagina.html` | de code die het toont |

Na een wijziging:

```bash
node docs/api/bron/controle.js
```

```bash
python3 docs/api/bouw.py
```

De controle meldt wat ontbreekt: een adres zonder uitleg, een veld zonder omschrijving, een
variabele in een adres die niet is beschreven, een ontbrekende antwoordcode, of een tabel die wordt
genoemd maar niet in het overzicht staat.

---

[Terug naar het overzicht](README.md)
