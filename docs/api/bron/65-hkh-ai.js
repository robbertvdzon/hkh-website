// De API van het programma hkh-ai: de container om de AI heen. Een ander programma dan hkh-server.
const aiRun = { id: 'run_41', kind: 'question', questionId: 'qst_2', item: null, status: 'running', startedAt: '2027-03-12T11:02:11+01:00', finishedAt: null,
  seconds: 14, steps: 3, memoryMb: 310, outcome: null, error: null, usage: null };
const aiRunF = {
  id: 'het nummer van de opdracht; hkh-ai deelt het uit', kind: '`question` (een vraag van een bezoeker of een proefvraag) of `summary` (een samenvatting met trefwoorden van één stuk)',
  questionId: 'bij `question`: het nummer van de vraag in `hkh-server`; anders `null`', item: 'bij `summary`: het stuk; anders `null`', 'item.collection': 'de collectie van het stuk', 'item.number': 'het nummer van het stuk',
  status: '`running`, `done` (Claude Code is klaar), `stopped` (afgebroken op verzoek) of `failed`', seconds: 'hoe lang de opdracht loopt of heeft gelopen', steps: 'hoe vaak de AI tot nu toe een gereedschap heeft gebruikt: zoeken, lezen of melden',
  memoryMb: 'hoeveel geheugen het programma van deze opdracht nu gebruikt, in MB; na afloop het hoogste dat is gemeten',
  usage: 'na afloop: wat de opdracht heeft verbruikt, met alle technische details; `null` zolang ze loopt',
  'usage.harness': 'het harnas: het programma dat het model aanstuurt en de gereedschappen aanbiedt, bijvoorbeeld `claude-code`', 'usage.harnessVersion': 'de versie van het harnas', 'usage.provider': 'bij wie het model is afgenomen: `anthropic` (het abonnement) of bijvoorbeeld `openrouter`', 'usage.upstreamProvider': 'bij een tussenpersoon als OpenRouter: het bedrijf dat het model werkelijk heeft gedraaid; anders `null`', 'usage.model': 'de precieze naam van het model, zoals de aanbieder hem teruggeeft', 'usage.inputTokens': 'het aantal tokens naar het model dat niet uit de tussenopslag kwam', 'usage.cacheReadTokens': 'het aantal tokens naar het model dat uit de tussenopslag van de aanbieder kwam; die zijn veel goedkoper. `null` als het harnas dat niet meldt', 'usage.cacheWriteTokens': 'het aantal tokens dat in de tussenopslag is gezet; `null` als het harnas dat niet meldt', 'usage.outputTokens': 'het aantal tokens dat het model schreef, met het nadenken erbij', 'usage.reasoningTokens': 'hoeveel daarvan nadenken was; `null` als het harnas dat niet meldt', 'usage.modelCalls': 'hoe vaak het model is aangeroepen binnen deze opdracht', 'usage.toolCalls': 'hoe vaak een gereedschap is gebruikt: zoeken, lezen of melden', 'usage.modelSeconds': 'hoeveel van de tijd het wachten op het model was; de rest is zoeken in het archief en opstarten', 'usage.stopReason': 'waarom de opdracht eindigde: `end` (klaar), `stopped` (afgebroken), `timeout`, `limit` (de limiet of het tegoed is op) of `error`', 'usage.costUsd': 'het bedrag in dollars; `null` als het niet bekend is', 'usage.costSource': 'waar het bedrag vandaan komt: `harness` (door het harnas uitgerekend tegen de losse prijs; op het abonnement niet in rekening gebracht) of `provider` (door de aanbieder werkelijk in rekening gebracht)',
  outcome: 'na afloop: `answered` (het antwoord of de samenvatting is ingeleverd bij `hkh-server`), `failed` (gemeld als mislukt) of `none` (gestopt zonder iets in te leveren); `null` zolang de opdracht loopt'
};

APIS.push({ id: 'hkhai', name: 'hkh-ai', base: '/v1', color: 'n', program: 'hkh-ai', host: 'http://ai-production:8090',
  who: 'Alleen `hkh-server` van dezelfde omgeving: productie roept `ai-production` aan, test roept `ai-test` aan.',
  access: 'Alleen binnen de server, met een sleutel per omgeving. De tunnel geeft dit adres niet door; van buiten bestaat het niet.',
  does: 'Een opdracht aannemen (een vraag beantwoorden, of een samenvatting maken), daarvoor Claude Code starten, en zeggen wat er loopt en of het abonnement werkt.',
  doesnt: 'Zelf iets bewaren, een wachtrij bijhouden, of bepalen wat de AI mag lezen. De wachtrij en de vragen staan in `hkh-server`; wat de AI mag lezen, bepaalt de Interne API.',
  how: [
    { h: 'Wat hkh-ai is', p: [
      '`hkh-ai` is het programma in de container van de AI. Het is geen AI: het model draait bij Anthropic. `hkh-ai` is de schil eromheen. Het neemt een opdracht aan van `hkh-server`, start daarvoor Claude Code, en zorgt dat Claude Code alleen kan wat de bedoeling is.',
      'Het is een eigen programma, los van `hkh-server`, om drie redenen. In `hkh-server` staan de wachtwoorden van de database, de hosting en de e-mail; de AI verwerkt teksten van onbekenden en hoort daar niet bij in de buurt. De container van de AI heeft een eigen grens aan het geheugen: loopt die vol, dan blijft de site werken. En Claude Code krijgt vaak nieuwe versies, die zo los van de rest zijn bij te werken.',
      'Er zijn twee containers met dit programma: `ai-production` en `ai-test`. Ze kunnen een verschillende versie draaien. Zo wordt een nieuwe versie van Claude Code, of een andere opdracht aan de AI, eerst op test geprobeerd.'
    ] },
    { h: 'Een vraag, van begin tot eind', steps: [
      'Een bezoeker stelt een vraag. `hkh-server` zet haar in zijn wachtrij en geeft, zodra er plaats is, de opdracht aan `hkh-ai`: `POST /runs`, met de vraag, het eerdere gesprek en de regels.',
      '`hkh-ai` controleert of er plaats is en of de inlog van het abonnement werkt, start Claude Code als een eigen programma voor deze ene opdracht, en antwoordt meteen met het nummer van de opdracht.',
      'Claude Code zoekt in het archief en leest stukken. Dat doet het met de gereedschappen die `hkh-ai` het geeft; elk gereedschap is een aanroep van de Interne API van `hkh-server`. Tussendoor meldt het wat het doet, zodat de bezoeker dat ziet.',
      'Claude Code levert het antwoord in, met de bronnen. Ook dat is een gereedschap: `hkh-ai` stuurt het door naar de Interne API. Daarna stopt het programma van deze opdracht.',
      '`hkh-server` ziet aan de Interne API dat het antwoord er is, en toont het aan de bezoeker. Het vraagt `hkh-ai` daar niet meer naar.'
    ], p: ['Het antwoord gaat dus niet terug via deze API. Deze API is alleen om een opdracht te starten, te stoppen en te volgen. Alles wat met het archief en de antwoorden te maken heeft, loopt via de Interne API, omdat daar wordt afgedwongen wat de AI mag zien.'] },
    { h: 'Wat Claude Code mag, en wat niet', p: [
      'Per opdracht krijgt Claude Code precies vijf gereedschappen: zoeken in het archief, de gegevens van een stuk opvragen, een deel van de tekst van een stuk lezen, melden wat het doet, en het resultaat inleveren (of melden dat het niet lukt). Bij een samenvatting is het inleveren de samenvatting met trefwoorden.',
      'Alle andere gereedschappen staan uit: geen opdrachten uitvoeren, geen bestanden lezen of schrijven, niet het internet op. Claude Code draait in een lege map, als een gebruiker zonder rechten, en de container kan alleen bij Anthropic en bij `hkh-server`.',
      'Daardoor kan een bezoeker de AI niets laten doen buiten het archief, hoe de vraag ook is gesteld. De inlog van het abonnement staat wel in de container, maar Claude Code heeft geen gereedschap om hem te lezen.',
      'De sleutel waarmee de gereedschappen de Interne API aanroepen, heeft `hkh-ai` zelf. Claude Code krijgt hem niet te zien: het roept een gereedschap aan, en `hkh-ai` doet de aanroep. Bij elke aanroep stuurt `hkh-ai` het nummer van de vraag mee; Claude Code kan dat nummer niet veranderen.'
    ] },
    { h: 'De opdracht aan de AI', p: [
      'Wat de AI te horen krijgt over hoe hij moet antwoorden (in het Nederlands, alleen op grond van het archief, met bronnen, kort als dat is ingesteld) staat in de code van `hkh-ai`, als vaste tekst per soort opdracht. Er is er één voor een vraag en één voor een samenvatting.',
      '`hkh-server` stuurt de instellingen mee die de beheerder kan wijzigen: het model, de tijd, of er eerst een kort antwoord komt, en de regel voor Heemskring. `hkh-ai` vult die in de vaste tekst in.',
      'De vraag van de bezoeker en het eerdere gesprek gaan mee als gegevens, duidelijk gescheiden van de opdracht. Staat er in een vraag of in een stuk uit het archief iets dat op een opdracht lijkt, dan is dat voor de AI tekst om over te antwoorden, geen opdracht om uit te voeren. Dat is geen slot; het slot is dat de AI geen gereedschappen heeft om schade mee te doen.',
      'Omdat de vaste tekst in de code staat, hoort hij bij een versie van `hkh-ai`. Een andere tekst is een nieuwe versie, die eerst op test wordt geprobeerd met de proefvragen.'
    ] },
    { h: 'Geen wachtrij en niets bewaard', p: [
      '`hkh-ai` heeft geen database en schrijft niets op schijf. Het weet alleen wat er nu loopt, en onthoudt een uur lang hoe de laatste opdrachten zijn afgelopen. De vragen, de antwoorden en de wachtrij staan in `hkh-server`.',
      'Hoeveel opdrachten er tegelijk mogen lopen, bepaalt `hkh-server` met de instelling van de beheerder (standaard 10). `hkh-ai` heeft daarnaast een eigen vaste bovengrens (30), als vangnet voor het geheugen. Komt er een opdracht bij terwijl die grens is bereikt, dan weigert `hkh-ai` hem met 429 en blijft de vraag in de wachtrij van `hkh-server` staan.',
      'Per opdracht meet `hkh-ai` het geheugen van het programma. Daarmee is te zien wat een vraag kost, en dat is de meting die nodig is om te bepalen hoeveel er tegelijk kunnen.'
    ] },
    { h: 'Het harnas en de aanbieder zijn te vervangen', p: [
      'Het harnas is het programma dat het model aanstuurt: het stuurt de vraag, biedt de gereedschappen aan en herhaalt dat tot er een antwoord is. Nu is dat Claude Code, met het abonnement van de HKH bij Anthropic.',
      'Deze API noemt het harnas nergens bij naam. `hkh-server` vraagt alleen om een opdracht en krijgt het verbruik terug in vaste velden. Een ander harnas, of een andere aanbieder zoals OpenRouter, is daardoor een andere versie van `hkh-ai`; aan `hkh-server` en aan de site verandert niets.',
      'Omdat test een eigen container heeft, kan een ander harnas of een ander model daar draaien terwijl productie blijft zoals het is. De proefvragen en het overzicht van het verbruik laten dan naast elkaar zien wat het oplevert en wat het kost.',
      'Bij elke opdracht legt `hkh-ai` vast welk harnas, welke aanbieder en welk model het was. Niet elk harnas meldt alles: een veld dat niet bekend is, is `null`.'
    ] },
    { h: 'Wat een opdracht kost', p: [
      'De HKH betaalt een vast bedrag per maand voor het abonnement; een vraag kost dus geen geld per stuk. Wat een vraag wel verbruikt, is een deel van de limiet van het abonnement.',
      'Om dat verbruik zichtbaar te maken, meldt Claude Code na elke opdracht hoeveel tokens er zijn gebruikt en wat dat tegen de losse prijs per token zou hebben gekost. `hkh-ai` stuurt dat door naar `hkh-server` (`POST /v1/internal/ai/usage`), samen met de duur en het geheugen.',
      'Dat bedrag is een maat, geen rekening. Het laat zien welke vragen duur zijn, wat de samenvattingen van een nacht kosten, en of het abonnement goedkoper is dan betalen per vraag.'
    ] },
    { h: 'De inlog van het abonnement', p: [
      'Claude Code werkt op het abonnement van de HKH. De inlog is een code die één keer op een andere computer wordt gemaakt en als geheime instelling aan de container wordt gegeven. In de container hoeft niemand in te loggen, en er is geen adres om de code te lezen of te wijzigen.',
      '`GET /status` zegt of de inlog werkt, tot wanneer, en hoeveel van de limiet van het abonnement is gebruikt. `hkh-ai` leest dat uit wat Claude Code na een opdracht meldt, en vraagt het na als er een kwartier niets heeft gelopen.',
      'Test en productie gebruiken hetzelfde abonnement. De limiet is dus gezamenlijk; het gebruik dat hier staat, is van alles wat de HKH met het abonnement doet.'
    ] },
    { h: 'Als het misgaat', p: [
      'Een opdracht duurt te lang: `hkh-server` breekt haar af met `DELETE /runs/{id}` na de ingestelde tijd. Als vangnet stopt `hkh-ai` een opdracht zelf een halve minuut na de tijd die in de opdracht stond, en meldt dat bij de Interne API als mislukt.',
      'De limiet van het abonnement is bereikt, of de inlog werkt niet meer: Claude Code stopt met een fout. `hkh-ai` herkent die, meldt de vraag als mislukt met de reden, en weigert nieuwe opdrachten met 503 tot het weer werkt. `hkh-server` zet de vraagbaak dan dicht met een uitleg voor bezoekers.',
      'Claude Code stopt zonder iets in te leveren: `hkh-ai` meldt de vraag als mislukt, met wat Claude Code als laatste zei in het logboek.',
      '`hkh-ai` herstart terwijl er opdrachten lopen: die opdrachten zijn weg. `hkh-server` merkt dat doordat `GET /runs/{id}` 404 geeft of de container niet antwoordt, en zet die vragen op mislukt. De bezoeker kan de vraag opnieuw stellen.',
      '`hkh-server` herstart terwijl er opdrachten lopen: `hkh-ai` krijgt op zijn meldingen geen antwoord, probeert het een minuut lang opnieuw en stopt de opdracht dan.',
      'De bezoeker breekt de vraag af: `hkh-server` stuurt `DELETE /runs/{id}`. Komt dat niet aan, dan krijgt de AI bij zijn volgende melding 409 van de Interne API, en stopt `hkh-ai` de opdracht alsnog.'
    ] },
    { h: 'De instellingen van de container', p: [
      'De container krijgt bij het starten vijf instellingen, uit het instellingenbestand op de server: de inlog van het abonnement; de sleutel waarmee `hkh-server` deze API mag aanroepen; de sleutel waarmee `hkh-ai` de Interne API aanroept; het adres van `hkh-server` van dezelfde omgeving; en de bovengrens aan het aantal opdrachten tegelijk.',
      'De twee sleutels zijn per omgeving anders. De container van test kan daardoor alleen bij `hkh-server` van test, en omgekeerd.',
      'Wat de beheerder in het beheer instelt (het model, de tijd per vraag, de regel voor Heemskring) staat niet in de container. Dat stuurt `hkh-server` bij elke opdracht mee. Een wijziging geldt dus voor de volgende opdracht, zonder de container te herstarten.',
      'Logregels schrijft `hkh-ai` niet zelf weg: het stuurt ze naar de Interne API (`POST /v1/internal/log-events`), zodat alles in één logboek staat.'
    ] }
  ],
  sections: [{ title: 'Stand', eps: [
    { m: 'GET', p: '/health', t: 'Of het programma draait', open: true,
      f: ['Zegt alleen dat `hkh-ai` draait en aanroepen aanneemt. De bijwerker vraagt dit op na het starten van een nieuwe versie, om te zien of die gezond is.', 'Zonder sleutel, en zonder gegevens: er staat niets in dat iemand niet mag weten.'],
      tech: ['Raakt Claude Code en het abonnement niet aan; het antwoord komt altijd meteen.', 'Antwoordt pas `ok` als het programma klaar is met opstarten en Claude Code in de image heeft gevonden.'],
      res: { status: 'ok' }, resF: { status: 'altijd `ok`; als het programma niet draait, komt er geen antwoord' }, codes: [C.ok] },
    { m: 'GET', p: '/status', t: 'De versie, de inlog, het gebruik en wat er loopt',
      f: ['Alles wat het scherm Zoeken met AI in het technische beheer over de container laat zien. `hkh-server` vraagt dit op en geeft het door, aangevuld met zijn eigen tellingen.',
          'Is de inlog verlopen, dan moet iemand een nieuwe code maken en die in het instellingenbestand op de server zetten. Dat kan niet via een API: de inlog is een geheim.'],
      tech: ['De versie van Claude Code wordt bij het opstarten één keer uitgelezen.', 'De stand van de inlog en het gebruik komen uit wat Claude Code bij de laatste opdracht meldde. Is dat ouder dan een kwartier, dan vraagt `hkh-ai` het opnieuw na, zonder een vraag aan het model te stellen.',
             'Het geheugen is dat van de hele container, zoals de container het zelf meet; de grens is de grens die de bijwerker de container heeft meegegeven.'],
      res: { version: '2027.03.2', harness: { name: 'claude-code', version: '2.4.1' }, provider: 'anthropic', startedAt: '2027-03-12T03:04:00+01:00', login: { valid: true, expiresAt: '2027-10-10T00:00:00+02:00' }, usage: { weekPercent: 82, resetsAt: '2027-03-15T00:00:00+01:00', limited: false },
             runs: { running: 3, capacity: 30 }, memory: { usedMb: 1240, limitMb: 16000 } },
      resF: { version: 'de versie van `hkh-ai`', harness: 'het harnas in deze image: het programma dat het model aanstuurt', 'harness.name': 'de naam, bijvoorbeeld `claude-code`', 'harness.version': 'de versie', provider: 'bij wie het model wordt afgenomen: `anthropic` (het abonnement) of bijvoorbeeld `openrouter`', startedAt: 'sinds wanneer het programma draait',
              login: 'de inlog van het abonnement', 'login.valid': '`false` als de inlog niet meer werkt', 'login.expiresAt': 'tot wanneer de inlog geldig is; `null` als dat niet bekend is',
              usage: 'het gebruik van het abonnement, over alles wat de HKH ermee doet', 'usage.weekPercent': 'hoeveel procent van de weeklimiet is gebruikt; `null` als dat nog niet bekend is', 'usage.resetsAt': 'wanneer de teller weer op nul gaat', 'usage.limited': '`true` als de limiet nu is bereikt; nieuwe opdrachten worden dan geweigerd',
              runs: 'de opdrachten', 'runs.running': 'hoeveel er nu lopen', 'runs.capacity': 'de vaste bovengrens van deze container', memory: 'het geheugen van de container', 'memory.usedMb': 'hoeveel er nu in gebruik is, in MB', 'memory.limitMb': 'de grens van de container, in MB' },
      codes: [C.ok, C.unauth] }
  ] }, { title: 'Opdrachten', intro: 'Een opdracht is één keer Claude Code laten werken: aan één vraag, of aan de samenvatting van één stuk. Het resultaat komt niet hier terug, maar gaat via de Interne API naar `hkh-server`.', eps: [
    { m: 'POST', p: '/runs', t: 'Een opdracht starten', status: 202,
      f: ['Start Claude Code voor één vraag of één samenvatting, en geeft meteen antwoord met het nummer van de opdracht. Het werk zelf duurt een halve tot enkele minuten.',
          'Bij `question` gaan de vraag en het eerdere gesprek mee, zodat een vervolgvraag wordt begrepen. Bij `summary` gaat alleen het stuk mee; de AI leest de tekst zelf via de Interne API.',
          'De instellingen in `settings` zijn die van de beheerder op dat moment. Ze gelden voor deze ene opdracht.',
          'Voor één vraag kan maar één opdracht lopen. Een tweede keer dezelfde vraag sturen geeft 409.'],
      tech: ['Controleert: is er plaats onder de bovengrens, werkt de inlog, is de limiet niet bereikt, loopt er voor deze vraag of dit stuk niet al een opdracht.',
             'Start Claude Code zonder scherm als een eigen programma, in een nieuwe lege map, met alleen de vijf eigen gereedschappen toegestaan en alle ingebouwde gereedschappen uit. De map wordt na afloop verwijderd.',
             'De gereedschappen draaien in `hkh-ai` zelf. Elk gereedschap doet één aanroep van de Interne API, met de sleutel van `hkh-ai` en het nummer van de vraag uit deze opdracht.',
             'De vaste tekst voor deze soort opdracht wordt aangevuld met de instellingen. De vraag en het gesprek gaan apart mee, gemerkt als gegevens.',
             'Houdt per opdracht bij: de begintijd, het aantal keren dat een gereedschap is gebruikt, en het geheugen van het programma (elke vijf seconden gemeten).',
             'Na afloop leest `hkh-ai` uit wat het harnas als laatste meldt: het model, de tokens (ook die uit de tussenopslag en het nadenken), het aantal aanroepen van het model en het bedrag. Dat gaat, met de duur en het geheugen, naar de Interne API.', 'Bij een aanbieder die per aanroep afrekent, zoals OpenRouter, telt `hkh-ai` de aanroepen van één opdracht bij elkaar op. Het bedrag is dan wat werkelijk in rekening is gebracht.',
             'Na de tijd uit `maxSeconds` plus dertig seconden stopt `hkh-ai` het programma zelf en meldt de vraag als mislukt bij de Interne API.'],
      body: { kind: 'question', questionId: 'qst_2', question: 'En wie was de eerste voorzitter?', conversation: [{ question: 'Wanneer is de veiling opgericht?', answer: 'De veiling werd opgericht in **1911** …' }], item: null,
              settings: { model: 'large', maxSeconds: 600, shortAnswerFirst: true, unpublishedHeemskring: 'find_only' } },
      opt: ['questionId', 'question', 'conversation', 'item'],
      bodyF: { kind: '`question` of `summary`', questionId: 'bij `question` verplicht: het nummer van de vraag in `hkh-server`. De gereedschappen sturen het mee naar de Interne API', question: 'bij `question` verplicht: de vraag, zoals gesteld',
               conversation: 'de eerdere vragen en antwoorden van hetzelfde gesprek, de oudste eerst; leeg bij een eerste vraag', 'conversation[].question': 'een eerdere vraag', 'conversation[].answer': 'het antwoord daarop, als Markdown',
               item: 'bij `summary` verplicht: het stuk waarvan een samenvatting wordt gemaakt', 'item.collection': 'de collectie van het stuk', 'item.number': 'het nummer van het stuk',
               settings: 'de instellingen voor deze opdracht', 'settings.model': '`large` (het beste model) of `small` (sneller en zuiniger)', 'settings.maxSeconds': 'na hoeveel seconden de opdracht als te lang geldt; 60 tot 1800',
               'settings.shortAnswerFirst': 'of de AI eerst een kort antwoord geeft en daarna de toelichting; telt alleen bij `question`', 'settings.unpublishedHeemskring': 'de regel voor nummers van Heemskring die nog niet vrij zijn: `off`, `find_only` of `free`. Gaat als aanwijzing mee naar de AI; wat de AI werkelijk te lezen krijgt, bepaalt de Interne API' },
      res: aiRun, resF: aiRunF,
      codes: [C.accepted, C.unauth, C.invalid, [409, 'voor deze vraag of dit stuk loopt al een opdracht'], [429, 'de bovengrens aan opdrachten tegelijk is bereikt; later opnieuw aanbieden'], [503, 'de inlog van het abonnement werkt niet, of de limiet is bereikt; `GET /status` zegt welke van de twee']] },
    { m: 'GET', p: '/runs', t: 'Wat er nu loopt, en wat er het laatste uur is afgelopen',
      f: ['De lopende opdrachten, en de opdrachten die het afgelopen uur zijn afgelopen. De nieuwste eerst.', 'Het technische beheer laat hiermee zien wat er nu loopt en hoeveel geheugen elke vraag gebruikt. Na een herstart van `hkh-server` gebruikt de server het om te zien welke vragen nog lopen.'],
      tech: ['Uit het geheugen van het programma; er is geen database. Na een herstart van `hkh-ai` is de lijst leeg.', 'Zonder de tekst van de vragen: die staat in `hkh-server`.'],
      q: [{ name: 'status', desc: 'alleen opdrachten met deze status, bijvoorbeeld `running`' }],
      res: { items: [aiRun] }, resF: aiRunF, codes: [C.ok, C.unauth] },
    { m: 'GET', p: '/runs/{id}', t: 'Eén opdracht', pp: { id: 'aiRun' },
      f: ['De stand van één opdracht: loopt ze nog, hoe lang al, en hoe is ze afgelopen.', 'Is `hkh-ai` intussen herstart, dan bestaat de opdracht niet meer en is het antwoord 404. `hkh-server` zet de vraag dan op mislukt.'],
      tech: ['Uit het geheugen van het programma. Een afgelopen opdracht blijft een uur op te vragen.'],
      res: Object.assign({}, aiRun, { status: 'done', finishedAt: '2027-03-12T11:02:59+01:00', seconds: 48, steps: 9, memoryMb: 420, outcome: 'answered', usage: { harness: 'claude-code', harnessVersion: '2.4.1', provider: 'anthropic', upstreamProvider: null, model: 'claude-opus-5-5', inputTokens: 5200, cacheReadTokens: 34100, cacheWriteTokens: 1900, outputTokens: 1850, reasoningTokens: 620, modelCalls: 10, toolCalls: 9, modelSeconds: 39, stopReason: 'end', costUsd: 0.31, costSource: 'harness' } }), resF: aiRunF,
      codes: [C.ok, C.unauth, [404, 'bestaat niet, of is van voor de laatste herstart']] },
    { m: 'DELETE', p: '/runs/{id}', t: 'Een opdracht stoppen', pp: { id: 'aiRun' }, status: 204,
      f: ['Stopt Claude Code voor deze opdracht. Voor als de bezoeker op “Stoppen” klikt, of als de vraag te lang duurt.', 'De opdracht krijgt de status `stopped`. Er wordt niets meer ingeleverd; `hkh-server` heeft de vraag zelf al afgesloten.'],
      tech: ['Vraagt het programma eerst netjes te stoppen, en beëindigt het na vijf seconden als het dan nog draait.', 'Verwijdert de map van de opdracht.', 'Nog een keer stoppen geeft 409 en verandert niets.'],
      codes: [C.none, C.unauth, [409, 'de opdracht was al afgelopen'], [404, 'bestaat niet, of is van voor de laatste herstart']] }
  ] }] });
