# Besluiten bij het ontwerp van de API

Het ontwerp in [index.html](index.html) is volledig uitgeschreven. Om dat te kunnen, is op een
aantal punten een keuze gemaakt. Dit document houdt bij welke daarvan zijn bevestigd en welke nog
niet.

**Stand: 12 december 2026, na de tweede ronde antwoorden en de vergelijking met de mockup. Alle punten zijn besloten; er staat niets
meer open.**

## 0. Besloten na vergelijking met de mockup

De mockup van de site staat in [../mockup-website](../mockup-website/index.html). Waar die afweek
van het ontwerp, is dit besloten.

| Nr | Besluit |
|---|---|
| M1 | Een voorbije activiteit blijft op de site staan, onder "Eerdere activiteiten". Dit vervangt B10. |
| M2 | Een afgelopen expositie blijft staan, onder "Eerdere exposities". |
| M3 | Handmatig zoeken in het archief krijgt "titel bevat", "beschrijving bevat", vier zoekwijzen en sorteren op titel, nieuwste of oudste eerst, of inventarisnummer. |
| M4 | "Zoek op de site" werkt zonder de server: bij elke publicatie gaat een zoeklijst mee naar de hosting. |
| M5 | De link om af te melden staat na het inschrijven ook op het scherm, niet alleen in de e-mail. |
| M6 | Verdiepend archiefonderzoek voor medewerkers komt er niet; het is uit de mockup gehaald. |
| M7 | Het Geheugen van Heemskerk is een afgesloten verzameling en staat als vaste inhoud in de sjablonen. |
| M8 | Het beheer staat niet op de site en er wordt niet naar gelinkt; het heeft een eigen adres. |

## 0b. Besloten na het nalopen van de beveiliging

| Nr | Besluit |
|---|---|
| S1 | **Geen rollen, alleen rechten.** Een account zonder rechten is een gewone bezoeker. Zes rechten, los toe te kennen: Nieuws en nieuwsbrieven, Agenda en exposities, Berichten, Medewerker, Statistieken en Beheerder. De beheerder mag alles. Dit vervangt R1, R2 en R5. |
| S2 | **Statistieken in plaats van Meekijken.** Wie dit recht heeft, ziet alleen de cijfers: bezoek, gebruik van de AI en de gestelde vragen. |
| S3 | **Test wordt even streng beveiligd als productie.** Alles wordt eerst lokaal getest. Test krijgt dus echte gegevens bij het vullen. |
| S4 | **Een inlog blijft drie maanden geldig, ook voor de beheerder.** Het risico van een gestolen inlog is aanvaard. |
| S5 | Een link in een tekst mag alleen met `https:`, `http:` of `mailto:` beginnen. |
| S6 | Inschrijven kent een grens per e-mailadres en per activiteit, tegen robots. |
| S7 | De back-up wordt versleuteld voordat hij de server verlaat, ook naar de netwerkschijf. |
| S8 | De schijf van de Windows-server wordt versleuteld (BitLocker). |
| S9 | Codes in links staan achter een `#`, zodat ze niet in het logboek van de hosting komen. |
| S10 | Op een gedeeld antwoord staat dat het door AI is gemaakt; de beheerder kan het intrekken. |
| S11 | Sturen naar de hosting gaat versleuteld (FTPS). Het account bij GitHub krijgt tweestapsinlog en een beschermde hoofdtak. |
| S12 | Geen cookies: de inlog gaat alleen als kopregel mee. |
| S14 | **Een voorbeeld is alleen de pagina van het bericht of de activiteit zelf**, niet de hele site. Er wordt niets voor bewaard. Dit vervangt B16. |
| S15 | Geen aparte tabel voor waar een foto wordt gebruikt; de server zoekt dat op het moment zelf op. |
| S16 | **De AI kan geen opdrachten uitvoeren en geen bestanden lezen**, alleen zoeken in het archief. De server kijkt elk antwoord na op iets dat op een sleutel lijkt. |
| S17 | **Eerdere versies blijven bewaard.** Elke gepubliceerde versie van een bericht of activiteit is terug te kijken en terug te halen. |
| S18 | **Een vervolgvraag blijft mogelijk.** De lezer kan op elk afgerond antwoord of op de verdieping doorvragen. Alleen verzenden telt als één extra vraag binnen het gesprek. Het aantal verdiepingen blijft gelijk. |
| S19 | Bij het recht Statistieken hoort ook de lijst met gestelde vragen, zonder namen. |
| S20 | **De stand van een vraag komt met een wachtende aanroep.** De server antwoordt pas als er iets verandert, of na 25 seconden. Gewoon herhaald opvragen blijft ook werken. In het beheer blijft het herhaald opvragen. |
| S21 | **Tien vragen tegelijk, in te stellen tot dertig.** Wie moet wachten, ziet dat het druk is en hoeveel vragen er voor zijn. De beheerder ziet per uur of dag hoe lang de wachtrij was. Een vraag wordt na tien minuten afgebroken. |
| S22 | **De server krijgt ten minste 32 GB geheugen.** Wat een vraag aan de AI kost, wordt gemeten voordat de server wordt gekocht; de uitkomst bepaalt de standaard voor het aantal vragen tegelijk. |
| S23 | **De server:** 32 GB (uit te breiden tot 64), ten minste zes kernen, één SSD van 1 TB zonder spiegeling, een noodvoeding met usb, en Windows 11 Pro. |
| S24 | Vervallen door S35. (Was: test en productie hebben elk een eigen container van de AI.) |
| S25 | Test neemt elke nacht het archief van productie over, met de samenvattingen van de AI. Alleen om het inlezen of samenvatten te proberen, wordt test omgezet naar zelf inlezen. |
| S26 | De adressen en tabellen gebruiken `ai` in plaats van `assistant`. Het deel over een eigen programma `hkh-ai` met een eigen API is vervallen door S35. |
| S27 | Het verbruik van de AI is te zien: de server legt na elke aanroep van een model de tokens en het bedrag vast; het beheer toont het per vraag, per dag en per soort werk (`GET /v1/technical/ai/costs`). |
| S28 | Bij elke stap van de AI wordt vastgelegd: het model, het bedrijf dat het draaide, de tokens (nieuw, tussenopslag, nadenken), de tijd en het bedrag. De aanbieder is te vervangen: de aanroep zit achter één interface. |
| S29 | Een vraag aan de AI loopt in vaste stappen: zoeken, het korte antwoord, de opzet, de hoofdstukken en het geheel. De code van `hkh-server` bepaalt de stappen, niet een model. Elke stap kan een ander model gebruiken. |
| S30 | Het antwoord komt in twee delen: eerst het korte antwoord (`PUT …/quick-answer`), daarna het uitgebreide (`PUT …/document`). Er komt altijd een uitgebreid antwoord, tenzij de vraag wordt gestopt; het korte antwoord blijft dan staan. |
| S31 | Drie sets van modellen (medewerkers, bezoekers, zuinig), elk met een model per stap. Grenzen per vraag: per persoon per 24 uur vanaf de eerste vraag, en voor alle vragen per kalenderdag en per week. Boven een grens geldt de zuinige set; boven de harde bodem gaat de vraagbaak dicht voor bezoekers. |
| S32 | Eén grens voor alle stappen van de AI samen (`parallelSteps`), met een wachtrij in `hkh-server` waarin zoeken en het korte antwoord voorgaan. De waarde wordt bepaald na de meting. De wachtrij van vragen blijft in `hkh-server`. |
| S33 | Schrijven in hoofdstukken, met daarna een model dat er één geheel van maakt, is een instelling (`document.mode`). Of het beter werkt dan schrijven in één keer, wordt onderzocht met de proefvragen. |
| S34 | De voortgang heeft een vaste fase, een zin en bij hoofdstukken een lijst van onderdelen. Het verbruik wordt per stap vastgelegd (`ai_usage_steps`), met een totaal per opdracht. |
| S35 | Het zoeken met AI is een onderdeel van `hkh-server` (de module `aisearch`), geen eigen container. De modellen worden afgenomen bij OpenRouter en per aanroep betaald; er is geen abonnement. Dit vervangt S24, S26 en het deel van S28 en S32 over `hkh-ai`: de API van `hkh-ai` vervalt, er zijn zes containers. |
| S36 | Een model heeft geen gereedschappen: de server zoekt zelf in het archief en geeft alleen tekst mee. De regel voor niet-openbare stukken staat op één plek in de code, waar de fragmenten worden gekozen. De Interne API is alleen nog voor de logregels van de bijwerker. |
| S37 | Het geld heeft drie remmen: de grenzen in vragen, een harde bodem per dag in dollars (`closeAtCostPerDayUsd`), en een limiet op de sleutel bij de aanbieder zelf. Test en productie hebben elk een eigen sleutel. |
| S38 | Uit de proeven van 13 december 2026: één schrijver in plaats van losse hoofdstukken, en één kort antwoord van één zin. De stappen zijn zoekplan, kort antwoord, onderzoekers (parallel), schrijver, broncontrole en toets van correcties. Dit vervangt de stappen uit S29 en de instelling uit S33. |
| S39 | De server kiest het profiel: gewoon, zuinig of gratis, in die volgorde, met grenzen per bezoeker per dag en gezamenlijk per dag en per week. Het profiel voor medewerkers staat bij de start uit. Dit vervangt de drie sets uit S31. |
| S40 | Grenzen in geld: een bedrag per week in dollars (met de toeslag) en per maand in euro. Het geraamde bedrag wordt vooraf gereserveerd, in één transactie met de controle van de grenzen. Is een grens bereikt, dan is alleen het gratis profiel nog mogelijk. Dit vervangt de harde bodem per dag uit S37. |
| S41 | Verdieping: op verzoek een tweede, zelfstandig artikel bij een afgerond antwoord, één keer, met een eigen grens (`POST …/deepening`). Het eerste antwoord blijft staan. |
| S42 | Alleen aantoonbare fouten worden na een tweede toets automatisch verbeterd; oud, nieuw, reden en bewijs worden bewaard. Wat onzeker blijft, staat bij de passage. Het beheer toont de correcties (`GET /v1/technical/ai/questions/{id}/review`). |
| S43 | Een vraag krijgt een aanvraagsleutel (`requestId`), zodat een dubbele klik geen tweede vraag begint. `GET /ai` geeft het volgende profiel, de reden en wat de bezoeker nog over heeft. |
| S13 | **Het beheerscherm staat op de server, niet op de hosting.** `hkh-server` levert het uit op `/beheer/`. Op de hosting staat alleen de publieke site. Dit vervangt M8. |

Het adres `/archief/` bestaat al op de hosting. Het onderdeel Archief van de nieuwe site heeft daarom
het adres `/collectie/`; in het menu heet het Archief.

## 1. Besloten in de tweede ronde

| Nr | Besluit |
|---|---|
| A1 | Engels in de adressen en veldnamen. |
| B14 | Het adres van een bericht of activiteit op de site wordt uit de titel gemaakt en blijft daarna vast. |
| B16 | Een voorbeeld van de site blijft staan. Het verdwijnt pas als dezelfde redacteur een nieuw voorbeeld maakt. |
| B18 | Inschrijvingen blijven een jaar na de activiteit bewaard; de tellingen blijven daarna. |
| B19 | Een afgehandeld bericht blijft een jaar bewaard. |
| B20 | Een gesprek met de AI blijft bewaard, ook zonder account. |
| B24 | Een inlog verloopt na drie maanden niet gebruiken. Wie de site tussendoor gebruikt, blijft ingelogd. |
| B27 | Tegen spam: een onzichtbaar veld en een grens per uur. Cloudflare Turnstile komt erbij als er spam komt. |
| C4 | De back-up gaat elke nacht naar een netwerkschijf van de andere server (waar ook hkh-workflow draait) en blijft daar een maand. Eén keer per week gaat hij ook versleuteld naar de hosting; daar blijven de laatste drie staan. |
| R1 | **Vier rechten:** Nieuws en nieuwsbrieven, Agenda en exposities, Berichten, en Meekijken. Een recht is het hele onderdeel: wie Agenda en exposities heeft, mag ook publiceren en de deelnemerslijsten en wachtlijsten zien. De losse rechten Publiceren, Inschrijvingen, Pagina's en Redacteuren zijn vervallen. |
| R5 | **Twee niveaus in het technische beheer.** De beheerder mag alles. Wie het recht Meekijken heeft, ziet de status, de statistieken, de logboeken en de back-ups, maar kan niets wijzigen of in gang zetten. |
| R2 | **Alleen de beheerder** (de rol `technical`) voegt redacteuren en medewerkers toe en kent rechten toe. |
| R3 | **In het beheer staan alleen nieuws, nieuwsbrieven, agenda en exposities.** Al het andere (homepage, vaste pagina's, menu, openingstijden, adres) staat in de sjablonen in de code. Het onderdeel Pagina's is uit de API gehaald. |
| R4 | Nieuwsbrieven en exposities krijgen op de site een eigen pagina in het menu en een plek op de homepage. Een nieuwsbrief is een bericht van de soort `newsletter`; een expositie is een activiteit van de soort `exhibition`. |

De punten D1 tot en met D10 hieronder zijn aanvaard ("gebruik het voorstel"), met één wijziging: D1
is vervangen door R2.

## 2. Besloten in de eerste ronde

Deze punten zijn in het ontwerp verwerkt.

| Nr | Besluit |
|---|---|
| A3 | **Medewerkers en Heemskring.** De redactie houdt in het beheer een lijst van medewerkers bij. Stelt een medewerker een vraag, dan mag de AI nummers van Heemskring gebruiken die nog niet vrij zijn: lezen, citeren en als bron noemen. Opent hij de bron, dan ziet hij het stuk met de melding dat het nog niet openbaar is. Stuurt hij het antwoord door aan iemand die geen medewerker is, dan ziet die de geciteerde passages, maar krijgt hij bij het openen van de bron de melding dat het stuk alleen voor medewerkers is. Voor gewone bezoekers blijft de instelling met drie standen gelden. |
| A5 | In de server is tekst Markdown. In het beheer werkt de redacteur in een gewone tekstverwerker (wysiwyg), zoals nu. |
| A6 | Een antwoord van de AI is als pdf te downloaden. De server maakt de pdf zelf. Niet terug uit het proefmodel: bijsturen van een antwoord, onderzoeken van medewerkers, en de dossiers. |
| B3 | **De wachtlijst schuift niet door.** Komt er plaats vrij, dan krijgt iedereen op de wachtlijst een e-mail. Wie het eerst opnieuw inschrijft, heeft de plaats. Stond hetzelfde e-mailadres op de wachtlijst met hetzelfde aantal personen, dan vervalt die inschrijving; bij een ander aantal blijft ze staan. |
| B4 | Hetzelfde e-mailadres mag zich vaker inschrijven, bijvoorbeeld eerst met twee personen en later nog één. In de bevestiging staat wat er al stond en wat erbij kwam. |
| B8 | Een afgelaste activiteit blijft op de site staan met een balk "Afgelast" en de mededeling, tot de datum voorbij is. Iedereen met een plaats of op de wachtlijst krijgt een e-mail. |
| B21 | Het technische beheer ziet alle gestelde vragen, zonder einddatum en zonder wie ze stelde. Eén uitzondering uit de AVG: verwijdert iemand zijn gesprek of account, dan gaat de tekst van zijn vragen ook daar weg. |
| B22 | Het eigen account verwijderen volgt de AVG. Bij het adres staat precies wat weggaat, wat niet vanzelf weggaat (inschrijvingen en berichten: op verzoek door de redactie) en wat tijdelijk in back-ups blijft. |
| B26 | Geen grens aan het aantal vragen per dag. Alleen een grens tegen robots: een aantal vragen per kwartier per internetadres, in te stellen (nu 10). |
| B28 | Een foto tot 50 MB, een pdf tot 150 MB. Alleen redacteuren kunnen uploaden. |
| B29 | Productie bijwerken hoeft niet eerst op test. Het beheer laat wel zien of een versie op test draait. |
| B30 | Een back-up terugzetten op productie hoeft niet eerst op test. Het beheer vraagt één keer om bevestiging. |
| B32 | Geen grens aan het aantal samenvattingen per nacht. Het verbruik is te volgen in het technische beheer. |
| B33 | Test vullen neemt alles mee, ook inschrijvingen, berichten, accounts en gesprekken. Alleen de inlogs en de nog te versturen e-mails niet (zie deel 3). |
| C1 | De server verstuurt zelf e-mail, via een gewone SMTP-server met een account. De gegevens daarvan komen in het instellingenbestand; ze worden nog opgezocht. |
| C2 | Het ontwerp gaat ervan uit dat de voorwaarden van de aanbieder van de AI gebruik door bezoekers van de site toestaan, ook voor teksten die niet openbaar zijn. Dat wordt nog nagegaan. |
| C3 | Een stuk is van Heemskring als bij de bronvelden in ZCBS staat: Medium: Heemskring Magazine. |

Zoals het voorstel was: A2 (bezoekers kunnen inloggen met Google), A4 (welke
e-mail de server verstuurt), B1, B2, B5 tot en met B7, B9 tot en met B13, B15, B17, B23, B31 en B34.
Ze staan beschreven in de pagina zelf.

## 3. Wat bij het verwerken is ingevuld

Bij het uitwerken van de besluiten kwamen nieuwe kleine keuzes op. Ze zijn aanvaard.

| Nr | Zo staat het nu |
|---|---|
| D1 | Vervangen door R2. Een redacteur en de beheerder zijn vanzelf ook medewerker. |
| D2 | Een medewerker moet zijn ingelogd om als medewerker te tellen. Wie niet is ingelogd, is een gewone bezoeker. |
| D3 | Een medewerker kan een nummer van Heemskring dat nog niet vrij is alleen openen vanuit een bron. Zoeken in die nummers kan hij niet. |
| D4 | Elke keer dat een medewerker zo'n nummer opent, komt in het logboek. |
| D5 | Of een vraag van een medewerker kwam, wordt bij de vraag vastgelegd. Gaat iemand later van de lijst, dan blijven zijn oude antwoorden zoals ze waren. |
| D6 | Een gesprek van een account kan alleen ingelogd worden voortgezet. Anders zou iemand zonder inlog kunnen doorvragen in een gesprek van een medewerker. |
| D7 | Bij test vullen gaan de inlogs niet mee: anders is iedereen die op productie is ingelogd, ongemerkt ook op test ingelogd. De nog te versturen e-mails gaan niet mee: anders verstuurt test ze nog een keer. |
| D8 | Na test vullen staan er echte persoonsgegevens op test. E-mail van test gaat daarom altijd naar één vast testadres. |
| D9 | In het antwoord op een inschrijving staat niet of het adres al was ingeschreven; dat staat alleen in de e-mail. Anders kan iedereen nagaan of een ander zich heeft opgegeven. |
| D10 | Direct mailen vanaf een eigen server komt vaak in de spam terecht. Het ontwerp gaat daarom uit van versturen via een bestaande mailserver met een account (bijvoorbeeld die van de hosting); welke, is een instelling. |

## Aantallen

Het ontwerp heeft 145 adressen: Inloggen 4, Publiek 21, Account 10, Redactie 44, Techniek 56,
Workflow 9, Intern 1.
