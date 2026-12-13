# 10. Zoeken met AI

Het zoeken met AI loopt nu via de Agent Runtime op het cluster thuis, op een persoonlijk
abonnement. Die Agent Runtime vervalt hier, net als de rest van het cluster.

Besloten (13 december 2026): het zoeken met AI wordt een onderdeel van `hkh-server` zelf. De
modellen worden afgenomen bij OpenRouter en per aanroep betaald. Er komt geen aparte container voor
de AI en geen abonnement.

Dit vervangt het besluit van 11 december (Claude Code op een abonnement, in een eigen container).
De proeven met een eigen opzet via OpenRouter (het proefproject `ai-test`, het Zoeklab) zijn veel
sneller en kosten alleen wat er wordt gebruikt. De bevindingen en het plan staan in
`ai-test/HKH-archiefonderzoek.md` (13 december 2026); dit hoofdstuk neemt ze over.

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

## Wat de proeven lieten zien

Drie vragen zijn vergeleken met de huidige site (de bewoners van de Kerklaan, Heemskerk in de
oorlog, de kermis).

| | Huidige site | Nieuwe opzet |
|---|---|---|
| het korte antwoord | na gemiddeld 38 seconden | na gemiddeld 1,6 seconde |
| het artikel | na gemiddeld 338 seconden | concept na 48 seconden, met de controles na 60 |
| kosten per 100 vragen | ongeveer 8 dollar (geschatte waarde van het abonnement) | ongeveer 6 dollar met het gewone profiel |

Wat de proeven verder opleverden:

- **Eén schrijver, geen losse hoofdstukken.** Drie hoofdstukken apart schrijven en samenvoegen was
  ruim drie keer zo duur en trager dan meerdere onderzoekers tegelijk laten lezen en één schrijver
  het artikel laten maken.
- **Eén kort antwoord.** Een tweede, uitgebreidere samenvatting kostte 24 procent meer en kon de
  eerste tegenspreken. Eén zin, en daarna het groeiende artikel, is duidelijker.
- **Betere passages gaan voor meer tekst.** Langere fragmenten gaven niet meer herkenningspunten
  dan korte. Het loont meer om te verbeteren welke passages worden gekozen.
- **De kwaliteit is nog niet aangetoond.** De nieuwe artikelen zijn sneller en goed leesbaar, maar
  missen soms onderwerpen en bevatten feitelijke fouten. In de vergelijking kwamen 20 van de 30
  gekozen onderwerpen terug; dat meet dekking, geen juistheid.

De getallen komen uit een klein aantal metingen op één dag, met een lokale kopie van het openbare
archief. De runs verschillen in bronnen, lengte en modellen.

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

De server verdeelt een vraag in vaste stappen. Elke aanroep van een model is een stap, en elke soort
stap kan een ander model gebruiken.

| Stap | Wat er gebeurt |
|---|---|
| ontvangen | de server controleert de invoer, kiest het profiel, reserveert het geraamde bedrag en zet de vraag in de wachtrij |
| zoeken | de server zoekt zelf op de woorden uit de vraag; daarna starten naast elkaar het korte antwoord, de eerste onderzoeker en het zoekplan, waarin een model extra zoektermen voorstelt |
| verdelen | lange stukken worden in delen geknipt en de passages gerangschikt |
| lezen | meerdere onderzoekers lezen tegelijk en leveren vondsten: een korte bewering met een bronnummer en een letterlijk citaat |
| schrijven | één schrijver maakt van de vondsten het artikel; de tekst verschijnt terwijl hij wordt geschreven |
| controleren | de bronnen en de foto's worden nagelopen; alleen aantoonbare fouten worden verbeterd |
| afronden | de kosten en het resultaat worden vastgelegd, met de versie en de modellen |

Wat daarbij hoort:

- **De code bepaalt de stappen, niet een model.** Een model stelt zoektermen voor; zoeken doet de
  server.
- **Het korte antwoord is één zin met een bron**, van ten hoogste 22 woorden.
- **Er komt altijd een artikel**, tenzij de bezoeker de vraag stopt. Wat er dan staat, blijft staan
  en wordt als onvolledig getoond.
- **De server deelt de bronnummers uit.** Een model kan alleen verwijzen naar een fragment dat het
  heeft gekregen, en een vondst telt alleen als het citaat letterlijk in de passage staat.
- **Het aantal onderzoekers hangt af van het profiel**: één vroege, en daarna ten hoogste acht
  (gewoon), drie (zuinig) of één (gratis). Per vraag werken er ten hoogste vier tegelijk.

## Wat de bezoeker ziet

| Moment | Wat de bezoeker ziet |
|---|---|
| de vraag is gesteld | de vraag blijft bovenaan staan; de kop van het artikel staat er al, zodat duidelijk is dat het onderzoek doorgaat |
| in het kort | één zin met een klikbare bron |
| het archief wordt doorzocht | vondsten met een bronnummer, afwisselend, als voorlopig; de bezoeker kan pauzeren en teruglezen |
| het artikel wordt geschreven | de tekst en de tussenkoppen verschijnen geleidelijk; de lezer wordt niet vanzelf naar het einde verplaatst |
| de bronnen worden gecontroleerd | de lopende stap, het aantal aangehaalde stukken en de verstreken tijd |
| afgerond | onzekerheden bij de passage, de bronnen, opslaan als pdf, het veld voor een vervolgvraag en de aparte knop voor een verdieping |

- **Foto's staan bij de passage waar ze bij horen**, met de titel uit de catalogus, de datering, het
  nummer en een link naar het stuk. Dezelfde foto komt één keer voor. Kan de foto niet worden
  getoond, dan blijven het bijschrift en de link staan. De modellen krijgen alleen de
  beschrijvingen; ze zien de foto's niet.
- **Toegankelijkheid.** Een halve seconde per vondst is voor veel zinnen te kort: de pauzeknop
  blijft, alle vondsten zijn rustig terug te lezen, en een schermlezer kondigt alleen de wisseling
  van fase aan.
- **Bij drukte** ziet de bezoeker de wachtrij, en bij een zuiniger profiel de reden.

## Controle en correctie

Een bronnummer maakt een bewering controleerbaar. Of de bron ook bewijst wat er staat, is de
belangrijkste vraag voor de redactie.

1. **De server controleert de structuur**: bestaat elke verwijzing, hoort elke bron en elke foto bij
   deze vraag. Het concept wordt bewaard voordat er iets aan verandert.
2. **Een model controleert de inhoud**: het vergelijkt de tekst met de aangehaalde passages en let
   op verwisselde personen, jaartallen, plaatsen en oorzaken.
3. **Alleen een aantoonbare fout wordt verbeterd.** De server zoekt de zin letterlijk op, behoudt de
   verwijzingen en controleert het citaat. Een tweede aanroep toetst elk voorstel; alleen wat is
   goedgekeurd, wordt vervangen. Oud, nieuw, reden en bewijs worden bewaard.
4. **Twijfel blijft zichtbaar**, bij de passage.

De controle vangt niet alles: in de proeven bleef een rekenfout in een periode staan na een controle
die niets vond.

## Een vervolgvraag stellen

Onder elk afgerond artikel, ook onder een verdieping, staat ‘Stel een vervolgvraag’.
De lezer kan een eigen vraag typen, een eerder antwoord corrigeren of één onderdeel uitlichten.
Na een artikel over de veiling kan de lezer bijvoorbeeld vragen ‘En wie was de eerste voorzitter?’

- De broncontrole geeft in dezelfde aanroep maximaal drie korte suggesties over onderwerpen
  die nog weinig aan bod kwamen. Ontbreken ze, dan kan de site tussenkoppen gebruiken.
  Een suggestie kiezen vult het veld. De lezer kan de tekst aanpassen vóór het versturen.
- Alleen ‘Vraag verder’ start een nieuw onderzoek. Elke geaccepteerde vervolgvraag telt één
  keer mee voor de gewone dag- en weektellers van het gekozen profiel en het gesprek.
  Een dubbele verzending met dezelfde aanvraagsleutel telt één keer. Teruglezen kost niets.
- De server gebruikt het profiel van de vraag waarop de lezer doorgaat, ook als het gekozen
  artikel een verdieping is. De actuele rechten en budgetgrenzen blijven gelden. Zo nodig
  schakelt de server terug naar een goedkoper profiel. Een vervolgvraag kost geen verdieping.
- Het model voor het korte antwoord maakt de vraag zelfstandig leesbaar met de vorige vraag,
  de eerdere herformulering en maximaal 24.000 tekens van het gekozen artikel. De server
  registreert tijd en kosten van die stap bij de nieuwe vraag. Het eerdere antwoord helpt om
  verwijzingen te begrijpen. Feiten moeten opnieuw blijken uit toegestane archiefstukken.
- De site toont de eigen woorden van de lezer, de herformulering en een link terug naar het
  gekozen antwoord. Daarna volgen de gewone stappen met een kort antwoord, een nieuw
  artikel, eigen bronnen en controle. Ook op dat artikel kan de lezer weer doorvragen.

## Verdieping

Na een afgerond antwoord kan de lezer één keer om een verdieping vragen. De server zoekt opnieuw,
met meer stukken, en een sterker model schrijft een tweede, zelfstandig artikel.

- Het eerste artikel helpt bij het zoeken, maar geldt nooit als bewijs.
- Beide versies blijven bewaard en verwijzen naar elkaar. Teruglezen kost niets.
- Een verdieping kan niet opnieuw worden verdiept.
- In de proeven kostte een verdieping ongeveer 0,34 dollar en ruim een minuut extra.

## Wat er overblijft aan risico

Zonder gereedschappen kan een bezoeker de AI niets laten doen. Vier dingen blijven aandacht vragen:

- **Wat er naar een model gaat.** De regel voor stukken die niet openbaar zijn, staat op één plek in
  de code: waar de fragmenten worden gekozen. Een niet-gepubliceerd stuk komt daar niet doorheen;
  voor nummers van Heemskring die nog niet vrij zijn, geldt de instelling van de beheerder, en voor
  een medewerker de ruimere regel. Wat een model niet krijgt, kan het ook niet aanhalen.
- **De teksten verlaten de server.** Ze gaan naar OpenRouter en naar het bedrijf dat het model
  draait. In de lijst van toegestane modellen staan daarom alleen modellen van bedrijven die de
  teksten niet bewaren om op te trainen; dat wordt ook bij OpenRouter zelf zo ingesteld.
- **Een ruimere selectie mag niet weglekken.** Wat een medewerker mocht zien, mag niet via een
  gedeelde link, een foto, een vondst of een pdf bij een bezoeker komen. De toegang wordt daarom
  opnieuw getoetst bij elke weergave.
- **De sleutel is geld.** Hij staat in het instellingenbestand op de server, niet in de repository.
  Bij OpenRouter staat op de sleutel een limiet in geld. Dat is de laatste rem, ook bij een fout in
  de eigen grenzen.
- **Een fout in de AI-code raakt `hkh-server`.** Daarom heeft elke aanroep een tijdslimiet en is er
  een grens aan het aantal tegelijk.

Een vraag of een stuk waarin iets staat dat op een opdracht lijkt, kan de tekst van een antwoord
beïnvloeden, maar niets laten uitvoeren. Het antwoord wordt als opgemaakte tekst getoond, zonder
HTML.

## Profielen en grenzen

De server kiest per vraag een profiel; de bezoeker kan dat niet. Een profiel bepaalt per soort stap
het model, en hoeveel onderzoekers er werken. De modellen zijn instellingen; bij vervanging worden
de proefvragen opnieuw gedraaid.

| Profiel | Kort antwoord en zoekplan | Onderzoek | Schrijver | Controle en toets |
|---|---|---|---|---|
| gewoon | Muse Ember | Muse Ember | Haiku 5.5 | Gemini 3.8 Flash en Haiku 5.5 |
| zuinig | Muse Ember | Muse Ember | Muse Ember | Haiku 5.5 en Muse Ember |
| gratis | Ember 1.1 Free | Ember 1.1 Free | Ember 1.1 Free | Ember 1.1 Free |
| medewerkers (bij de start uit) | Sonnet 5.5 | Haiku 5.5 | Opus 5.5 | Gemini 4 Neon en Sonnet 5.5 |
| verdieping | Muse Ember (alleen het plan) | Muse Ember | Opus 5.5 | Gemini 3.8 Flash en Haiku 5.5 |

Eén vraag over een sportvereniging, in vier opstellingen (het cijfer is een inschatting van één
antwoord):

| Profiel | Kort | Concept | Totaal | Per 100 vragen | Cijfer |
|---|---|---|---|---|---|
| zuinig | 0,9 s | 10 s | 30 s | 1,69 dollar | 7,0 |
| gewoon | 1,5 s | 33 s | 46 s | 8,12 dollar | 7,8 |
| medewerkers | 1,2 s | 79 s | 131 s | 57,90 dollar | 8,8 |

Het profiel voor medewerkers is ruim zeven keer zo duur als het gewone. Het blijft bij de start
uit; een medewerker krijgt dan dezelfde profielen als een bezoeker. De ruimere regel voor
Heemskring geldt voor een medewerker altijd.

**De grenzen in aantallen**, zoals in de proef:

| Grens | gewoon | zuinig | gratis | verdieping |
|---|---|---|---|---|
| per bezoeker per dag | 3 | 5 | 10 | 3 |
| van iedereen samen, per dag | 70 | | 125 | |
| van iedereen samen, per week | 175 | 350 | | 10 |

Alle vragen en verdiepingen samen: ten hoogste 1.000 per week.

- **Per bezoeker:** eerst drie vragen met het gewone profiel, dan vijf met het zuinige, dan tien met
  het gratis. Daarna is het op voor die dag.
- **Is een profiel voor iedereen op**, dan slaat de server het over en neemt het volgende.
- **Het profiel en de reden worden bij de vraag vastgelegd** en aan de lezer getoond.
- **Wie is ingelogd, wordt geteld per account.** Voor gasten telde de proef per browser; voor de
  echte site moet een regel worden gekozen die de privacy ontziet.
- **De week begint maandag om 00.00 uur.** De dag is in de proef de kalenderdag; of dat zo blijft of
  24 uur vanaf de eerste vraag wordt, is een afspraak die nog gemaakt wordt.

**De grenzen in geld:**

| Grens | Bedrag |
|---|---|
| per week | 25 dollar, met een toeslag van 5,5 procent voor het kopen van tegoed erbij |
| per kalendermaand | 100 euro |
| op de sleutel, bij OpenRouter | een vast bedrag; de aanbieder weigert daarna |

Is een grens in geld bereikt, dan is alleen het gratis profiel nog mogelijk. Eerdere antwoorden en
gewoon zoeken blijven bereikbaar.

Een rekenvoorbeeld voor een drukke week: 175 gewone vragen (13,03 dollar), 350 zuinige (5,93), 465
gratis (0) en 10 verdiepingen (3,44). Dat is 22,41 dollar, en met de toeslag 23,64. Vragen van
medewerkers, samenvattingen van nieuwe stukken en technische proeven zitten daar niet in; daar moet
apart ruimte voor blijven.

Twee dingen om niet op te rekenen: dat de gratis modellen blijven bestaan, en dat de prijzen dalen.
Gratis modellen hebben bij de aanbieder een eigen limiet per dag en per minuut. Valt een gratis
model uit, dan start de server geen betaald model in de plaats.

## Wat de AI kost

Er wordt betaald per aanroep: voor de tokens die naar een model gaan en die het schrijft. Na elke
aanroep meldt OpenRouter wat die heeft gekost. De server legt dat vast per stap: één regel voor het
zoekplan, één voor het korte antwoord, één per onderzoeker, één voor de schrijver, enzovoort, met
een totaal per vraag.

Het geraamde bedrag wordt vooraf gereserveerd, in dezelfde handeling als de controle van de
grenzen. Zo kunnen veel vragen tegelijk een grens niet samen overschrijden. Na afloop komt het
werkelijke bedrag ervoor in de plaats.

Het technische beheer toont dat, ook voor wie alleen het recht Statistieken heeft:

- per vraag, in de lijst van gestelde vragen, met de stappen eronder;
- per dag en per maand, gesplitst naar vragen van bezoekers, samenvattingen van nieuwe stukken en
  proefvragen;
- gesplitst naar model, naar soort stap en naar profiel, zodat te zien is welk deel van een
  antwoord het duurst is;
- wat er deze week en deze maand is uitgegeven, tegenover de grenzen;
- het tegoed bij de aanbieder: de limiet op de sleutel en wat er nog over is.

Per stap wordt vastgelegd:

| Wat | Voorbeeld |
|---|---|
| de stap en het model | bijvoorbeeld een onderzoeker, met de precieze naam van het model |
| wie het draaide | het bedrijf achter OpenRouter dat het model heeft gedraaid |
| tokens naar het model | apart: nieuw, uit de tussenopslag gelezen, en in de tussenopslag gezet |
| tokens van het model | het totaal, en hoeveel daarvan nadenken was |
| tijd | hoe lang de stap wachtte op een vrije plek, hoe lang hij liep, en na hoeveel seconden de eerste tekst kwam |
| het bedrag | in dollars, zoals de aanbieder het in rekening brengt |

De server telt zelf. De werkelijke rekening, met toeslagen en eventuele belasting, staat bij de
aanbieder; de beheerder legt de twee naast elkaar.

## Hoeveel tegelijk

Er zijn twee grenzen, en bij elk hoort een wachtrij. Beide staan in `hkh-server`.

| Grens | Wat wacht er |
|---|---|
| hoeveel vragen tegelijk in behandeling | een nieuwe vraag; de bezoeker ziet hoeveel vragen er voor zijn |
| hoeveel aanroepen van modellen tegelijk, over alle vragen samen | een stap, bijvoorbeeld een onderzoeker |

In de wachtrij van stappen gaat het korte antwoord voor op al het andere, zodat een nieuwe
bezoeker snel zijn eerste zin heeft. Beide grenzen zijn instellingen in het technische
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
- **Eén onderzoeker mislukt twee keer:** de schrijver gaat verder zonder diens vondsten.
- **Er gaat iets mis na het korte antwoord:** het korte antwoord blijft staan; de bezoeker ziet dat
  het artikel niet is gelukt.
- **Het tegoed is op, of de sleutel werkt niet:** de vraagbaak gaat dicht met een uitleg, en het
  beheer toont een waarschuwing.
- **`hkh-server` herstart:** vragen zonder kort antwoord gaan terug in de wachtrij; bij vragen met
  een kort antwoord is alleen het artikel mislukt.

## Voordat de vraagbaak open gaat

| Stap | Wie | Wanneer het klaar is |
|---|---|---|
| afspraken | bestuur en redactie | de budgetten, kalenderdag of 24 uur, het tellen van gasten, beeldrechten, bewaartermijnen en de toegestane aanbieders zijn bevestigd |
| de server | ontwikkeling | de module, de toets op toegang, de opslag en de twee wachtrijen werken; per vraag liggen het profiel en de reden vast, per aanroep het model, de tokens, de tijd en de kosten |
| de site | ontwerp en ontwikkeling | voortgang, pauze, herstel na verversen, bronnen, foto's, stoppen, pdf, doorvragen en verdieping zijn getest |
| de historische toets | redactie | blind vergeleken met de huidige artikelen, op dekking, bewijs en leesbaarheid apart |
| acceptatie | technisch beheer | getest met 1, 5, 10, 20 en 30 aanroepen tegelijk; uitval, herstart, dubbele aanvragen, een bereikte grens en een onbeschikbaar gratis model zijn nagespeeld |
| introductie | HKH | de vraagbaak gaat beheerst aan; de gewone zoekfunctie blijft; na vier weken volgt een evaluatie |

De huidige zoekfunctie blijft beschikbaar tot de nieuwe aanpak is geaccepteerd. De beheerder kan de
AI uitzetten zonder het archief af te sluiten.

Na vier weken liggen op tafel: de aantallen per profiel en per dag, het gebruik van de verdieping,
de redenen van afschalen, de kosten per 100 vragen, de duur van de traagste 5 procent, de
administratie naast de factuur, en een steekproef van de correcties. Dan pas
wordt beslist over ruimere grenzen of het aanzetten van het profiel voor medewerkers.

Uit te zoeken: welke teksten naar welke aanbieders mogen, hoe lang ze daar worden bewaard en of
training is uitgesloten, ook bij de gratis modellen; en hoe de HKH het tegoed betaalt en aanvult.
Wil de HKH daarnaast zelf Claude gebruiken op Windows, dan staat dat los van de site.

---

[Terug naar het overzicht](README.md)
