# 10. Zoeken met AI

Het zoeken met AI loopt nu via de Agent Runtime op het cluster thuis, op een persoonlijk
abonnement. Die Agent Runtime vervalt hier, net als de rest van het cluster.

Besloten (11 december 2026): de HKH neemt een abonnement op Claude. Dat wordt op de Windows-server
gewoon gebruikt, en `hkh-server` roept de AI aan via Claude Code, in een eigen container op
dezelfde server.

## Eén account voor Windows en de container

De container van de AI gebruikt hetzelfde account als Claude op Windows. Zo werkt het:

1. Op Windows logt iemand met de browser in bij Claude, met het abonnement van de HKH.
2. Daar wordt één keer een langlopende code aangemaakt (`claude setup-token`). Dat is een inlog van
   het abonnement zelf, geen sleutel waarbij per vraag wordt betaald.
3. De container van de AI krijgt die code als instelling. In de container hoeft niemand in te
   loggen.

Dit is dezelfde werkwijze als in de Agent Runtime, waar elke vraag ook in een container op een
abonnement draait.

Wat daarbij hoort:

- **De code staat alleen in de container van de AI**, als geheim op de server. Niet in de
  repository en niet in de container van `hkh-server`.
- **De code verloopt.** Hij moet af en toe worden vernieuwd. Het beheer toont een waarschuwing als
  de AI niet meer kan inloggen.
- **Eén account is ook één limiet.** Vragen van bezoekers van de site tellen mee voor wat de mensen
  bij de HKH zelf met Claude kunnen doen, en omgekeerd. De grenzen aan het aantal vragen zijn daarvoor de rem
  (zie Grenzen en modellen, verderop).

Dit wordt eerst geprobeerd op een willekeurige Windows-computer ([hoofdstuk 4](04-windows-server.md)).

## Hoe het in elkaar zit

- **De AI krijgt een eigen container.** Daarin draait het AI-programma met een klein
  uitvoerprogramma eromheen, dat opdrachten van `hkh-server` aanneemt. Zo kan de AI niet bij de
  database of de wachtwoorden van `hkh-server`. De Agent Runtime houdt die scheiding ook aan.
- **`hkh-server` start zelf geen containers.** Dat zou toegang tot Podman zelf vragen, en daarmee
  tot alle andere containers.
- **De module `aisearch`** praat nu met de Agent Runtime: een opdracht aanmaken, de voortgang
  volgen, het resultaat ophalen, bijlagen meesturen, afbreken (`AgentRuntimeClient`). Die ene klasse
  gaat praten met de container van de AI. De rest van de module (vragen, antwoorden, delen,
  exporteren) verandert niet.
- **Wat de Agent Runtime nu regelt**, doet `hkh-server` straks zelf: een wachtrij met een grens aan
  het aantal vragen tegelijk, een tijdslimiet per vraag, afbreken, en de voortgang die de bezoeker
  te zien krijgt.
- **De AI kan geen opdrachten uitvoeren en geen bestanden lezen.** Hij krijgt alleen de
  gereedschappen om in het archief te zoeken en het antwoord in te leveren. De inlog van het
  abonnement staat wel in de container, maar de AI kan er niet bij. Een bezoeker kan hem dus niet
  vragen die te tonen. De server kijkt elk antwoord ook nog na op iets dat op een sleutel lijkt.
- **De AI mag alleen zoeken in het archief via `hkh-server`** ([bijlage A2](bijlage-a-adressen.md)). De container van de AI
  kan verder alleen bij de aanbieder van de AI.
- **In de container draait het programma `hkh-ai`.** Dat neemt opdrachten aan van `hkh-server`,
  verdeelt ze in stappen en start per stap Claude Code. Zijn API staat in
  [hoofdstuk 15](15-ontwerp-van-de-api.md).
- **Test en productie hebben elk een eigen container van de AI**, en delen het abonnement. Een
  nieuwe versie van het AI-programma wordt zo eerst op test geprobeerd. De limiet van het
  abonnement is wel gezamenlijk: test krijgt daarom een lagere grens voor het aantal vragen
  tegelijk, zodat proberen op test het zoeken op productie niet stillegt.
- **Samenvattingen worden één keer gemaakt.** De AI van productie maakt 's nachts de samenvattingen
  en trefwoorden van nieuwe lange stukken. Test neemt ze over en maakt ze niet opnieuw, tenzij de
  beheerder test omzet om juist dat te proberen ([hoofdstuk 5](05-hkh-server.md)).

## Een vraag in stappen

Een vraag is niet één aanroep van één model. `hkh-ai` verdeelt haar in vaste stappen, en elke stap
kan een ander model gebruiken:

| Stap | Wat er gebeurt |
|---|---|
| zoeken | het model bepaalt wat er in het archief wordt opgezocht, leest de stukken en legt vast wat het vond |
| het korte antwoord | een antwoord van een paar zinnen, uit wat er is gevonden |
| de opzet | de indeling van het uitgebreide antwoord: welke hoofdstukken, met welke bronnen |
| de hoofdstukken | elk hoofdstuk apart geschreven, meerdere tegelijk |
| het geheel | een model maakt van de losse hoofdstukken één document: zonder herhalingen, met overgangen, een inleiding en een slot |

Wat daarbij hoort:

- **`hkh-ai` bepaalt de stappen, niet de AI zelf.** De volgorde ligt vast in het programma. Daardoor
  zijn de kosten voorspelbaar, is per stap een model te kiezen, en werkt het hetzelfde met een ander
  harnas.
- **De bezoeker krijgt eerst het korte antwoord**, meestal binnen een halve minuut, en kan lezen
  terwijl de rest wordt geschreven.
- **Er komt altijd een uitgebreid antwoord**, tenzij de bezoeker de vraag stopt. Stopt hij na het
  korte antwoord, dan blijft dat staan.
- **De bezoeker ziet wat er gebeurt**: de fase (zoeken, schrijven), een zin in gewone woorden, en bij
  de hoofdstukken een lijst met per hoofdstuk of het wacht, loopt of klaar is.
- **De bronnen worden per deel gecontroleerd.** De server kijkt bij het korte antwoord en bij het
  document na of elke bron een stuk is dat de AI mocht zien.

**Te onderzoeken: werkt schrijven in hoofdstukken?** Losse hoofdstukken kunnen elkaar herhalen of
elkaar tegenspreken; de stap "het geheel" moet dat herstellen, en kost zelf ook tokens. Of dat een
beter antwoord geeft dan één model dat het hele document schrijft, is niet bekend. Daarom is het
een instelling: in één keer, of in hoofdstukken. Met de proefvragen zijn de twee naast elkaar te
leggen, op kwaliteit, duur en verbruik.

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
| harde bodem per dag | 400 | de vraagbaak gaat voor bezoekers dicht tot middernacht |

- **De dag van een bezoeker begint bij zijn eerste vraag** en duurt 24 uur, zoals bij de limieten
  van Claude zelf. De grenzen voor alle vragen samen lopen per kalenderdag en per week.
- **Wie is ingelogd, wordt geteld per account**; anders per internetadres.
- **De set wordt vooraf bepaald** en bij de vraag vastgelegd, met de reden. Een vraag wisselt
  onderweg niet van set.
- **De bezoeker ziet het.** Bij een antwoord met de zuinige set staat dat erbij, met vanaf wanneer
  de gewone modellen weer gelden.
- **Medewerkers worden door de grens voor alle vragen niet afgeschaald**; hun vragen tellen wel mee.
- De getallen zijn voorbeelden. Ze worden gekozen na de meting.

## Wat de AI kost

De HKH betaalt een vast bedrag per maand voor het abonnement. Een vraag kost dus geen geld per
stuk; ze verbruikt een deel van de limiet van het abonnement.

Om dat verbruik te kunnen zien, meldt `hkh-ai` na elke opdracht hoeveel tokens er zijn gebruikt en
wat dat tegen de losse prijs per token zou hebben gekost. Het technische beheer toont dat, ook voor
wie alleen het recht Statistieken heeft:

- per vraag, in de lijst van gestelde vragen;
- per dag en per maand, gesplitst naar vragen van bezoekers, samenvattingen van nieuwe stukken en
  proefvragen;
- het totaal van deze maand, om naast de prijs van het abonnement te leggen.

Het verbruik wordt vastgelegd per stap: één regel voor het zoeken, één voor het korte antwoord, één
per hoofdstuk, enzovoort, met een totaal per vraag. Per stap staat erbij waarmee hij is gedaan en
wat hij technisch heeft gekost:

| Wat | Voorbeeld |
|---|---|
| het harnas en de versie | `claude-code` 2.4.1 |
| de aanbieder | `anthropic` (het abonnement), of bijvoorbeeld `openrouter` |
| de stap en het model | bijvoorbeeld hoofdstuk 2, met de precieze naam van het model |
| tokens naar het model | apart: nieuw, uit de tussenopslag gelezen, en in de tussenopslag gezet |
| tokens van het model | het totaal, en hoeveel daarvan nadenken was |
| aanroepen | hoe vaak het model is aangeroepen, en hoe vaak een gereedschap is gebruikt |
| tijd | hoe lang de stap wachtte op een vrije plek, hoe lang hij liep, en hoeveel daarvan wachten op het model was |
| geheugen | het hoogste geheugen van het programma van die stap |
| het bedrag | in dollars, met erbij of het is uitgerekend door het harnas of werkelijk in rekening gebracht |

Het overzicht is ook te splitsen naar model, naar soort stap en naar set. Zo is te zien welk deel
van een antwoord het duurst is, en wat schrijven in hoofdstukken kost. Draait op test een andere
opstelling dan op productie, dan zijn de twee naast elkaar te leggen.

**Het harnas en de aanbieder zijn te vervangen.** `hkh-server` weet niet welk harnas er draait: het
geeft een opdracht en krijgt het verbruik terug in vaste velden. Een ander harnas, of een andere
aanbieder zoals OpenRouter, is een andere versie van `hkh-ai`. Die kan eerst op test draaien.

Het bedrag is een maat voor het verbruik, geen rekening. Het laat zien welke vragen duur zijn, wat
de samenvattingen van een nacht kosten, en of het abonnement goedkoper is dan betalen per vraag.

## Hoeveel tegelijk

Er zijn twee grenzen, en bij elk hoort een wachtrij:

| Grens | Wat wacht er | Waar |
|---|---|---|
| hoeveel vragen tegelijk in behandeling | een nieuwe vraag; de bezoeker ziet hoeveel vragen er voor zijn | `hkh-server` |
| hoeveel stappen tegelijk, over alle vragen samen | een stap, bijvoorbeeld een hoofdstuk | `hkh-ai` |

De tweede is de grens die het geheugen en de limiet beschermt: elke lopende stap is een eigen
AI-programma, en een vraag met zes hoofdstukken is op dat moment zes programma's. In de wachtrij
van stappen gaan zoeken en het korte antwoord voor op hoofdstukken, zodat een nieuwe bezoeker snel
zijn korte antwoord heeft. Welke waarde de grens krijgt, wordt bepaald na de meting.

Beide grenzen zijn instellingen. De beheerder wijzigt ze in het technische beheer, onder Zoeken met
AI; herstarten is niet nodig.

| | |
|---|---|
| Standaard | 10 vragen tegelijk |
| In te stellen | van 1 tot 30 |
| Komt er een vraag bij terwijl het vol is | die wacht op haar beurt; de bezoeker ziet dat het druk is en hoeveel vragen er voor zijn |
| Langste duur van één vraag | 10 minuten (ook een instelling); daarna wordt ze afgebroken |
| Terugkijken | het beheer toont per uur of per dag hoeveel er tegelijk liep, hoe lang de wachtrij was en hoe lang mensen wachtten |

Twee dingen begrenzen het aantal:

- **Geheugen en processor van de server.** Elke lopende stap is een eigen AI-programma in de
  container van de AI.
- **De limiet van het abonnement.** Alle vragen delen die. Veel vragen tegelijk maken haar sneller
  op, en dan ligt de AI stil voor iedereen tot de teller weer op nul gaat.

**Eerst meten.** De tien is een keuze zonder meting. Voordat de server wordt gekocht, wordt gemeten
wat een vraag kost, op de computer van de ontwikkelaar, met de container van de AI zoals hij straks
draait:

1. dezelfde reeks proefvragen stellen met 1, 5, 10, 20 en 30 stappen tegelijk, in één keer geschreven
   en in hoofdstukken;
2. per reeks noteren: het geheugen en de processor van de container op het drukste moment, hoe lang
   een vraag duurde, en hoeveel procent van de limiet van het abonnement de reeks kostte;
3. daaruit volgt hoeveel geheugen één lopende stap vraagt, en bij welk aantal de vragen merkbaar
   trager worden.

De uitkomst komt in deze tabel, en bepaalt de standaard en of 32 GB genoeg is.

| Tegelijk | Geheugen op het drukste moment | Processor | Duur per vraag | Van de limiet |
|---|---|---|---|---|
| 1 | nog te meten | | | |
| 5 | | | | |
| 10 | | | | |
| 20 | | | | |
| 30 | | | | |

Het gewone zoeken in het archief heeft geen AI nodig en blijft ook werken als de AI niet
beschikbaar is.

Uit te zoeken: welke vorm van het abonnement, of de voorwaarden gebruik door bezoekers van een
website toestaan, en hoe lang de code geldig blijft.

---

[Terug naar het overzicht](README.md)
