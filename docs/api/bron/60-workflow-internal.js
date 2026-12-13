APIS.push({ id: 'workflow', name: 'Workflow', base: '/v1/workflow', color: 'n',
  who: 'Het programma hkh-workflow, op de bestaande server van de HKH.',
  access: 'De eigen sleutel van het programma, als `Authorization: Bearer …`. Geen inlog van een persoon. Vanuit een browser niet aan te roepen.',
  does: 'Melden wat er gebeurt, en ophalen wat er voor hem klaarstaat.',
  doesnt: 'Iets teruglezen van wat het heeft gemeld; dat kan alleen de technisch beheerder, via de Techniek-API. Iets met de site, het archief of bezoekers.',
  how: [
    { h: 'hkh-workflow belt altijd zelf', p: [
      'hkh-workflow is het programma waarmee medewerkers van de HKH bestanden in ZCBS zetten. Het draait als Windows-service op de bestaande server van de HKH. Dit is de enige plek waar het met `hkh-server` praat.',
      'De verbinding gaat één kant op: hkh-workflow roept de server aan, nooit andersom. Op de server van de HKH hoeft daardoor geen poort open. Wil de beheerder iets van hkh-workflow, dan zet hij een opdracht klaar en wacht tot die wordt opgehaald.',
      'Is de server niet bereikbaar, dan gaat het werk op de werkplek gewoon door. hkh-workflow bewaart de meldingen en stuurt ze later alsnog.'
    ] },
    { h: 'Een ronde, ongeveer elke minuut', steps: [
      'Logregels insturen die er sinds de vorige ronde bij zijn gekomen (`POST /log-lines`).',
      'Kijken of er opdrachten klaarstaan (`GET /commands`). Zo ja: melden dat de opdracht is begonnen, hem uitvoeren, en de afloop melden (`PUT /commands/{id}/result`).',
      'Kijken of er bestanden zijn opgevraagd (`GET /file-requests`). Zo ja: elk bestand insturen en het verzoek afsluiten.'
    ], p: ['Daarnaast meldt hkh-workflow direct, buiten de ronde om: wie het is bij het starten, elke inlogpoging, en elke stap van een doorloop.'] },
    { h: 'Een melding mag twee keer aankomen', p: [
      'Een melding kan verloren gaan, of juist dubbel aankomen als hkh-workflow na een haperende verbinding opnieuw stuurt. Elke melding is daarom zo gemaakt dat nog een keer sturen hetzelfde oplevert: een doorloop wordt steeds in zijn geheel gestuurd onder zijn eigen nummer, en een inlogpoging en een pakket logregels dragen een nummer dat hkh-workflow zelf maakt.'
    ] },
    { h: 'De sleutel', p: [
      'hkh-workflow heeft één sleutel per omgeving. Hij staat in de instellingen van hkh-workflow en, als vingerafdruk, in de instellingen van de server. Met de sleutel kan alleen deze API worden aangeroepen; hij geeft geen toegang tot het beheer.',
      'Er gaan nooit wachtwoorden over deze verbinding: niet van gebruikers van hkh-workflow, niet van ZCBS, niet van ftp. hkh-workflow haalt ze uit de instellingen voordat het iets meldt.'
    ] }
  ],
  sections: [{ title: 'Melden', eps: [
    { m: 'PUT', p: '/installation', t: 'Zeggen wie ik ben', status: 204,
      f: ['hkh-workflow meldt bij het starten, en na elke wijziging van zijn instellingen, op welke computer het draait, welke build, en met welke instellingen. Het technische beheer toont dit op het scherm hkh-workflow.',
          'Ook het antwoord op de opdracht `SEND_SETTINGS`: hkh-workflow roept dan dit adres opnieuw aan.'],
      tech: ['Vervangt de ene rij in `workflow_installation`.', 'Elke aanroep van deze API, welke ook, zet daarnaast het tijdstip “laatst gezien”. Daaraan ziet de server of hkh-workflow nog leeft.',
             'De server haalt velden waarvan de naam op een wachtwoord of sleutel wijst alsnog weg, voor het geval hkh-workflow er een heeft laten staan.'],
      body: { computer: 'server-1', version: '214', startedAt: '2027-03-12T00:00:30+01:00', settings: { workFolder: '\\\\server-1\\werkmap', collections: ['archief'] } },
      bodyF: { computer: 'de naam van de computer waarop hkh-workflow draait', version: 'de build die draait', startedAt: 'sinds wanneer het programma draait',
               settings: 'de instellingen, zonder wachtwoorden; de server bewaart ze zoals ze komen en legt de velden niet vast', 'settings.workFolder': 'de werkmap', 'settings.collections': 'de collecties van ZCBS waarmee wordt gewerkt' },
      codes: [C.none, C.unauth, C.invalid] },
    { m: 'PUT', p: '/runs/{id}', t: 'De hele stand van een doorloop', pp: { id: 'runWf' }, types: ['run'], status: 204, no404: true,
      f: ['Een doorloop is één keer bestanden in ZCBS zetten. hkh-workflow stuurt bij het begin, na elke stap en aan het eind de volledige stand opnieuw, steeds onder hetzelfde nummer.',
          'Daardoor maakt het niet uit als een melding verloren gaat: de volgende bevat alles. De laatste melding heeft de status `succeeded` of `failed`.'],
      tech: ['Maakt of vervangt de rij in `workflow_runs` met dit nummer. De stappen worden als één geheel bewaard.', 'Een melding die ouder is dan wat er al staat (minder stappen, of een eerdere stap), wordt genegeerd. Zo kan een vertraagde melding een nieuwere niet overschrijven.',
             'De uitvoer per stap wordt afgekapt op 100.000 tekens.'],
      body: { startedAt: run.startedAt, finishedAt: null, user: 'gebruiker A', computer: 'werkplek-2', collection: 'archief', fileNames: ['scan-0412.pdf', 'scan-0413.pdf'], phase: 'records aanmaken', status: 'running', settings: { firstNumber: 1711 }, steps: runSteps },
      opt: ['finishedAt', 'settings'], codes: [C.none, C.unauth, C.invalid] },
    { m: 'POST', p: '/logins', t: 'Een inlogpoging melden', status: 204,
      f: ['Elke keer dat iemand in hkh-workflow inlogt of dat probeert. Zo is na te gaan wie wanneer met ZCBS werkte, en valt een reeks mislukte pogingen op.', 'Het wachtwoord gaat niet mee, ook niet bij een mislukte poging.'],
      tech: ['Schrijft een rij in `workflow_logins`.', 'Bestaat er al een rij met dit nummer, dan gebeurt er niets: de melding was dan dubbel.'],
      body: { id: '0b7e2c4a-91d3-4f8e-a6b5-3c2d1e0f9a87', at: '2027-03-12T11:00:00+01:00', user: 'gebruiker A', computer: 'werkplek-2', success: true },
      bodyF: { id: 'een nummer dat hkh-workflow zelf maakt (een UUID), zodat een dubbele melding wordt herkend', at: 'het tijdstip van de poging, op de werkplek', user: 'de gebruikersnaam in hkh-workflow', computer: 'de werkplek', success: 'of het inloggen lukte' },
      codes: [C.none, C.unauth, C.invalid] },
    { m: 'POST', p: '/log-lines', t: 'Logregels melden, een aantal tegelijk', status: 204,
      f: ['Bij elke ronde stuurt hkh-workflow de regels van zijn logboek die er sinds de vorige keer bij zijn gekomen. Ten hoogste duizend regels per keer; zijn het er meer, dan volgt de rest in de volgende aanroep.'],
      tech: ['Schrijft de regels in `workflow_log_lines`.', 'Een pakket met een nummer dat al is gezien, wordt in zijn geheel overgeslagen.', 'Een regel wordt afgekapt op 4.000 tekens.'],
      body: { batchId: '5d2f8a1c-7b3e-4c9d-8e6f-1a0b2c3d4e5f', lines: [{ at: '2027-03-12T11:18:04+01:00', level: 'info', message: 'images.exe gestart voor 24 bestanden' }] },
      bodyF: { batchId: 'een nummer dat hkh-workflow zelf maakt voor dit pakket (een UUID)', lines: 'de regels, in volgorde', 'lines[].at': 'het tijdstip op de werkplek', 'lines[].level': '`info`, `warning` of `error`', 'lines[].message': 'de regel' },
      codes: [C.none, C.unauth, C.invalid, [413, 'meer dan duizend regels in één keer']] }
  ] }, { title: 'Ophalen', eps: [
    { m: 'GET', p: '/commands', t: 'De opdrachten die klaarstaan', types: ['command'],
      f: ['De opdrachten die de technisch beheerder heeft klaargezet en die nog niet zijn begonnen, de oudste eerst. Meestal is de lijst leeg.', 'Ophalen verandert niets. Een opdracht staat hier tot hkh-workflow meldt dat hij is begonnen.'],
      tech: ['Leest `workflow_commands` met de status `pending`.'],
      res: { items: [{ id: 'cmd_19', command: 'UPDATE', arguments: { build: '216' }, createdAt: '2027-03-12T11:25:00+01:00' }] }, codes: [C.ok, C.unauth] },
    { m: 'PUT', p: '/commands/{id}/result', t: 'De stand of de afloop van een opdracht', pp: { id: 'commandWf' }, status: 204,
      f: ['hkh-workflow roept dit twee keer aan per opdracht: eerst met `started`, vlak voordat het de opdracht uitvoert, en daarna met `done` of `failed`.',
          'De eerste melding is er voor de opdracht `UPDATE`: daarbij herstart hkh-workflow. Zonder die melding zou het de opdracht na het herstarten opnieuw ophalen en opnieuw uitvoeren.'],
      tech: ['Werkt de rij in `workflow_commands` bij: `started` wordt de status `fetched`, met het tijdstip; `done` en `failed` sluiten de opdracht af met de toelichting.', 'Nog een keer dezelfde melding sturen verandert niets.'],
      body: { status: 'done', message: 'bijgewerkt naar build 216' }, opt: ['message'], bodyF: { status: '`started`, `done` of `failed`', message: 'een toelichting voor de beheerder; bij `failed` wat er misging' },
      codes: [C.none, C.unauth, C.invalid, C.notfound, [409, 'de opdracht was al afgesloten of ingetrokken']] },
    { m: 'GET', p: '/file-requests', t: 'Welke bestanden zijn opgevraagd', types: ['fileRequest'],
      f: ['De verzoeken van de technisch beheerder die nog niet zijn afgehandeld. Per verzoek óf een lijst bestanden, óf één map waarvan de lijst wordt gevraagd.'],
      tech: ['Leest `workflow_file_requests` met de status `pending`.'],
      res: { items: [{ id: 'frq_8', paths: ['werkmap/gebruiker-a/archief/sessie.json'], listing: null }] }, codes: [C.ok, C.unauth] },
    { m: 'PUT', p: '/file-requests/{id}/files/{name}', t: 'Een opgevraagd bestand insturen', pp: { id: 'fileRequestWf', name: 'fileNameWf' }, status: 204,
      f: ['Eén aanroep per bestand, met het bestand zelf als inhoud. Een maplijst komt als tekstbestand met de naam `listing.txt`.', 'hkh-workflow stuurt alleen bestanden binnen zijn eigen werkmap. Een verzoek om iets daarbuiten sluit het af als mislukt.'],
      tech: ['Bewaart het bestand in de map met ingestuurde bestanden op de server, onder het nummer van het verzoek, en zet de naam en de grootte bij het verzoek.', 'De naam mag geen map bevatten. Nog een keer hetzelfde bestand sturen vervangt het eerdere.'],
      bodyText: '(het bestand zelf, als application/octet-stream)', bodyRows: [['(inhoud)', 'bestand', 'ja', 'het bestand zelf; ten hoogste 50 MB']],
      codes: [C.none, C.unauth, C.notfound, [409, 'het verzoek is al afgesloten'], [413, 'het bestand is groter dan 50 MB']] },
    { m: 'PUT', p: '/file-requests/{id}/result', t: 'Een verzoek om bestanden afsluiten', pp: { id: 'fileRequestWf' }, status: 204,
      f: ['hkh-workflow meldt dat alle bestanden zijn ingestuurd, of dat het niet lukte en waarom: het bestand bestaat niet, of het ligt buiten de werkmap.'],
      tech: ['Zet het verzoek in `workflow_file_requests` op `arrived` of `failed`, met de toelichting.'],
      body: { success: true, message: null }, opt: ['message'], bodyF: { success: 'of alle bestanden zijn ingestuurd', message: 'bij mislukken: de reden' },
      codes: [C.none, C.unauth, C.invalid, C.notfound] }
  ] }] });

APIS.push({ id: 'internal', name: 'Intern', base: '/v1/internal', color: 'n',
  who: 'De bijwerker: de andere container op de Windows-server die iets te melden heeft.',
  access: 'Alleen binnen de server, met de sleutel van de bijwerker. De tunnel geeft deze API niet door; van buiten bestaat hij niet.',
  does: 'Logregels van de bijwerker aannemen, zodat alles in één logboek staat.',
  doesnt: 'Van buiten bereikbaar zijn. Gegevens teruggeven: er is hier niets op te vragen.',
  how: [
    { h: 'Waarom deze API zo klein is', p: [
      'De bijwerker heeft geen database. Wat hij te melden heeft (een nieuwe versie gestart, een herstart van Windows), stuurt hij hierheen.',
      'Het zoeken met AI gebruikt deze API niet. De AI is geen eigen container: het is een onderdeel van `hkh-server`, dat zelf in het archief zoekt en de modellen bij de aanbieder aanroept. Hoe dat werkt, staat bij de Techniek-API.'
    ] },
    { h: 'De sleutel', p: [
      'De bijwerker heeft een eigen sleutel per omgeving. Daarmee is alleen dit ene adres te gebruiken.'
    ] }
  ],
  sections: [{ title: 'Logregels', eps: [
    { m: 'POST', p: '/log-events', t: 'Gebeurtenissen melden voor het logboek', status: 204,
      f: ['De bijwerker heeft geen eigen database. Wat hij te melden heeft, stuurt hij hierheen, zodat alles in één logboek staat dat het technische beheer kan lezen.', 'Langs deze weg geeft hij ook door wat Windows meldt, zoals een herstart na updates.'],
      tech: ['Schrijft de regels in `log_events`. Het onderdeel wordt bepaald door de sleutel waarmee is aangeroepen, niet door wat er in de aanroep staat.', 'Is de server niet bereikbaar, dan bewaart de bijwerker zijn regels en stuurt ze later.'],
      body: { events: [{ at: '2027-03-12T03:02:00+01:00', level: 'info', text: 'updates geïnstalleerd, herstart; alle containers terug om 03:04', source: 'windows' }] }, opt: ['events[].source'],
      bodyF: { events: 'de gebeurtenissen; ten hoogste vijfhonderd per aanroep', 'events[].at': 'wanneer', 'events[].level': '`info`, `warning` of `error`', 'events[].text': 'de melding', 'events[].source': '`windows` als de melding van Windows komt; anders weglaten' },
      codes: [C.none, C.unauth, C.invalid] }
  ] }] });
