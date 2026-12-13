# HKH Zoeklab

Start vanuit deze map met JDK 21, Maven en de omgevingsvariabele OPENROUTER_TOKEN.

    bash start.sh

Open http://127.0.0.1:8787/ op dezelfde computer. De server luistert alleen lokaal.
Elke gestarte vraag gebruikt OpenRouter. Direct zoeken en AI-zoekplan gebruiken maximaal
zestien fragmenten voor beide antwoorden. Bij AI-zoekplan krijgt Muse Ember alleen de vraag
om extra zoektermen te bepalen. De drie methodes met vervolgonderzoek sturen ook
bronmateriaal naar de planner en controleur.

De app leest ../lokaal/archief.jsonl. De momentopname staat buiten Git.
Alleen voor een eerste of vernieuwde momentopname van de huidige openbare
HKH-collectie voert de beheerder met bestaande clusterrechten bash archief.sh uit.
Het script controleert de omgeving en leest de catalogus in een read-only transactie.
Herstart de app na vervanging. Het script is bedoeld voor de geïmporteerde openbare
ZCBS-collectie van het proefmodel. De nieuwe server krijgt ook afgeschermde stukken
en vereist daarvoor een aparte publicatiefilter.

## Vervolgonderzoek in de webinterface

Kies Letterlijk, Breed of Gericht. Standaard maken Muse Ember en Claude Haiku 5.5
respectievelijk de korte tekst en het artikel. Beide modellen zijn instelbaar.
Het korte antwoord start tegelijk met de planning na de eerste lokale zoekactie.
Muse Ember maakt maximaal twee vervolgplannen op basis van archiefkaarten. Kotlin
zoekt zelf in de lokale momentopname en deelt vaste bronnummers uit.

- Letterlijk zoekt naar aaneengesloten woordgroepen.
- Breed weegt zeldzame woorden ook als ze los van elkaar staan.
- Gericht gebruikt de brede methode en geeft de eerste 65 treffers voorrang.

Letterlijk en Breed gebruiken maximaal 160 stukken en een richtbudget van 350.000 tekens.
Gericht gebruikt maximaal 96 stukken en circa 138.000 tekens. Grote invoer kan duurder
zijn en de contextlimiet van het gekozen model overschrijden. De snelle tekst gebruikt
maximaal 16 stukken. De bronkolom toont de selectie en fragmenten voor de schrijver.
Gemini 3.8 Flash controleert daarna het concept tegen de aangehaalde stukken. Zie
de correctiestap hieronder. Foto's worden alleen aan de hand van hun
catalogusbeschrijving beoordeeld. De tijden voor artikel en totaal staan apart in
de rapporten en CSV. Oude metingen zonder artikeltijd hebben een lege waarde.

Research.kt voert de proeven zelfstandig in Kotlin uit. Er is geen Python-proces,
Claude-sessie of productiedatabase nodig. De nummering en de bronselectie gelden
voor één onderzoek. Een vervolgvraag start een nieuw onderzoek.

## Experimenten

Search.kt bevat de interface SearchMethod en de registratie methods. Voeg een
implementatie toe aan die map om de methode in het menu en de rapporten te tonen.
Direct zoeken selecteert woorden uit de vraag. AI-zoekplan laat Muse Ember termen
toevoegen. Beide gebruiken dezelfde lokale rangschikking op titel, beschrijving en
documenttekst. Dit is een proef met eigen zoeklogica, geen kopie van PostgreSQL-ranking.
Het artikel en het korte antwoord gebruiken dezelfde fragmenten, zodat de schrijver
het korte antwoord onafhankelijk kan reconstrueren.

De server meet per stap de duur en het eerste niet-lege tekstfragment. Eerste 20
tekens is vanaf de start van het onderzoek, inclusief plannen en zoeken. Alle tijden
zijn gemeten op de server. Het scherm ververst tijdens een onderzoek elke 300 ms.
Kosten zijn de door OpenRouter gemelde dollars. Ontbrekende kosten blijven onbekend.
Rapporten groeperen op methode en modelkeuze. Beoordeel beide antwoorden met de
bronfragmenten erbij. In de CSV staat één regel per stap. Totalen per vraag staan
op elke regel van dat onderzoek en moeten dus maar één keer worden geteld.

De lokale JSON-bestanden in ../lokaal/metingen bewaren vraag, fragmenten,
antwoorden, tijden, verbruik en eventuele beoordeling. Per server loopt één vraag
tegelijk. Bij een herstart blijven voltooide onderzoeken beschikbaar.

## Parallelle proeven

Open ../lokaal/zoekproeven.html voor de opgeslagen vergelijking en het afspelen van een vraag.
Afspelen gebruikt geen netwerk. De extra vergelijking staat in ../lokaal/vergelijking.html.
Beide bestanden zijn lokaal en bevatten archiefteksten. De webserver hoeft hiervoor niet te draaien.

Trials.kt is een aparte Kotlin-runner. De invoer bestaat uit de vier vragen in
../lokaal/hkh.json en dezelfde openbare momentopname als voor de webinterface.
De volgende opdracht start betaalde aanvragen en schrijft resultaten in ../lokaal/proeven.
Kies een nieuwe mapnaam per herhaling. Bestaande resultaten, ook fouten, worden overgeslagen.

    bash proef.sh --run ronde3

De eerste letters van de mapnaam kiezen de proeven.

- ronde voert zeven varianten uit met onder meer drie parallelle hoofdstukken en eindredactie.
- extra vergelijkt ingekorte fragmenten en Muse als schrijver.
- focus vergelijkt twee schrijvers met gerichtere instructies.
- een maakt met Muse de samenvatting en het artikel in één aanroep.
- check voegt aan die ene aanroep een instructie voor bronkritiek toe.
- slot vergelijkt Haiku en Muse met een korte opening en controle van de chronologie.

Een onvolledige proef is herkenbaar aan ok=false bij een van de aanroepen.
Bewaar het bestand met extensie .failed en start dezelfde reeks om alleen ontbrekende proeven te herhalen.
De kosten van niet gerapporteerd verbruik zijn onbekend. Iedere aanroep krijgt een eigen
gesprek zonder tools. Alleen de eindredacteur ontvangt ook het werk van de drie schrijvers.

Met python3 proefrapport.py bouw je het offline rapport van de beoordeelde reeksen 1 en 2.
Het rapport van 13 december 2026 bevat ook handgeschreven conclusies en vereist het
lokale bestand proeven/scores.json met de SHA-256 van de oorspronkelijke metingen.
Nieuwe metingen worden niet automatisch van die cijfers of conclusies voorzien.

## Diepgang van de artikelen

Open ../lokaal/diepte.html om drie oorspronkelijke artikelen te vergelijken met nieuwe versies.
De afzonderlijke proef gebruikt python3 diepte.py --run met OPENROUTER_TOKEN en de bestanden
../lokaal/archief.jsonl en ../lokaal/vergelijking-hkh.json. Ontbrekende metingen kosten geld.
De drie zoekprofielen zijn handmatig gekozen. De controle gebruikt de HKH-bronnummers.
Bestaande JSON-resultaten worden overgeslagen. Bij een afgebroken generatie kan het bestand
naar .failed verplaatst worden om met meer uitvoerruimte te herhalen.
python3 diepte_rapport.py maakt het rapport zonder netwerk. De tekstbeoordelingen horen bij
deze specifieke meetreeks en moeten opnieuw gecontroleerd worden bij andere resultaten.

## Onderzoek in meerdere zoekrondes

Open ../lokaal/vervolg.html voor de vergelijking van 13 december 2026.
De drie varianten staan los van de Kotlin-webserver. De zoekproef gebruikt alleen
de vragen en de openbare lokale archiefkopie. De referentieartikelen zijn uitsluitend
voor de evaluatie. De volgende opdrachten doen betaalde aanroepen via OPENROUTER_TOKEN.
Draai ze vanuit deze map na elkaar en gebruik een restrictieve umask voor de lokale bestanden.

    umask 077
    python3 vervolg.py --run
    python3 controle.py --run
    python3 vervolg.py --run --breed
    python3 controle.py --run --breed
    python3 gericht.py --run

De eerste twee methoden krijgen eigen zoekplannen. De derde gebruikt de tweede zoekreeks
opnieuw en meet alleen het schrijven en de controle opnieuw. Losse modelaanroepen hebben
een eigen resultaatbestand en lock. Bij een onderbreking eerst vaststellen welke aanroepen
al zijn afgerond. Een bestaande onvolledige reeks wordt niet automatisch opnieuw gestart.
De resultaten staan onder ../lokaal/vervolg, vervolg-breed en vervolg-gericht.

Met python3 vervolg_rapport.py maak je het rapport opnieuw zonder API-aanroepen.
Gebruik dit rapport alleen met de oorspronkelijke resultaten. De steekproefnotities zijn
handmatig geschreven. De controle bekijkt tekst en fotobeschrijvingen. De bevindingen
moeten door een redacteur beoordeeld worden en veranderen de concepten niet.

## Parallel brononderzoek

Selecteer Parallel brononderzoek in de webinterface. Het korte antwoord, het eerste
brononderzoek en het vervolgplan starten naast elkaar. Een eerste onderzoeker leest
maximaal vier topresultaten. Daarna verdeelt Kotlin passages uit maximaal 300 stukken
over maximaal acht aanvullende opdrachten met een budget van circa 65 kB per opdracht
voor de brongegevens. Dit is een grens in bytes, geen exacte tokenberekening.
Maximaal vier Muse-onderzoekers werken tegelijkertijd. Langere teksten worden in
delen van 10.000 tekens verdeeld. Relevante passages krijgen voorrang. Als het budget
vol is, kunnen stukken en passages wegvallen.

Elke complete uitvoerregel bevat een bronnummer, een bewering en een citaat. Facts.kt
controleert of de passage in de toegewezen bron staat, ongeacht hoofdletters en witruimte.
Dit bewijst niet dat de interpretatie correct is. Per aanroep worden maximaal 16 vondsten
geaccepteerd. Bij een onderbreking blijven eerder geaccepteerde vondsten zichtbaar.
De eerste vondst verschijnt direct. Bij meerdere vondsten wisselt de presentatie
elke 0,5 seconde tot het onderzoek klaar is. Pauzeren stopt alleen de presentatie.
Met Afspelen kun je de rest ook na afloop bekijken.
De tijden per onderzoeker zijn eindtijden vanaf de vraag. Brononderzoek klaar is de
laatste van die eindtijden. In de CSV staan start, eindtijd en duur per stap.
Alle vondsten zijn direct terug te lezen, ook via Rapporten. Het eerste tijdstip is de
ontvangst van een bruikbare regel op de server. Het scherm ververst elke 300 ms.

De schrijver ontvangt de vondsten met bewijs en maximaal 40 fotobeschrijvingen.
De getoonde tussenkop en de laatste tekst komen uit de gestreamde artikeltekst.
Gemini krijgt het concept, de aangehaalde stukken en ook de bewijsfragmenten van de
overige vondsten. De controle kan zelf fouten maken.

## Correcties en beeldbank

Bij Letterlijk, Breed, Gericht en Parallel brononderzoek wordt het concept live getoond.
Gemini kan maximaal acht problemen melden. Kotlin accepteert alleen voorstellen met
een unieke passage, dezelfde verwijzingen en een letterlijk citaat uit een aangehaald
stuk. Overlappende voorstellen vallen af. Alleen bij geschikte voorstellen toetst
Haiku ze in één extra aanroep. Het lab past goedgekeurde wijzigingen tegelijk toe.
Onder Broncontrole staan de oude en nieuwe zin, het citaat en het oorspronkelijke
concept. Onzekere gevallen blijven ter beoordeling. De tijd en prijs van de
correctiecontrole tellen mee in het totaal. Oudere resultaten blijven ongewijzigd.

De browser toont losse fotoregels zoals Foto [15] via de openbare HKH-mediaroute
voor genummerde beeldbankstukken. Het bijschrift komt uit de catalogus. Voor de
afbeeldingen is een internetverbinding nodig. Ontbreekt het beeld, dan blijft de link
naar het object staan. Modellen krijgen geen beeldbestanden.

Offline regressietest na compilatie met start.sh

    java -ea -cp "target/classes:$(cat target/classpath)" src/test/java/CorrectionChecks.java

## Bezoekerspagina

Open http://127.0.0.1:8787/archief na het starten van het lab. Deze pagina gebruikt
parallel brononderzoek en vraagt om één zin van maximaal 22 woorden als kort antwoord. Het maximum is een instructie aan het model. De pagina
toont het eerste antwoord, de voortgang, vondsten, artikeltekst, foto's en bronnen.
Dezelfde meting is in het lab te openen. Via 'Bekijk als bezoeker' opent een
bestaand parallel onderzoek zonder nieuwe modelaanroepen. De bezoekerspagina
toont dan de eerste zin van het eerder gegenereerde korte antwoord.

## Onderzoeksprofielen in het lokale lab

Op /archief staan vier direct selecteerbare profielen. In deze test is de keuze
vrij en is er geen login. Voor productie moet de server de handmatige keuze
beperken tot medewerkers. Start de lokale server alleen op de loopback-interface.

| Profiel | Kort en planning | Onderzoekers | Artikel | Broncontrole | Correctietoets |
| --- | --- | --- | --- | --- | --- |
| Medewerkers | Sonnet 5.5 | Haiku 5.5 | Opus 5.5 | Gemini 4 Neon | Sonnet 5.5 |
| Gebruikers | Muse Ember | Muse Ember | Haiku 5.5 | Gemini 3.8 Flash | Haiku 5.5 |
| Budget | Muse Ember | Muse Ember | Muse Ember | Haiku 5.5 | Muse Ember |
| Gratis | Muse Ember 1.1 Free | Muse Ember 1.1 Free | Muse Ember 1.1 Free | Muse Ember 1.1 Free | Muse Ember 1.1 Free |

## Capaciteit en kosten
De standaardverdeling is een proefinstelling. Een browsercookie geldt als bezoeker.
Gebruik voor productie een betrouwbare gebruikersidentiteit. De dag begint om
middernacht in Amsterdam en de week op maandag. Per dag mag één browser 3 gewone,
5 budgetvragen en 10 gratis vragen stellen. Ook zijn er per browser maximaal 3
verdiepingen (ZOEKLAB_VERDIEPINGEN). Het medewerkersprofiel deelt in het lab
de gewone teller en kost extra. Vanaf vraag 71 op de dag vervalt de gewone optie.
De gratis set heeft één zoekplan, maximaal twee onderzoekers en 6 à 7 aanroepen
bij een volledige vraag. De dienst beperkt de gratis set tot 125 vragen per UTC-dag
en remt gratis aanroepen na 20 per minuut. OpenRouter kan ze ook eerder weigeren.

| Soort | Voorbeeld per week | Modelkosten per week in USD |
| --- | ---: | ---: |
| Gewoon | 175 | 13,03 |
| Budget | 350 | 5,93 |
| Gratis | 465 | 0,00 |
| Verdiepen | 10 | 3,18 |
| Totaal | 1000 | 22,15 |

De maxima voor gewone vragen, budgetvragen en verdiepingen zijn afzonderlijk
ingesteld in Profiles.kt. Gratis kan ook de ongebruikte ruimte tot 1000 benutten.
De raming is gebaseerd op 16 gewone onderzoeken, 2 budgetvragen en 1 verdieping.
Met 5,5% toeslag komt de raming op $23,37. De kosten zijn variabel.
Een nieuwe verdieping zoekt met het eerste artikel en de open punten als context,
gebruikt Opus 5.5 als schrijver en bewaart de eerste versie. Heropenen telt niet mee.

Spending.kt houdt voor één lokaal serverproces de kosten bij in ../lokaal.
De weekgrens van $25 rekent met 5,5% kaarttoeslag. De maandgrens van €100
(ZOEKLAB_MAANDBUDGET) gebruikt een instelbare totale europrijs per dollar aan
credits (ZOEKLAB_EURO_PER_CREDIT, standaard 1,00). Verander deze op basis van
het werkelijke aankoopbedrag inclusief kosten. Er is geen koppeling aan de
factuur of tegoeden van de aanbieder. Voor modelaanroepen reserveert het lab
vooraf ruimte op basis van invoerbytes, uitvoerlimiet en maximale tokenprijzen.
Ontbreekt een eindbedrag, dan blijft de reservering staan. Bij onvoldoende ruimte
wordt alleen gratis aangevraagd. Verdiepingen vereisen minstens $1,50 ruimte.
Losse zoeklabproeven via /api/runs tellen mee voor de kosten. De vraagquota horen
bij /api/questions en /api/deepen. Losse scripts en andere applicaties vallen
buiten deze bewaking. Stel voor productie ook een afzonderlijke providerlimiet in.

Offline controle na compilatie

    for test in ProfileChecks DepthChecks SpendingChecks CorrectionChecks FollowUpChecks; do
      java -ea -cp "target/classes:$(cat target/classpath)" src/test/java/$test.java || exit 1
    done

### Vervolgvragen op /archief

Na een afgerond artikel kan de bezoeker een eigen vervolgvraag typen of een voorstel aanpassen.
De broncontrole levert maximaal drie suggesties. Voor oudere artikelen gebruikt de pagina
tussenkoppen. Alleen versturen telt als nieuwe gewone vraag. Het profiel van de vorige
vraag blijft gelden binnen de bestaande limieten. Na een verdieping geldt het profiel
van de vraag waarop de verdieping was gebaseerd.

POST /api/questions met question en followUpTo (de id van het vorige antwoord) laat
het snelle model de vraag zelfstandig formuleren met maximaal 24.000 tekens uit het
vorige artikel. Die extra modelaanroep staat in de meting. Het archief wordt opnieuw
doorzocht en de broncontrole gebruikt de nieuwe bronnen. parentId blijft gereserveerd
voor de afzonderlijke verdieping.
