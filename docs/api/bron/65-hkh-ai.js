// De API van het programma hkh-ai: de container om de AI heen. Een ander programma dan hkh-server.
const aiStepNow = (o) => Object.assign({}, aiStep, o);
const aiRun = { id: 'run_41', kind: 'question', questionId: 'qst_2', item: null, status: 'running', phase: 'chapters', startedAt: '2027-03-12T11:02:11+01:00', finishedAt: null,
  seconds: 61, memoryMb: 930,
  steps: [aiStepNow({ step: 'search', part: null, model: 'claude-haiku-5-5', seconds: 12, costUsd: 0.02 }), aiStepNow({ step: 'quick', part: null, seconds: 9, costUsd: 0.04 }), aiStepNow({ step: 'document', part: null, model: 'claude-opus-5-5', seconds: 14, costUsd: 0.11 }),
          aiStepNow({ status: 'running', stopReason: null, costUsd: null }), aiStepNow({ part: 'De eerste jaren', status: 'waiting', stopReason: null, seconds: 0, costUsd: null })],
  outcome: null, error: null, usage: null };
const aiRunF = Object.assign({
  id: 'het nummer van de opdracht; hkh-ai deelt het uit', kind: '`question` (een vraag van een bezoeker of een proefvraag) of `summary` (een samenvatting met trefwoorden van één stuk)',
  questionId: 'bij `question`: het nummer van de vraag in `hkh-server`; anders `null`', item: 'bij `summary`: het stuk; anders `null`', 'item.collection': 'de collectie van het stuk', 'item.number': 'het nummer van het stuk',
  status: '`running`, `done` (alle stappen zijn klaar), `stopped` (afgebroken op verzoek) of `failed`', phase: 'de fase waarin de opdracht nu is: `searching`, `quick`, `document`, `chapters` of `merging`; `null` na afloop',
  seconds: 'hoe lang de opdracht loopt of heeft gelopen', memoryMb: 'hoeveel geheugen de programma\'s van deze opdracht samen nu gebruiken, in MB; na afloop het hoogste dat is gemeten',
  steps: 'de stappen van deze opdracht, in de volgorde waarin ze zijn aangemaakt: wat klaar is, wat loopt en wat wacht. Bij een stap die nog niet klaar is, zijn de tellingen voorlopig',
  outcome: 'na afloop: `answered` (alles is ingeleverd bij `hkh-server`), `quick_only` (alleen het korte antwoord), `failed` (gemeld als mislukt) of `none` (gestopt zonder iets in te leveren); `null` zolang de opdracht loopt',
  usage: 'na afloop: het totaal van het verbruik; `null` zolang de opdracht loopt', 'usage.total': 'het totaal over alle stappen'
}, pre('steps[].', aiStepF), pre('usage.', aiUsageHeadF), pre('total.', aiTotalF));

APIS.push({ id: 'hkhai', name: 'hkh-ai', base: '/v1', color: 'n', program: 'hkh-ai', host: 'http://ai-production:8090',
  who: 'Alleen `hkh-server` van dezelfde omgeving: productie roept `ai-production` aan, test roept `ai-test` aan.',
  access: 'Alleen binnen de server, met een sleutel per omgeving. De tunnel geeft dit adres niet door; van buiten bestaat het niet.',
  does: 'Een opdracht aannemen (een vraag beantwoorden, of een samenvatting maken), haar in stappen uitvoeren met per stap het opgegeven model, en zeggen wat er loopt, wat er wacht en of het abonnement werkt.',
  doesnt: 'Zelf iets bewaren, bepalen welke modellen een bezoeker krijgt, of bepalen wat de AI mag lezen. De vragen, de grenzen en de sets van modellen staan in `hkh-server`; wat de AI mag lezen, bepaalt de Interne API.',
  how: [
    { h: 'Wat hkh-ai is', p: [
      '`hkh-ai` is het programma in de container van de AI. Het is geen AI: de modellen draaien bij de aanbieder. `hkh-ai` is de regisseur eromheen. Het neemt een opdracht aan van `hkh-server`, verdeelt die in stappen, start per stap het harnas met het juiste model, en zorgt dat het harnas alleen kan wat de bedoeling is.',
      'Het is een eigen programma, los van `hkh-server`, om drie redenen. In `hkh-server` staan de wachtwoorden van de database, de hosting en de e-mail; de AI verwerkt teksten van onbekenden en hoort daar niet bij in de buurt. De container van de AI heeft een eigen grens aan het geheugen: loopt die vol, dan blijft de site werken. En het harnas krijgt vaak nieuwe versies, die zo los van de rest zijn bij te werken.',
      'Er zijn twee containers met dit programma: `ai-production` en `ai-test`. Ze kunnen een verschillende versie draaien. Zo wordt een nieuwe versie, een ander harnas of een andere opdracht aan de AI eerst op test geprobeerd.'
    ] },
    { h: 'Een vraag in stappen', steps: [
      '**Zoeken** (`search`). Het model bepaalt wat er in het archief wordt opgezocht, zoekt, leest de stukken die ertoe doen en legt vast wat het heeft gevonden, met de bronnen. Alle volgende stappen werken met die vondsten.',
      '**Het korte antwoord** (`quick`). Een model schrijft uit de vondsten een antwoord van een paar zinnen. `hkh-ai` levert het meteen in; de bezoeker ziet het terwijl de rest wordt geschreven.',
      '**De opzet** (`document`). Een model maakt de indeling van het uitgebreide antwoord: de hoofdstukken, met per hoofdstuk wat erin moet en welke bronnen erbij horen. Staat de instelling op schrijven in één keer, dan schrijft deze stap het hele document en vervallen de volgende twee.',
      '**De hoofdstukken** (`chapter`). Elk hoofdstuk is een eigen stap met een eigen programma. Ze lopen tegelijk, voor zover er plek is.',
      '**Het geheel** (`merge`). Een model maakt van de losse hoofdstukken één document: het haalt herhalingen weg, maakt de overgangen, en schrijft een inleiding en een slot. Dat document levert `hkh-ai` in.'
    ], p: [
      'De volgorde ligt vast in de code van `hkh-ai`. Het harnas bepaalt niet zelf wanneer het een hulpje inzet; dat doet `hkh-ai`. Daardoor zijn de kosten voorspelbaar, is per stap een model te kiezen, volgt de voortgang vanzelf uit de stap, en werkt het hetzelfde met een ander harnas.',
      'Welk model bij welke stap hoort, stuurt `hkh-server` mee in de opdracht. `hkh-ai` kiest zelf geen modellen en kent geen bezoekers of medewerkers: het krijgt vijf modelnamen en gebruikt ze.',
      'Er komt altijd een uitgebreid antwoord, tenzij de vraag wordt gestopt. Een samenvatting van een stuk uit het archief is één stap (`summary`).',
      'Of schrijven in hoofdstukken beter werkt dan schrijven in één keer, is nog te onderzoeken. Daarom is het een instelling. De proefvragen en het overzicht van het verbruik per soort stap laten zien wat het oplevert en wat het kost.'
    ] },
    { h: 'De wachtrij van stappen', p: [
      'Elke lopende stap is een eigen programma en gebruikt geheugen en een deel van de limiet. Een vraag met zes hoofdstukken is op dat moment zes programma\'s. Daarom is er één grens voor alle stappen samen, over alle vragen: `parallelSteps`. Die waarde wordt bepaald na de meting.',
      'Een stap waarvoor geen plek is, wacht in de wachtrij van `hkh-ai`. Die wachtrij staat in het geheugen van het programma.',
      'De wachtrij kent een voorrang. Zoeken en het korte antwoord gaan voor op hoofdstukken, en een samenvatting gaat achteraan. Zo krijgt een nieuwe bezoeker snel zijn korte antwoord, ook als er net vijf vragen aan hun hoofdstukken bezig zijn. Binnen dezelfde voorrang gaat de oudste eerst.',
      'Er zijn dus twee wachtrijen. Vragen wachten in `hkh-server`, tot er minder vragen in behandeling zijn dan `concurrent`. Stappen van vragen die in behandeling zijn, wachten in `hkh-ai`, tot er minder stappen lopen dan `parallelSteps`. De bezoeker ziet de eerste als “er zijn nog 3 vragen voor u”, en de tweede als een hoofdstuk dat op zijn beurt wacht.',
      '`hkh-server` stuurt de waarde van `parallelSteps` met elke opdracht mee; `hkh-ai` gebruikt de laatste die het kreeg. De container heeft daarboven een vaste bovengrens (30), als vangnet voor het geheugen.'
    ] },
    { h: 'Wat het harnas mag, en wat niet', p: [
      'De zoekstap krijgt drie gereedschappen: zoeken in het archief, de gegevens van een stuk opvragen, en een deel van de tekst van een stuk lezen. De schrijfstappen krijgen alleen het lezen, en alleen van de stukken die de zoekstap heeft gekozen.',
      'Alle andere gereedschappen staan uit: geen opdrachten uitvoeren, geen bestanden lezen of schrijven, niet het internet op. Het harnas draait in een lege map, als een gebruiker zonder rechten, en de container kan alleen bij de aanbieder van de modellen en bij `hkh-server`.',
      'Het resultaat van een stap gaat terug naar `hkh-ai`, niet rechtstreeks naar buiten. `hkh-ai` geeft het door aan de volgende stap, en levert het korte antwoord en het document zelf in bij de Interne API.',
      'De sleutel waarmee de Interne API wordt aangeroepen, heeft `hkh-ai` zelf. Het harnas krijgt hem niet te zien: het roept een gereedschap aan, en `hkh-ai` doet de aanroep. Bij elke aanroep stuurt `hkh-ai` het nummer van de vraag mee; het harnas kan dat nummer niet veranderen.',
      'Daardoor kan een bezoeker de AI niets laten doen buiten het archief, hoe de vraag ook is gesteld. De inlog van het abonnement staat wel in de container, maar het harnas heeft geen gereedschap om hem te lezen.'
    ] },
    { h: 'De opdracht aan de AI', p: [
      'Wat een model te horen krijgt over hoe het moet werken (in het Nederlands, alleen op grond van het archief, met bronnen) staat in de code van `hkh-ai`, als vaste tekst per soort stap.',
      'De vraag van de bezoeker en het eerdere gesprek gaan mee als gegevens, duidelijk gescheiden van de opdracht. Staat er in een vraag of in een stuk uit het archief iets dat op een opdracht lijkt, dan is dat voor de AI tekst om over te antwoorden, geen opdracht om uit te voeren. Dat is geen slot; het slot is dat de AI geen gereedschappen heeft om schade mee te doen.',
      'Omdat de vaste tekst in de code staat, hoort hij bij een versie van `hkh-ai`. Een andere tekst is een nieuwe versie, die eerst op test wordt geprobeerd met de proefvragen.'
    ] },
    { h: 'De voortgang', p: [
      '`hkh-server` hoeft de stand niet op te halen. Bij elke verandering meldt `hkh-ai` haar zelf aan de Interne API: de fase, een zin in gewone woorden, en bij de hoofdstukken de lijst met per hoofdstuk of het wacht, loopt of klaar is. De site toont dat meteen.',
      'Binnen een stap meldt `hkh-ai` ook wat het harnas doet, voor zover dat te zien is: “Zoekt in de beeldbank”, “Leest drie artikelen over de veiling”, “Denkt na”, “Schrijft”.',
      'Wie de technische stand wil zien, vraagt `GET /runs/{id}` op: daar staan alle stappen, met het model, de duur, het geheugen en de tokens tot nu toe.'
    ] },
    { h: 'Het harnas en de aanbieder zijn te vervangen', p: [
      'Het harnas is het programma dat het model aanstuurt: het stuurt de tekst, biedt de gereedschappen aan en herhaalt dat tot de stap klaar is. Nu is dat Claude Code, met het abonnement van de HKH bij Anthropic.',
      'Deze API noemt het harnas nergens bij naam. `hkh-server` vraagt alleen om een opdracht en krijgt het verbruik terug in vaste velden. Een ander harnas, of een andere aanbieder zoals OpenRouter, is daardoor een andere versie van `hkh-ai`; aan `hkh-server` en aan de site verandert niets.',
      'Omdat test een eigen container heeft, kan een ander harnas of een ander model daar draaien terwijl productie blijft zoals het is.',
      'Niet elk harnas meldt alles: een veld dat niet bekend is, is `null`.'
    ] },
    { h: 'Wat een opdracht kost', p: [
      'De HKH betaalt een vast bedrag per maand voor het abonnement; een vraag kost dus geen geld per stuk. Wat een vraag wel verbruikt, is een deel van de limiet van het abonnement.',
      'Om dat verbruik zichtbaar te maken, legt `hkh-ai` per stap vast welk model het was, hoeveel tokens er zijn gebruikt en wat dat tegen de losse prijs per token zou hebben gekost. Na afloop stuurt het de hele lijst naar `hkh-server` (`POST /v1/internal/ai/usage`), met het totaal erboven.',
      'Het is een regel per stap, niet per aanroep van het model. Een stap is vaak een handvol aanroepen; het aantal staat erbij.',
      'Op het abonnement is het bedrag een maat, geen rekening. Bij een aanbieder die per aanroep afrekent, zoals OpenRouter, is het wat werkelijk in rekening is gebracht; het veld `costSource` zegt welke van de twee.'
    ] },
    { h: 'De inlog van het abonnement', p: [
      'Het harnas werkt op het abonnement van de HKH. De inlog is een code die één keer op een andere computer wordt gemaakt en als geheime instelling aan de container wordt gegeven. In de container hoeft niemand in te loggen, en er is geen adres om de code te lezen of te wijzigen.',
      '`GET /status` zegt of de inlog werkt, tot wanneer, en hoeveel van de limiet van het abonnement is gebruikt. `hkh-ai` leest dat uit wat het harnas na een stap meldt, en vraagt het na als er een kwartier niets heeft gelopen.',
      'Test en productie gebruiken hetzelfde abonnement. De limiet is dus gezamenlijk; het gebruik dat hier staat, is van alles wat de HKH met het abonnement doet.'
    ] },
    { h: 'Als het misgaat', p: [
      'Een opdracht duurt te lang: `hkh-server` breekt haar af met `DELETE /runs/{id}` na de ingestelde tijd. Als vangnet stopt `hkh-ai` een opdracht zelf een halve minuut na de tijd die in de opdracht stond.',
      'Er gaat iets mis na het korte antwoord: het korte antwoord blijft staan. `hkh-ai` meldt de rest als mislukt; de bezoeker ziet dat het uitgebreide antwoord niet is gelukt.',
      'Eén hoofdstuk mislukt: `hkh-ai` probeert die stap één keer opnieuw. Lukt het weer niet, dan wordt het geheel gemaakt zonder dat hoofdstuk, en staat dat in het logboek.',
      'De limiet van het abonnement is bereikt, of de inlog werkt niet meer: het harnas stopt met een fout. `hkh-ai` herkent die, meldt de vraag als mislukt met de reden, en weigert nieuwe opdrachten met 503 tot het weer werkt. `hkh-server` zet de vraagbaak dan dicht met een uitleg voor bezoekers.',
      '`hkh-ai` herstart terwijl er opdrachten lopen: die opdrachten en de wachtrij van stappen zijn weg. `hkh-server` merkt dat doordat `GET /runs/{id}` 404 geeft of de container niet antwoordt. Vragen zonder kort antwoord zet het op mislukt; bij vragen met een kort antwoord is alleen het uitgebreide antwoord mislukt.',
      '`hkh-server` herstart terwijl er opdrachten lopen: `hkh-ai` krijgt op zijn meldingen geen antwoord, probeert het een minuut lang opnieuw en stopt de opdracht dan.',
      'De bezoeker breekt de vraag af: `hkh-server` stuurt `DELETE /runs/{id}`. Alle stappen die lopen, stoppen; alle stappen die wachten, vervallen. Wat al is ingeleverd, blijft staan.'
    ] },
    { h: 'De instellingen van de container', p: [
      'De container krijgt bij het starten vijf instellingen, uit het instellingenbestand op de server: de inlog van het abonnement; de sleutel waarmee `hkh-server` deze API mag aanroepen; de sleutel waarmee `hkh-ai` de Interne API aanroept; het adres van `hkh-server` van dezelfde omgeving; en de vaste bovengrens aan het aantal stappen tegelijk.',
      'De twee sleutels zijn per omgeving anders. De container van test kan daardoor alleen bij `hkh-server` van test, en omgekeerd.',
      'Wat de beheerder in het beheer instelt (de modellen, de tijd per vraag, schrijven in hoofdstukken, het aantal stappen tegelijk, de regel voor Heemskring) staat niet in de container. Dat stuurt `hkh-server` bij elke opdracht mee. Een wijziging geldt dus voor de volgende opdracht, zonder de container te herstarten.',
      'Logregels schrijft `hkh-ai` niet zelf weg: het stuurt ze naar de Interne API (`POST /v1/internal/log-events`), zodat alles in één logboek staat.'
    ] }
  ],
  sections: [{ title: 'Stand', eps: [
    { m: 'GET', p: '/health', t: 'Of het programma draait', open: true,
      f: ['Zegt alleen dat `hkh-ai` draait en aanroepen aanneemt. De bijwerker vraagt dit op na het starten van een nieuwe versie, om te zien of die gezond is.', 'Zonder sleutel, en zonder gegevens: er staat niets in dat iemand niet mag weten.'],
      tech: ['Raakt het harnas en het abonnement niet aan; het antwoord komt altijd meteen.', 'Antwoordt pas `ok` als het programma klaar is met opstarten en het harnas in de image heeft gevonden.'],
      res: { status: 'ok' }, resF: { status: 'altijd `ok`; als het programma niet draait, komt er geen antwoord' }, codes: [C.ok] },
    { m: 'GET', p: '/status', t: 'De versie, het harnas, de inlog, het gebruik en wat er loopt',
      f: ['Alles wat het scherm Zoeken met AI in het technische beheer over de container laat zien. `hkh-server` vraagt dit op en geeft het door, aangevuld met zijn eigen tellingen.',
          'Is de inlog verlopen, dan moet iemand een nieuwe code maken en die in het instellingenbestand op de server zetten. Dat kan niet via een API: de inlog is een geheim.'],
      tech: ['De versie van het harnas wordt bij het opstarten één keer uitgelezen.', 'De stand van de inlog en het gebruik komen uit wat het harnas bij de laatste stap meldde. Is dat ouder dan een kwartier, dan vraagt `hkh-ai` het opnieuw na, zonder een vraag aan een model te stellen.',
             'Het geheugen is dat van de hele container, zoals de container het zelf meet; de grens is de grens die de bijwerker de container heeft meegegeven.'],
      res: { version: '2027.03.2', harness: { name: 'claude-code', version: '2.4.1' }, provider: 'anthropic', startedAt: '2027-03-12T03:04:00+01:00', login: { valid: true, expiresAt: '2027-10-10T00:00:00+02:00' }, usage: { weekPercent: 82, resetsAt: '2027-03-15T00:00:00+01:00', limited: false },
             runs: { running: 4 }, steps: { running: 6, waiting: 2, parallel: 10, capacity: 30 }, memory: { usedMb: 2140, limitMb: 16000 } },
      resF: { version: 'de versie van `hkh-ai`', harness: 'het harnas in deze image: het programma dat het model aanstuurt', 'harness.name': 'de naam, bijvoorbeeld `claude-code`', 'harness.version': 'de versie', provider: 'bij wie de modellen worden afgenomen: `anthropic` (het abonnement) of bijvoorbeeld `openrouter`', startedAt: 'sinds wanneer het programma draait',
              login: 'de inlog van het abonnement', 'login.valid': '`false` als de inlog niet meer werkt', 'login.expiresAt': 'tot wanneer de inlog geldig is; `null` als dat niet bekend is',
              usage: 'het gebruik van het abonnement, over alles wat de HKH ermee doet', 'usage.weekPercent': 'hoeveel procent van de weeklimiet is gebruikt; `null` als dat nog niet bekend is', 'usage.resetsAt': 'wanneer de teller weer op nul gaat', 'usage.limited': '`true` als de limiet nu is bereikt; nieuwe opdrachten worden dan geweigerd',
              runs: 'de opdrachten', 'runs.running': 'hoeveel opdrachten er nu in behandeling zijn', steps: 'de stappen, over alle opdrachten samen', 'steps.running': 'hoeveel stappen er nu lopen', 'steps.waiting': 'hoeveel er wachten op een vrije plek',
              'steps.parallel': 'hoeveel er tegelijk mogen lopen: de laatste waarde die `hkh-server` meestuurde', 'steps.capacity': 'de vaste bovengrens van deze container', memory: 'het geheugen van de container', 'memory.usedMb': 'hoeveel er nu in gebruik is, in MB', 'memory.limitMb': 'de grens van de container, in MB' },
      codes: [C.ok, C.unauth] }
  ] }, { title: 'Opdrachten', intro: 'Een opdracht is één vraag beantwoorden, of één samenvatting maken. `hkh-ai` voert haar uit in stappen. Het resultaat komt niet hier terug, maar gaat via de Interne API naar `hkh-server`.', eps: [
    { m: 'POST', p: '/runs', t: 'Een opdracht starten', status: 202,
      f: ['Neemt de opdracht aan en geeft meteen antwoord met het nummer. De stappen gaan lopen zodra er plek is; het korte antwoord is er meestal binnen een halve minuut, het uitgebreide na een paar minuten.',
          'Bij `question` gaan de vraag en het eerdere gesprek mee, zodat een vervolgvraag wordt begrepen. Bij `summary` gaat alleen het stuk mee; de AI leest de tekst zelf via de Interne API.',
          'In `settings.models` staat per soort stap het model. `hkh-server` heeft die gekozen uit de set van medewerkers, van bezoekers of de zuinige set; `hkh-ai` weet niet welke set het is en hoeft dat niet te weten.',
          'Voor één vraag kan maar één opdracht lopen. Een tweede keer dezelfde vraag sturen geeft 409.'],
      tech: ['Controleert: werkt de inlog, is de limiet niet bereikt, loopt er voor deze vraag of dit stuk niet al een opdracht.',
             'Maakt de eerste stap aan en zet die in de wachtrij van stappen. Elke volgende stap wordt aangemaakt als de vorige klaar is; de hoofdstukken alle tegelijk, na de opzet.',
             'Een stap die aan de beurt is, start het harnas zonder scherm als een eigen programma, in een nieuwe lege map, met het model van die stap, alleen de eigen gereedschappen toegestaan en alle ingebouwde gereedschappen uit. De map wordt na afloop verwijderd.',
             'De gereedschappen draaien in `hkh-ai` zelf. Elk gereedschap doet één aanroep van de Interne API, met de sleutel van `hkh-ai` en het nummer van de vraag uit deze opdracht.',
             'Wat een stap oplevert (de vondsten, de opzet, een hoofdstuk) houdt `hkh-ai` in het geheugen en geeft het mee aan de stappen die het nodig hebben. Na afloop van de opdracht wordt het weggegooid.',
             'Na het korte antwoord en na het geheel roept `hkh-ai` zelf de Interne API aan om in te leveren. Bij elke nieuwe stap en bij elke verandering van een hoofdstuk meldt het de voortgang.',
             'Houdt per stap bij: het model, de wachttijd, de duur, het geheugen (elke vijf seconden gemeten), de tokens en het bedrag. Na afloop gaat de hele lijst naar de Interne API.',
             'Na de tijd uit `maxSeconds` plus dertig seconden stopt `hkh-ai` alle stappen zelf en meldt dat bij de Interne API als mislukt.'],
      body: { kind: 'question', questionId: 'qst_2', question: 'En wie was de eerste voorzitter?', conversation: [{ question: 'Wanneer is de veiling opgericht?', answer: 'De veiling werd opgericht in **1911** …' }], item: null,
              settings: { models: aiModels, document: { mode: 'chapters', maxChapters: 6 }, parallelSteps: 10, maxSeconds: 600, unpublishedHeemskring: 'find_only' } },
      opt: ['questionId', 'question', 'conversation', 'item'],
      bodyF: Object.assign({ kind: '`question` of `summary`', questionId: 'bij `question` verplicht: het nummer van de vraag in `hkh-server`. De gereedschappen sturen het mee naar de Interne API', question: 'bij `question` verplicht: de vraag, zoals gesteld',
               conversation: 'de eerdere vragen en antwoorden van hetzelfde gesprek, de oudste eerst; leeg bij een eerste vraag', 'conversation[].question': 'een eerdere vraag', 'conversation[].answer': 'het korte antwoord daarop, als Markdown',
               item: 'bij `summary` verplicht: het stuk waarvan een samenvatting wordt gemaakt', 'item.collection': 'de collectie van het stuk', 'item.number': 'het nummer van het stuk',
               settings: 'de instellingen voor deze opdracht', 'settings.models': 'per soort stap het model, met de precieze naam. Bij `summary` wordt alleen `search` gebruikt',
               'settings.document': 'hoe het uitgebreide antwoord wordt gemaakt', 'document.mode': '`single` (de stap `document` schrijft alles) of `chapters` (opzet, hoofdstukken tegelijk, en daarna één geheel)', 'document.maxChapters': 'bij `chapters`: het grootste aantal hoofdstukken',
               'settings.parallelSteps': 'hoeveel stappen er tegelijk mogen lopen, over alle opdrachten samen. `hkh-ai` gebruikt de laatste waarde die het kreeg, tot de vaste bovengrens van de container', 'settings.maxSeconds': 'na hoeveel seconden de opdracht als te lang geldt; 60 tot 1800',
               'settings.unpublishedHeemskring': 'de regel voor nummers van Heemskring die nog niet vrij zijn: `off`, `find_only` of `free`. Gaat als aanwijzing mee naar de AI; wat de AI werkelijk te lezen krijgt, bepaalt de Interne API' },
               pre('models.', { search: 'het model voor zoeken en lezen in het archief', quick: 'het model voor het korte antwoord', document: 'het model voor de opzet, of voor het hele document bij `single`', chapter: 'het model voor een hoofdstuk', merge: 'het model dat van de hoofdstukken één geheel maakt' })),
      res: Object.assign({}, aiRun, { phase: 'searching', seconds: 0, memoryMb: 0, steps: [aiStepNow({ step: 'search', part: null, model: 'claude-haiku-5-5', status: 'waiting', stopReason: null, waitSeconds: 0, seconds: 0, modelSeconds: 0, memoryMb: 0, inputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, outputTokens: 0, reasoningTokens: 0, modelCalls: 0, toolCalls: 0, costUsd: null })] }), resF: aiRunF,
      codes: [C.accepted, C.unauth, C.invalid, [409, 'voor deze vraag of dit stuk loopt al een opdracht'], [503, 'de inlog van het abonnement werkt niet, of de limiet is bereikt; `GET /status` zegt welke van de twee']] },
    { m: 'GET', p: '/runs', t: 'Wat er nu loopt, en wat er het laatste uur is afgelopen',
      f: ['De opdrachten die in behandeling zijn, en de opdrachten die het afgelopen uur zijn afgelopen. De nieuwste eerst, elk met haar stappen.', 'Het technische beheer laat hiermee zien wat er nu loopt, welke stappen wachten en hoeveel geheugen elke stap gebruikt. Na een herstart van `hkh-server` gebruikt de server het om te zien welke vragen nog lopen.'],
      tech: ['Uit het geheugen van het programma; er is geen database. Na een herstart van `hkh-ai` is de lijst leeg.', 'Zonder de tekst van de vragen en zonder wat de stappen hebben geschreven: dat staat in `hkh-server`.'],
      q: [{ name: 'status', desc: 'alleen opdrachten met deze status, bijvoorbeeld `running`' }],
      res: { items: [aiRun] }, resF: aiRunF, codes: [C.ok, C.unauth] },
    { m: 'GET', p: '/runs/{id}', t: 'Eén opdracht, met alle stappen', pp: { id: 'aiRun' },
      f: ['De stand van één opdracht: in welke fase ze is, welke stappen klaar zijn, lopen of wachten, en per stap het model, de duur, het geheugen en de tokens.', 'Is `hkh-ai` intussen herstart, dan bestaat de opdracht niet meer en is het antwoord 404.'],
      tech: ['Uit het geheugen van het programma. Een afgelopen opdracht blijft een uur op te vragen.'],
      res: Object.assign({}, aiRun, { status: 'done', phase: null, finishedAt: '2027-03-12T11:03:47+01:00', seconds: 96, outcome: 'answered', steps: [aiStep], usage: { harness: 'claude-code', harnessVersion: '2.4.1', provider: 'anthropic', total: aiTotal } }), resF: aiRunF,
      codes: [C.ok, C.unauth, [404, 'bestaat niet, of is van voor de laatste herstart']] },
    { m: 'DELETE', p: '/runs/{id}', t: 'Een opdracht stoppen', pp: { id: 'aiRun' }, status: 204,
      f: ['Stopt alle stappen van deze opdracht die lopen, en laat de stappen die wachten vervallen. Voor als de bezoeker op “Stoppen” klikt, of als de vraag te lang duurt.', 'De opdracht krijgt de status `stopped`. Er wordt niets meer ingeleverd; wat al is ingeleverd, zoals het korte antwoord, blijft staan.'],
      tech: ['Vraagt elk lopend programma eerst netjes te stoppen, en beëindigt het na vijf seconden als het dan nog draait.', 'Verwijdert de mappen van de stappen en wat de stappen hadden opgeleverd.', 'Meldt het verbruik tot dat moment aan de Interne API.', 'Nog een keer stoppen geeft 409 en verandert niets.'],
      codes: [C.none, C.unauth, [409, 'de opdracht was al afgelopen'], [404, 'bestaat niet, of is van voor de laatste herstart']] }
  ] }] });
