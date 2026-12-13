# 10. Zoeken met AI

Het zoeken met AI loopt nu via de Agent Runtime op het cluster thuis, op een persoonlijk
abonnement. Die Agent Runtime vervalt hier, net als de rest van het cluster.

Besloten (13 december 2026): het zoeken met AI wordt een onderdeel van `hkh-server` zelf. De
modellen worden afgenomen bij OpenRouter en per aanroep betaald. Er komt geen aparte container voor
de AI en geen abonnement.

Dit vervangt het besluit van 11 december (Claude Code op een abonnement, in een eigen container).
De proeven met een eigen opzet via OpenRouter (het proefproject `ai-test`) zijn sneller en
kosten alleen wat er wordt gebruikt.

## Waarom geen aparte container meer

De aparte container was nodig voor Claude Code: een programma met algemene gereedschappen, dat per
vraag als eigen proces draait. Met een eigen opzet vervalt elk van de redenen:

| Reden voor de container | Nu |
|---|---|
| Een programma dat opdrachten kan uitvoeren en bestanden kan lezen, hoort niet naast de wachtwoorden | Er is geen zo'n programma meer. Een model krijgt tekst en geeft tekst terug. |
| Elke lopende vraag is een eigen proces dat veel geheugen vraagt | Een aanroep van een model is een gewone uitgaande aanroep. |
| Het AI-programma krijgt vaak nieuwe versies | Het is eigen code, die met `hkh-server` meegaat. |

Het archief hoeft daardoor ook niet meer via een interne API aan de AI te worden aangeboden:
`hkh-server` zoekt zelf, in zijn eigen database.

## Hoe het in elkaar zit

- **De module `aisearch` in `hkh-server`** doet het hele werk: de wachtrij, de stappen, het zoeken in het
  archief, de aanroepen van de modellen, en het vastleggen van het verbruik.
- **Een model heeft geen gereedschappen.** Het kan niet zoeken, niets opvragen en niets uitvoeren.
  Het krijgt de vraag, het eerdere gesprek en de fragmenten die de server heeft gekozen.
- **De server zoekt zelf.** Een model stelt hooguit zoektermen voor; het zoeken en het kiezen van de
  fragmenten doet de code.
- **De aanroep van de aanbieder zit achter één interface.** Een andere aanbieder is een andere
  klasse; de rest verandert niet.
- **Test en productie hebben elk een eigen sleutel** bij de aanbieder, met een eigen limiet. Proberen
  op test kan het tegoed van productie niet opmaken.
- **Samenvattingen worden één keer gemaakt.** Productie maakt 's nachts de samenvattingen en
  trefwoorden van nieuwe lange stukken. Test neemt ze over en maakt ze niet opnieuw, tenzij de
  beheerder test omzet om juist dat te proberen ([hoofdstuk 5](05-hkh-server.md)).

## Een vraag in stappen

Een vraag is niet één aanroep van één model. De server verdeelt haar in vaste stappen, en elke stap
kan een ander model gebruiken:

| Stap | Wat er gebeurt |
|---|---|
| het zoekplan | een model bepaalt de zoektermen; de server zoekt en kiest de fragmenten, zo nodig in een tweede ronde |
| het korte antwoord | een antwoord van een paar zinnen, uit de beste fragmenten |
| de opzet | de indeling van het uitgebreide antwoord: welke hoofdstukken, met welke bronnen |
| de hoofdstukken | elk hoofdstuk apart geschreven, meerdere tegelijk |
| het geheel | een model maakt van de losse hoofdstukken één document: zonder herhalingen, met overgangen, een inleiding en een slot |

Wat daarbij hoort:

- **De code bepaalt de stappen, niet een model.** De volgorde ligt vast. Daardoor zijn de kosten
  voorspelbaar en is per stap een model te kiezen.
- **De bezoeker krijgt eerst het korte antwoord** en kan lezen terwijl de rest wordt geschreven.
- **Er komt altijd een uitgebreid antwoord**, tenzij de bezoeker de vraag stopt. Stopt hij na het
  korte antwoord, dan blijft dat staan.
- **De bezoeker ziet wat er gebeurt**: de fase (zoeken, schrijven), een zin in gewone woorden, en bij
  de hoofdstukken een lijst met per hoofdstuk of het wacht, loopt of klaar is.
- **De server deelt de bronnummers uit.** Een model kan alleen verwijzen naar een fragment dat het
  heeft gekregen.

**Te onderzoeken: werkt schrijven in hoofdstukken?** Losse hoofdstukken kunnen elkaar herhalen of
elkaar tegenspreken; de stap "het geheel" moet dat herstellen, en kost zelf ook geld. Of dat een
beter antwoord geeft dan één model dat het hele document schrijft, is niet bekend. Daarom is het
een instelling: in één keer, of in hoofdstukken. Met de proefvragen zijn de twee naast elkaar te
leggen, op kwaliteit, duur en kosten. Ook welke stappen er precies zijn, kan door de proeven nog
veranderen.

## Wat er overblijft aan risico

Zonder gereedschappen kan een bezoeker de AI niets laten doen. Vier dingen blijven aandacht vragen:

- **Wat er naar een model gaat.** De regel voor stukken die niet openbaar zijn, staat op één plek in
  de code: waar de fragmenten worden gekozen. Een niet-gepubliceerd stuk komt daar niet doorheen;
  voor nummers van Heemskring die nog niet vrij zijn, geldt de instelling van de beheerder, en voor
  een medewerker de ruimere regel. Wat een model niet krijgt, kan het ook niet aanhalen.
- **De teksten verlaten de server.** Ze gaan naar OpenRouter en naar het bedrijf dat het model
  draait. In de lijst van toegestane modellen staan daarom alleen modellen van bedrijven die de
  teksten niet bewaren om op te trainen; dat wordt ook bij OpenRouter zelf zo ingesteld.
- **De sleutel is geld.** Hij staat in het instellingenbestand op de server, niet in de repository.
  Bij OpenRouter staat op de sleutel een limiet in geld. Dat is de laatste rem, ook bij een fout in
  de eigen grenzen.
- **Een fout in de AI-code raakt `hkh-server`.** Daarom heeft elke aanroep een tijdslimiet en is er
  een grens aan het aantal tegelijk.

Een vraag of een stuk waarin iets staat dat op een opdracht lijkt, kan de tekst van een antwoord
beïnvloeden, maar niets laten uitvoeren. Het antwoord wordt als opgemaakte tekst getoond, zonder
HTML.

## Grenzen en modellen

De beheerder stelt in het technische beheer drie sets van modellen in. Elke set kiest per stap een
model:

| Set | Voor wie |
|---|---|
| medewerkers | wie op de lijst van medewerkers staat |
| bezoekers | iedereen anders |
| zuinig | wie over een grens is |

Er wordt per vraag geteld. De grenzen:

| Grens | Voorbeeld | Wat er gebeurt |
|---|---|---|
| per bezoeker per dag | 15 | daarna krijgt die bezoeker de zuinige set |
| per medewerker per dag | geen | een medewerker wordt niet afgeschaald, tenzij hier een getal staat |
| alle vragen per dag | 200 | daarboven krijgen alle bezoekers de zuinige set |
| alle vragen per week | 1.000 | idem |
| harde bodem per dag, in vragen | 400 | de vraagbaak gaat voor bezoekers dicht tot middernacht |
| harde bodem per dag, in geld | 5 dollar | idem |
| limiet op de sleutel, bij OpenRouter | 50 dollar | de aanbieder weigert verdere aanroepen |

- **De dag van een bezoeker begint bij zijn eerste vraag** en duurt 24 uur. De grenzen voor alle
  vragen samen lopen per kalenderdag en per week.
- **Wie is ingelogd, wordt geteld per account**; anders per internetadres.
- **De set wordt vooraf bepaald** en bij de vraag vastgelegd, met de reden. Een vraag wisselt
  onderweg niet van set.
- **De bezoeker ziet het.** Bij een antwoord met de zuinige set staat dat erbij, met vanaf wanneer
  de gewone modellen weer gelden.
- **Medewerkers worden door de grens voor alle vragen niet afgeschaald**; hun vragen tellen wel mee.
- De getallen zijn voorbeelden. Ze worden gekozen na de proeven.

## Wat de AI kost

Er wordt betaald per aanroep: voor de tokens die naar een model gaan en die het schrijft. Na elke
aanroep meldt OpenRouter wat die heeft gekost. De server legt dat vast per stap: één regel voor het
zoekplan, één voor het korte antwoord, één per hoofdstuk, enzovoort, met een totaal per vraag.

Het technische beheer toont dat, ook voor wie alleen het recht Statistieken heeft:

- per vraag, in de lijst van gestelde vragen, met de stappen eronder;
- per dag en per maand, gesplitst naar vragen van bezoekers, samenvattingen van nieuwe stukken en
  proefvragen;
- gesplitst naar model, naar soort stap en naar set, zodat te zien is welk deel van een antwoord
  het duurst is en wat schrijven in hoofdstukken kost;
- het tegoed bij de aanbieder: de limiet op de sleutel en wat er nog over is.

Per stap wordt vastgelegd:

| Wat | Voorbeeld |
|---|---|
| de stap en het model | bijvoorbeeld hoofdstuk 2, met de precieze naam van het model |
| wie het draaide | het bedrijf achter OpenRouter dat het model heeft gedraaid |
| tokens naar het model | apart: nieuw, uit de tussenopslag gelezen, en in de tussenopslag gezet |
| tokens van het model | het totaal, en hoeveel daarvan nadenken was |
| tijd | hoe lang de stap wachtte op een vrije plek, hoe lang hij liep, en na hoeveel seconden de eerste tekst kwam |
| het bedrag | in dollars, zoals de aanbieder het in rekening brengt |

Wat een vraag gemiddeld kost, volgt uit de proeven.

## Hoeveel tegelijk

Er zijn twee grenzen, en bij elk hoort een wachtrij. Beide staan in `hkh-server`.

| Grens | Wat wacht er |
|---|---|
| hoeveel vragen tegelijk in behandeling | een nieuwe vraag; de bezoeker ziet hoeveel vragen er voor zijn |
| hoeveel aanroepen van modellen tegelijk, over alle vragen samen | een stap, bijvoorbeeld een hoofdstuk |

In de wachtrij van stappen gaan het zoekplan en het korte antwoord voor op hoofdstukken, zodat een
nieuwe bezoeker snel zijn korte antwoord heeft. Beide grenzen zijn instellingen in het technische
beheer; herstarten is niet nodig.

Wat het aantal begrenst:

- **Geld.** Veel tegelijk is veel uitgeven in korte tijd.
- **De limieten van de aanbieder**: hoeveel aanroepen per minuut een sleutel mag doen.
- **Geheugen**, naar verwachting nauwelijks. Een aanroep is tekst heen en tekst terug; ook met een
  grote hoeveelheid fragmenten is dat weinig naast wat de server heeft.

**Eerst meten.** De verwachting over het geheugen is een schatting. Voor de waarde van de grens
wordt gemeten, met `hkh-server` zoals hij straks draait:

1. dezelfde reeks proefvragen stellen met 1, 5, 10, 20 en 30 aanroepen tegelijk;
2. per reeks noteren: het geheugen van `hkh-server` op het drukste moment, hoe lang een vraag
   duurde, wat de reeks kostte, en of de aanbieder aanroepen weigerde;
3. daaruit volgt de waarde van de grens, en of de site merkbaar trager wordt terwijl de AI werkt.

| Tegelijk | Geheugen op het drukste moment | Duur per vraag | Kosten | Geweigerd |
|---|---|---|---|---|
| 1 | nog te meten | | | |
| 5 | | | | |
| 10 | | | | |
| 20 | | | | |
| 30 | | | | |

Het gewone zoeken in het archief heeft geen AI nodig en blijft ook werken als de AI niet
beschikbaar is.

## Als het misgaat

- **De aanbieder geeft een fout of antwoordt niet:** de server probeert de stap één keer opnieuw.
- **Eén hoofdstuk mislukt twee keer:** het geheel wordt gemaakt zonder dat hoofdstuk.
- **Er gaat iets mis na het korte antwoord:** het korte antwoord blijft staan; de bezoeker ziet dat
  het uitgebreide antwoord niet is gelukt.
- **Het tegoed is op, of de sleutel werkt niet:** de vraagbaak gaat dicht met een uitleg, en het
  beheer toont een waarschuwing.
- **`hkh-server` herstart:** vragen zonder kort antwoord gaan terug in de wachtrij; bij vragen met
  een kort antwoord is alleen het uitgebreide antwoord mislukt.

Uit te zoeken: de voorwaarden van OpenRouter en van de bedrijven erachter voor teksten die niet
openbaar zijn; welke modellen per stap het beste werken; en hoe de HKH het tegoed betaalt en
aanvult. Wil de HKH daarnaast zelf Claude gebruiken op Windows, dan staat dat los van de site.

---

[Terug naar het overzicht](README.md)
