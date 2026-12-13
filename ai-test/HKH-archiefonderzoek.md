# Van Zoeklab naar de HKH-site

AI in het archief · Bevindingen en uitvoeringsplan voor HKH · 13 december 2026

> **Advies voor de eerste versie**\
> Laat bezoekers direct één zin met een bron lezen. Onderzoek meerdere archiefstukken tegelijk en laat één schrijver het artikel opbouwen. Bied extra diepgang pas aan als de bezoeker erom vraagt. Houd gewoon archiefzoeken altijd beschikbaar.

## Wat de proef oplevert

| Vraag voor de Kring | Uitkomst |
| --- | --- |
| Hoe snel komt er antwoord? | Bij drie vergelijkbare vragen gemiddeld 1,57 seconde voor het korte antwoord. Bij de huidige site was dat 38,17 seconden. |
| Wanneer is het artikel klaar? | Gemiddeld 48 seconden voor het concept en 60 seconden inclusief controles. Het bestaande artikel kwam na gemiddeld 338 seconden. |
| Is het inhoudelijk even goed? | Dat is nog niet aangetoond. De nieuwe artikelen zijn sneller leesbaar, maar missen soms onderwerpen en bevatten feitelijke fouten. |
| Wat kunnen we betalen? | Een rekenvoorbeeld met 990 vragen en 10 verdiepingen kost circa $23,64 per week inclusief kaarttoeslag. De grenzen zijn $25 per week en €100 per maand. |
| Wat staat er al? | Een werkend lokaal Zoeklab met bezoekerspagina, vier profielen, broncontrole, verdieping en limieten. De nieuwe productieserver moet nog worden gebouwd. |

## Keuzes voor de lancering

**Behouden.** De blauwe HKH-huisstijl, wisselende archiefvondsten, het groeiende artikel, foto's tussen de alinea's en doorklikbare bronnen. Toon de gebruiker steeds welke stap loopt.

**Anders dan in de proef.** Bezoekers krijgen automatisch Gebruikers, Budget of Gratis. De vrije modelkeuze blijft in het lab. Het duurdere medewerkersprofiel blijft bij de start van de echte site uit. De aparte verdiepingsknop krijgt een klein eigen quotum.

**Voorwaarde voor ingebruikname.** Laat de redactie de historische kwaliteit toetsen en verifieer op de testomgeving de toegangsrechten, kostenbewaking en werking bij drukte. Houd de huidige zoekfunctie beschikbaar tot de nieuwe aanpak is geaccepteerd.

## Leeswijzer

Pagina 2 beschrijft de bezoekerservaring. Pagina 3–5 onderbouwen de keuzes met metingen. Pagina 6 behandelt het budget. Pagina 7–9 beschrijven de bouw, het beheer en de acceptatie.

---

# Wat de bezoeker ziet

De vraag blijft bovenaan staan. De kop ‘Uitgebreid artikel’ is al zichtbaar voordat het korte antwoord er is. Zo ziet de bezoeker meteen dat het onderzoek doorgaat.

## Van vraag tot artikel

| Moment | Wat de bezoeker ziet en kan doen |
| --- | --- |
| Vraag stellen | Een invulveld met voorbeelden zoals ADO’20, de oorlog, de kermis en de Kerklaan. Toon bij drukte de wachtrij en bij een goedkoper profiel de reden. |
| In het kort | Eén zelfstandige zin met een concreet antwoord en een klikbare bron. Het lab vraagt om maximaal 22 woorden. Controleer dit bij de weergave zonder namen of zinnen af te kappen. |
| Archief doorzoeken | Een vondst met bronnummer zodra er bewijs is. Wissel bij voldoende vondsten elke 0,5 seconde. Laat de bezoeker pauzeren en nalezen. Presenteer de vondsten als voorlopig. |
| Eerste alinea voorbereiden | Blijf eerder verzamelde vondsten afwisselen als alle onderzoekers al klaar zijn. Maak pas plaats voor het artikel zodra er leesbare tekst verschijnt. |
| Artikel schrijven | Laat de tekst en tussenkoppen geleidelijk verschijnen. Toon het actuele onderwerp. Verplaats de lezer niet automatisch naar het einde. |
| Bronnen controleren | Toon de lopende stap, het aantal aangehaalde stukken en de verstreken tijd. Eén gezamenlijke controle levert geen betrouwbaar percentage per bron. |
| Afgerond | Toon resterende onzekerheden bij de betreffende passage. Geef toegang tot bronnen, het eerste artikel, een eventuele verdieping en het opslaan als pdf. |

## Een foto moet iets toevoegen

Plaats historische foto's bij de juiste passage. Gebruik een catalogustitel, datering indien bekend, beeldbanknummer en een link naar het object. Toon dezelfde foto maar één keer. Blijft de foto weg, laat het bijschrift en de link staan.

De proef laadt de beelden van de bestaande HKH-site. De nieuwe site moet de media van de eigen collectie gebruiken. Laat de server elk objectnummer toetsen aan de vrijgegeven bronnen. De modellen krijgen alleen de beschrijvingen. Ze kunnen de afgebeelde personen dus niet zelf identificeren.

> **Toegankelijkheid**\
> Een halve seconde is voor veel zinnen te kort. Behoud de pauzeknop, maak alle vondsten rustig terugleesbaar en laat een schermlezer alleen fasewisselingen aankondigen. Test toetsenbordbediening en grotere letters op de acceptatiesite.

---

# Wat de zoekproeven leren

Voor de vergelijking met de bestaande site zijn drie vragen bruikbaar. Ze gaan over de bewoners van de Kerklaan, Heemskerk in de oorlog en de kermis. De gedeelde ADO’20-sessie was gesimuleerd en telt alleen mee bij de onderlinge modelproeven.

## Van de vraag tot het resultaat

| Methode | Kort klaar | Artikel klaar¹ | Per 100 |
| --- | ---: | ---: | ---: |
| Huidige HKH | 38,17 s | 338,30 s | $8,07² |
| Direct zoeken | 3,01 s | 15,55 s | $1,64 |
| AI-zoekplan | 10,38 s | 22,77 s | $1,95 |
| Letterlijk | 1,90 s | 62,47 s | $10,25 |
| Breed zoeken | 3,13 s | 75,29 s | $14,46 |
| Gericht zoeken | 3,13 s | 70,06 s | $3,54 |
| Parallel brononderzoek | 1,57 s | 59,89 s | $5,94 |

¹ Gemiddelden vanaf het indienen. Bij de laatste vier methodes zijn de controles meegeteld. Direct zoeken en AI-zoekplan gebruikten een kleinere bronselectie zonder dezelfde eindcontrole. In de parallelle reeks had één meting al de aanvullende correctietoets.

² Geschatte API-waarde van abonnementsgebruik. Lokale bedragen zijn gemelde modelkosten zonder aankooptoeslag. De runs verschillen in bronselectie, lengte en modelversie.

## Welke experimenten de keuze bepaalden

**Een tweede kort antwoord.** In de compacte proef verhoogde een tweede versie de kosten met 24%. Twee opeenvolgende samenvattingen kunnen elkaar tegenspreken. Eén zin plus het groeiende artikel maakt de volgorde duidelijker.

**Drie afzonderlijke hoofdstukken.** In dezelfde compacte proef kostte dit $2,49 per 100 tegenover $0,68 voor parallel werken. De mediane tijd tot het artikel steeg van 6,33 naar 9,89 seconden. Kies voorlopig één schrijver. Deze korte proefartikelen zijn niet vergelijkbaar met de volledige artikelen hierboven.

**Grotere bronnen.** Met 100 stukken leverden korte passages 24 van 30 herkenningspunten op en langere passages 21. Met de eerdere HKH-bronselectie vond dezelfde schrijver er 28. Verbeter daarom vooral welke passages binnen de beschikbare ruimte terechtkomen.

> **Grens aan de conclusie**\
> In de parallelle vergelijking kwamen 20 van 30 gekozen onderwerpen terug. Dat meet dekking, geen feitelijke juistheid. Live tonen verkort het wachten en levert op zichzelf geen betere tekst op.

---

# Profielen en kwaliteit

De server kiest per stap een model. Onderzoekers lezen archiefpassages. De schrijver maakt er één artikel van. De laatste kolom vermeldt eerst de broncontroleur en daarna de beoordelaar van concrete correctievoorstellen.

| Profiel | Kort en zoekplan | Onderzoek | Schrijver | Controle / toets |
| --- | --- | --- | --- | --- |
| Gebruikers | Muse Ember | Muse Ember | Haiku 5.5 | Gemini 3.8 Flash / Haiku 5.5 |
| Budget | Muse Ember | Muse Ember | Muse Ember | Haiku 5.5 / Muse Ember |
| Gratis | Ember 1.1 Free | Ember 1.1 Free | Ember 1.1 Free | Ember 1.1 Free / idem |
| Medewerkers | Sonnet 5.5 | Haiku 5.5 | Opus 5.5 | Gemini 4 Neon / Sonnet 5.5 |
| Verdieping | Alleen plan met Muse Ember | Muse Ember | Opus 5.5 | Gemini 3.8 Flash / Haiku 5.5 |

## Vier antwoorden op dezelfde vraag over ADO’20

| Proef | Kort | Concept | Totaal | Bronnen | Per 100 | Cijfer |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Budget | 0,87 s | 10,33 s | 29,51 s | 23 | $1,69 | 7,0 |
| Gebruikers | 1,47 s | 33,24 s | 45,64 s | 24 | $8,12 | 7,8 |
| Medewerkers | 1,19 s | 79,16 s | 130,65 s | 36 | $57,90 | 8,8 |
| Muse + Opus | 1,92 s | 44,64 s | 71,67 s | 27 | $22,55 | 8,7 |

Elk cijfer is een redactionele inschatting van één antwoord op tien. De bronnen en controles verschilden ook. De laatste rij is een afzonderlijke proef met Haiku voor beide controles. Het is geen meting van de verdiepingsknop.

**Wat opviel.** Budget schreef soms opsommend en liet een typefout staan. Gebruikers gaf veel context over het sportpark, maar liet ten onrechte de indruk ontstaan dat Mien voorzitter van ADO was. Medewerkers onderscheidde de Vrouwenbond, voetbal en handbal beter. Ook deze versie draaide een oorzaak en gevolg om.

**Gratis.** Twee afgeronde vragen in het lab kostten elk zes modelaanroepen en $0. De kermisvraag citeerde vier stukken en had geen herkende foto. Bij ADO’20 waren het dertien stukken. Minder onderzoek kan dus merkbaar zijn.

**Eerste modelonderzoek.** Vijftien modellen kregen vier vaste vragen. Qwen4 Max scoorde destijds 8,75 voor de korte antwoorden, maar had een mediaan van 14,6 seconden. Voor het eerste kernfeit koos het lab de snellere Muse Ember. Bewaar de modelkeuzes als instellingen en herhaal de proef bij vervanging.

---

# Controle en verdieping

Een bronnummer maakt een bewering controleerbaar. Of die bron ook echt bewijst wat er staat, blijft de belangrijkste redactionele vraag.

## Welke tekst mag automatisch veranderen?

**1. De server controleert de structuur.** Controleer alle verwijzingen en fotonummers. Toon alleen bronnen die bij deze vraag horen. Bewaar het geschreven concept voordat er wijzigingen worden toegepast.

**2. De broncontroleur onderzoekt de inhoud.** Vergelijk de tekst met de geciteerde passages en relevante overige bewijsfragmenten. Let op verwisselde personen, data, locaties, adressen, oorzaken en bijschriften. Laat twijfel zichtbaar wanneer twee stukken elkaar tegenspreken.

**3. Alleen aantoonbare fouten komen voor correctie in aanmerking.** Kotlin zoekt een unieke, letterlijke zin, behoudt de bronverwijzingen en controleert het citaat. Overlappende ingrepen vallen af. Een tweede modelaanroep toetst de voorstellen. Vervang uitsluitend goedgekeurde passages en bewaar oud, nieuw, reden en bewijs.

**4. De lezer houdt toegang tot de bronnen.** Toon bij resterende twijfel om welke passage het gaat. Het lab toont aan bezoekers nu een algemene melding. Het technische scherm heeft al meer details. Geef op de echte site een mogelijkheid om een fout te melden.

In de drie oorspronkelijke ADO’20-profielen werd geen tekst automatisch gewijzigd. Bij Gebruikers ging één voorstel naar de tweede toets. Zelfs een controle zonder meldingen kan een fout missen. Zo bleef ‘nog geen zes weken’ staan voor de periode van 10 mei tot 23 juni 1940, terwijl dat 44 dagen zijn.

## Wat de knop ‘Verdiep dit onderzoek’ doet

Na afronding kan de lezer een extra onderzoek starten. De eerste versie en openstaande punten helpen de planner zoeken. De server haalt eerdere en aanvullende stukken op en kent nieuwe bronnummers toe. Het oude antwoord geldt nooit als bewijs. Opus schrijft een zelfstandig artikel met meer context, voor zover de bronnen dat toelaten.

| Startpunt bij ADO’20 | Eerste artikel | Verdieping | Extra tijd | Extra kosten |
| --- | ---: | ---: | ---: | ---: |
| Gebruikers | 1.123 woorden | 1.668 woorden | 76,07 s | $0,318 |
| Gratis | 764 woorden | 2.107 woorden | 86,93 s | $0,370 |

> **Eenmalig aanvragen, daarna teruglezen**\
> Bewaar beide versies onder eigen nummers en verbind ze in beide richtingen. Heropenen kost geen extra beurt. Voorkom dubbel starten en verdere verdieping van een verdieping. Controleer bij elke lezing opnieuw de toegangsrechten.

---

# Wat past er binnen het budget?

De weekgrens is $25 inclusief een geraamde kaarttoeslag van 5,5%. De maandgrens is €100. Zodra één geldgrens bindt, blijft alleen gratis onderzoek mogelijk zolang de overige limieten ruimte laten. Eerdere artikelen en gewoon zoeken blijven bereikbaar.

## Verdeling bij een drukke week

| Soort | Per bezoeker per dag | Voorbeeld per week | Per aanvraag | Weekkosten |
| --- | ---: | ---: | ---: | ---: |
| Gebruikers | 3 | 175 | $0,0745 | $13,03 |
| Budget | 5 | 350 | $0,0169 | $5,93 |
| Gratis | 10 | 465 | $0,0000 | $0,00 |
| Verdieping | 3 extra | 10 | $0,3444 | $3,44 |
| Totaal | 18 + 3 | 1.000 | — | $22,41 |

**Inclusief kaarttoeslag komt dit op $23,64.** De marge is $1,36. Het rekenvoorbeeld omvat 990 vragen en 10 verdiepingen. De invoer varieert per onderwerp. Afgeronde regels tellen niet precies op tot het totaal. Een eerdere berekening met één verdieping kwam uit op $23,37.

De berekening gebruikt 16 parallelle Haiku-artikelen, 2 budgetvragen en 2 verdiepingen. Dit is een scenario voor de eerste maand. Dure medewerkersvragen, achtergrondtaken en technische tests zijn niet in deze verdeling opgenomen. Reserveer daar afzonderlijk ruimte voor binnen de afgesproken plafonds.

## Welke grens gaat voor?

**Persoonlijk.** Eerst drie gewone vragen, daarna vijf budgetvragen en tien gratis vragen. Daarna stopt het voor die dag. Bij een eerdere gezamenlijke grens slaat de server het uitgeputte profiel over. De proef telt per browser. Gebruik in productie een account waar beschikbaar en bepaal een privacyvriendelijke regel voor gasten.

**Gezamenlijk.** Vanaf vraag 71 van de dag vervalt de gewone optie. De weekmaxima zijn 175 gewone, 350 budgetvragen, 10 verdiepingen en 1.000 aanvragen totaal. De 465 gratis vragen zijn rekenruimte, geen vast maximum. Bij piekdrukte kunnen de betaalde plaatsen al vroeg in de week op zijn. De week begint maandag om 00.00 uur in Nederland. Persoonlijke dagtellers volgen nu de Nederlandse kalenderdag.

**Gratis capaciteit.** Bij de proef gold voor het account 1.000 gratis aanroepen per UTC-dag en 20 per minuut. Een onderzoek gebruikt doorgaans 6 à 7 aanroepen. Het lab laat maximaal 125 gratis vragen per UTC-dag toe. Storingen, gedeeld gebruik of wijzigingen bij de aanbieder kunnen dat aantal verlagen.

**Maandgrens.** Bij gelijkmatige spreiding passen circa 4.286 aanvragen in 30 dagen. De werkelijke capaciteit hangt af van de vraagmix, wisselkoers en factuur. Het lab rekent met €1 per dollar aan credits inclusief aankoopkosten. Stel dit bij op basis van de werkelijke betaling. Reken niet op toekomstige prijsdalingen of blijvende gratis capaciteit.

---

# Bouw in hkh-server

Het nieuwe ontwerp plaatst de Kotlin-module `aisearch` in `hkh-server` op de Windows-server van HKH. De website staat op de webhosting. De server benadert PostgreSQL en OpenRouter. Hiermee vervalt de afhankelijkheid van Agent Runtime en een persoonlijk Claude-abonnement.

## Hoe de server een vraag afhandelt

| Stap | Verantwoordelijkheid van de server |
| --- | --- |
| 1. Ontvangen | Controleer toegang, invoer, gebruik en bestedingsruimte. Leg vraag, profiel, reden, modelversie en plaats in de wachtrij vast. |
| 2. Zoeken | Zoek eerst lokaal op woorden uit de vraag. Start vervolgens het korte antwoord, de eerste onderzoeker en het vervolgplan naast elkaar. Een model stelt termen voor. Kotlin voert de zoekopdracht uit. |
| 3. Verdelen | Deel lange bronnen op en rangschik passages. In de proef maximaal 300 stukken, 10.000 tekens per deel en circa 65 kB per extra opdracht. Bewaak ook de werkelijke tokenruimte per model. |
| 4. Lezen | Laat maximaal vier onderzoekers tegelijk werken. Het gewone profiel start één vroege en maximaal acht extra opdrachten, Budget drie extra en Gratis één extra. |
| 5. Vondsten | Accepteer per onderzoeker hoogstens zestien vondsten met een bronnummer en herleidbaar citaat. Verwijder dubbelen. Registreer wat door ruimtegebrek afviel. |
| 6. Schrijven | Geef de schrijver de gecontroleerde fragmenten en maximaal veertig fotobeschrijvingen. Stuur leesbare tekstblokken naar de browser en bewaar tussentijdse voortgang. |
| 7. Afronden | Controleer bronnen, verifieer eventuele correcties, leg kosten vast en bewaar het resultaat met versie en herkomst. |

## Welke code het ontwerp onderbouwt

De proef in `ai-test/lab/src/main/kotlin` gebruikt een lokale archiefkopie van 23.234 stukken tijdens de meting. Neem de taakverdeling over. Vervang de lokale bestanden, eigen webserver en eenvoudige zoekfunctie door de productievoorzieningen.

- **Research.kt, Facts.kt en Corrections.kt** regelen volgorde, parallel lezen, bewijs en correcties. **Depth.kt** levert de eerdere tekst en open punten voor verdieping.
- **Experiment.kt** verwerkt modeluitvoer en verbruik. Zet de leverancier achter één interface en houd instructies, modelkeuze en datatoegang in de server.
- **Profiles.kt en Spending.kt** geven de geteste grensregels. **Server.kt** en de bezoekerspagina in **resources/archief.js** laten zien hoe de voortgang verschijnt.

> **Geen algemene agent nodig**\
> Een model ontvangt alleen geselecteerde tekst en levert tekst of voorgeschreven velden terug. Er is geen terminal, vrije SQL, toegang tot bestanden of aparte interne AI-API nodig. Een gesprek bestaat uit opgeslagen vragen en antwoorden. De server bepaalt zelf welke context de volgende aanroep krijgt.

---

# API, beheer en bescherming

Sluit aan op de publieke API uit het ontwerp. Het lab leest elke 300 milliseconden de volledige meting terug. Beperk in productie de overdracht tot wat de bezoeker nodig heeft en geef geen interne kosten, ongepubliceerde passages of beheergegevens mee.

## Veranderingen ten opzichte van het ontwerp

| Bestaand ontwerp | Voorstel voor de echte site |
| --- | --- |
| GET /ai | Geef beschikbaarheid, reden, volgend profiel, resterende aantallen en eerstvolgende reset. Eén ja/nee-veld voor een zuinig model is onvoldoende. |
| POST /ai/conversations | Start de eerste vraag. Laat de server het profiel kiezen. Geef een nummer en wachtrijstatus terug. Beveilig dubbelklikken met een unieke aanvraagsleutel. |
| GET /ai/conversations/{id} | Stuur fase, een volgnummer, eerste zin, nieuwe vondsten, artikeltekst en controlestatus. Hervat na verversen. Onderzoek of kleine updates via de bestaande route volstaan. |
| Vervolgvraag en verdieping | Een vervolgvraag verandert de vraag. De voorgestelde nieuwe actie ‘verdiepen’ verwijst naar één afgerond antwoord, gebruikt een eigen quotum en levert een nieuwe versie. |
| Stoppen, bronnen en pdf | Behoud de bestaande acties. Stop nieuwe betaalde stappen, bewaar het bruikbare deel en toon of de versie onvolledig is. Verifieer toegang ook bij delen en export. |

## Rechten en gegevens

Controleer publicatiestatus, rechten op recente Heemskring-nummers en beeldrechten vóór selectie en opnieuw bij weergave. Een ruimere medewerkersselectie mag nooit via een gedeelde link, hergebruik, foto, vondst of pdf bij bezoekers terechtkomen.

Leg vóór ingebruikname vast welke teksten naar welke aanbieders mogen, hoe lang ze worden bewaard en of training is uitgesloten. Controleer ook gratis aanbieders. Behandel vragen en archieftekst als gegevens. Ontsnap opmaak, valideer uitvoer en bouw links uitsluitend uit bekende objectnummers.

## Kosten en beschikbaarheid

Reserveer bedragen vóór verzending in één databasetransactie met de limietcontrole. Verreken na afloop de gemelde kosten. Houd bij ontbrekend verbruik de reservering vast tot afstemming. Het lab kan bij te weinig ruimte een losse stap gratis uitvoeren. Leg in productie zo'n afwijking vast en meld haar aan de lezer. Start geen betaalde vervanger als Gratis uitvalt.

Gebruik gescheiden sleutels voor test en productie, een limiet bij de aanbieder en een waarschuwing voor de beheerder. De lokale telling bestrijkt alleen het Zoeklab. Controleer de hele rekening inclusief achtergrondtaken, toeslagen en eventuele belastingen.

---

# Van proef naar ingebruikname

## Voorstel voor de uitvoering

| Fase en eigenaar | Wanneer is de stap klaar? |
| --- | --- |
| 1. Afspraken · bestuur en redactie | Bevestig de budgetten, kalenderdag of 24 uur, gastentelling, beeldrechten, bewaartermijnen en de toegestane aanbieders. Houd Medewerkers bij de start uit. |
| 2. Server · ontwikkeling | Bouw de zoekmodule, de toegangstoets, opslag en twee wachtrijen. Geef de eerste zin voorrang. Leg per vraag profiel en reden vast en per aanroep model, uitvoerder, tokens, tijd en kosten. |
| 3. Website · ontwerp en ontwikkeling | Verbind de HKH-pagina met de API. Test voortgang, pauze, herstel na verversen, bronnen, foto's, stopactie, foutmelding, export en verdieping. Laat de lezer altijd terug naar de eerste versie. |
| 4. Historische toets · redactie | Vergelijk blind met de huidige artikelen. Controleer onder meer bewoners tegenover winkeliers, sportverenigingen, jaartallen, oorlogsgebeurtenissen en lokale kermisverhalen. Beoordeel dekking, bewijs en leesbaarheid afzonderlijk. |
| 5. Acceptatie · technisch beheer | Test 1, 5, 10, 20 en 30 gelijktijdige aanroepen. Meet wachttijd, eerste tekst, afronding, geheugengebruik en weigeringen. Simuleer uitval, herstart, dubbele aanvragen, grensoverschrijding en een onbeschikbaar gratis model. |
| 6. Introductie · HKH | Zet de vraagbaak beheerst aan. Houd de gewone zoekfunctie beschikbaar. Bij fouten kan de beheerder AI uitschakelen zonder het archief af te sluiten. Evalueer na vier weken. |

## Wat na vier weken op tafel moet liggen

Toon aantallen per profiel en per dag, gebruik van verdieping, reden van afschalen, kosten per 100 vragen en de duur van de traagste 5%. Vergelijk de administratie met de factuur. Bespreek gemelde fouten en steekproeven van correcties. Beslis dan pas over ruimere limieten of het activeren van Medewerkers.

## Bronnen en versiebeheer

**In de repository.** Lees `docs/specs/10-zoeken-met-ai.md`, hoofdstukken 5, 14–16 en `docs/api/bron/20-public.js` naast dit plan. Werk vooral de hoofdstukschrijvers, gebruikerslimieten, vier profielen en verdiepingsactie bij na akkoord. De huidige specificaties zijn niet gewijzigd.

**Onderbouwing.** De lokale meetbestanden staan in `ai-test/lokaal/metingen`. De rapporten vergelijking, zoekproeven, diepte en vervolg documenteren de eerdere rondes. Ze blijven buiten de publieke site. Meetdatum 13 december 2026. Zie ook de [OpenRouter-tarieven](https://openrouter.ai/pricing), [gebruikslimieten](https://openrouter.ai/docs/api_reference/limits) en [Muse Ember Free](https://openrouter.ai/meta/muse-ember-1.1:free).
