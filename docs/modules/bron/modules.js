// De modules van hkh-server: wat ze doen, hun interfaces, hun controllers en hun tabellen.
// Alleen gegevens; de weergave staat in weergave.js. De adressen en de tabellen komen uit de bron van de API.
// layer: 'top' (niemand gebruikt deze), 'mid', 'base' (bijna iedereen gebruikt deze). x en y: de plek in het diagram.

const MODULES = [
  { id: 'overview', layer: 'top', x: 40, y: 30, w: 1080, title: 'Startschermen en status',
    does: 'De tellingen voor de startschermen van het beheer, en het adres waarmee de site ziet of de server werkt.',
    how: [
      'Deze module bewaart zelf niets. Hij vraagt bij de andere modules een paar tellingen op en zet ze bij elkaar: hoeveel wijzigingen er klaarstaan, hoeveel nieuwe berichten er zijn, of de laatste publicatie is gelukt, of de back-up van vannacht er is.',
      'Hij staat bovenaan: hij gebruikt veel modules, en geen enkele module gebruikt hem. Zo hoeft geen module iets van een startscherm te weten.',
      'Elke telling wordt alleen getoond aan wie het recht voor dat onderdeel heeft; anders is de waarde leeg.'
    ],
    contains: ['drie controllers', 'per startscherm een samensteller die de tellingen ophaalt', 'geen eigen opslag en geen eigen interface'],
    kotlin: `// Deze module biedt niets aan andere modules aan.
// Hij gebruikt van elke module een kleine interface met tellingen, bijvoorbeeld:

data class EditorialOverviewDto(
    val pendingChanges: Int?,
    val openMessages: Int?,
    val lastPublication: PublicationSummaryDto?,
)`,
    uses: [['content', 'hoeveel wijzigingen er klaarstaan'], ['forms', 'nieuwe berichten en inschrijvingen'], ['publish', 'de laatste publicatie'], ['hosting', 'of het sturen naar de hosting lukte'],
           ['collection', 'wanneer het archief is ingelezen'], ['aisearch', 'of de vraagbaak werkt'], ['workflowlog', 'wanneer hkh-workflow zich het laatst meldde'], ['operations', 'de versies en de laatste back-up'],
           ['mail', 'of er e-mail is blijven staan'], ['audit', 'recente fouten'], ['auth', 'wie er vraagt en wat die mag zien']],
    tables: [],
    controllers: [
      { name: 'PublicStatusController', g: 'public', re: /^\/status$/ },
      { name: 'EditorialOverviewController', g: 'editorial', re: /^\/overview$/ },
      { name: 'TechnicalOverviewController', g: 'technical', re: /^\/overview$/ }
    ] },

  { id: 'publish', layer: 'mid', x: 40, y: 150, title: 'Publiceren',
    does: 'Zet wat de redactie heeft klaargezet op de site: versies vastleggen, de site opbouwen en naar de hosting sturen.',
    how: [
      'Publiceren is één handeling van een redacteur, in drie stappen. Eerst legt `content` de gekozen wijzigingen vast als de versie die op de site staat. Dan bouwt `render` een nieuwe editie van de site. Dan stuurt `hosting` de gewijzigde bestanden naar de hosting.',
      'De module bewaart per publicatie wie het deed, wat erin zat en of het lukte. Mislukt het sturen, dan blijft de publicatie op `failed` staan en kan ze opnieuw.',
      'Er loopt er ten hoogste één tegelijk. Een tweede wacht tot de eerste klaar is.'
    ],
    contains: ['de controller voor Publiceren', 'de dienst die de drie stappen in volgorde uitvoert', 'de opslag van publicaties'],
    kotlin: `/** Voor het startscherm en voor het technische beheer. */
interface Publications {
    fun latest(): PublicationSummaryDto?
    fun isRunning(): Boolean
}

data class PublicationSummaryDto(val id: PublicationId, val at: Instant, val by: UserId, val status: PublicationStatus, val items: Int)
enum class PublicationStatus { RUNNING, DONE, FAILED }

// gebeurtenis, na een gelukte publicatie
data class SitePublished(val publicationId: PublicationId, val at: Instant)`,
    uses: [['content', 'de gekozen wijzigingen vastleggen als gepubliceerde versie'], ['render', 'een nieuwe editie van de site opbouwen'], ['hosting', 'de editie naar de hosting sturen'], ['auth', 'het recht om te publiceren'], ['audit', 'vastleggen wie publiceerde']],
    tables: ['publications', 'publication_items'],
    controllers: [{ name: 'EditorialPublishController', g: 'editorial', re: /^\/(changes|publications)/ }] },

  { id: 'environment', layer: 'mid', x: 330, y: 150, title: 'Test vullen',
    does: 'Vult de testomgeving met een kopie van productie, zonder persoonsgegevens.',
    how: [
      'Deze module doet alleen iets op test. Op productie weigeren de adressen.',
      'Een keer vullen: de bijwerker zet een kopie van de database van productie in die van test. Daarna worden de tabellen met persoonsgegevens geleegd of onherkenbaar gemaakt, lopen alle inlogs af, en wordt e-mail die nog klaarstond weggegooid, zodat test nooit iemand mailt.',
      'Elke module ruimt zijn eigen tabellen op. Deze module roept ze één voor één aan en houdt bij hoe ver het is.'
    ],
    contains: ['de controller voor Test vullen', 'de dienst die de stappen uitvoert', 'de opslag van elke keer vullen'],
    kotlin: `/** Elke module met persoonsgegevens biedt dit aan; environment roept ze na het kopiëren aan. */
// in auth:   Sessions.endAll(reason)
// in mail:   MailOutbox.discardPending()
// in forms:  FormsCleanup.anonymise()
// in aisearch: ConversationsCleanup.anonymise()

/** Voor het startscherm. */
interface EnvironmentRefreshes {
    fun latest(): EnvironmentRefreshDto?
}`,
    uses: [['operations', 'de kopie van productie laten terugzetten door de bijwerker'], ['auth', 'alle inlogs laten aflopen'], ['mail', 'e-mail die klaarstond weggooien'], ['forms', 'inschrijvingen en berichten onherkenbaar maken'], ['aisearch', 'gesprekken loskoppelen van accounts'], ['audit', 'vastleggen wie het deed']],
    tables: ['environment_refreshes'],
    controllers: [{ name: 'TechnicalEnvironmentController', g: 'technical', re: /^\/environment/ }] },

  { id: 'aisearch', layer: 'mid', x: 620, y: 150, title: 'Zoeken met AI',
    does: 'De vraagbaak: een vraag van een bezoeker in stappen beantwoorden, met modellen bij een aanbieder.',
    how: [
      'Een vraag komt binnen, krijgt een profiel en een reservering in geld, en gaat de wachtrij in. Daarna volgen de vaste stappen: zoeken, het korte antwoord, onderzoekers die passages lezen, één schrijver, de controle van de bronnen. Hoofdstuk 10 van de specs beschrijft dat.',
      'Een model heeft geen gereedschappen. De module zoekt zelf, via `collection`, en geeft een model alleen tekst mee. De module deelt de bronnummers uit.',
      'De aanroep van de aanbieder zit achter één interface, `ModelProvider`. Alleen de implementatie daarvan kent OpenRouter. Zo is de aanbieder te vervangen, en zijn de tests te draaien zonder dat er een model wordt aangeroepen.',
      'De module bewaakt de grenzen: per bezoeker, per dag en per week in aantallen, en per week en per maand in geld. Het geraamde bedrag wordt gereserveerd in dezelfde transactie als de controle.',
      'Na het inlezen van het archief maakt deze module van nieuwe lange stukken een samenvatting met trefwoorden. Dat begint met de gebeurtenis `ArchiveImported` van `collection`.'
    ],
    contains: ['de controllers voor bezoekers, voor ingelogde bezoekers en voor het technische beheer', 'de wachtrij van vragen en de wachtrij van stappen', 'de stappen zelf: zoekplan, kort antwoord, onderzoeker, schrijver, broncontrole, toets van correcties',
               'de keuze van het profiel en de bewaking van de grenzen', '`ModelProvider` met de implementatie voor OpenRouter', 'het maken van de pdf van een antwoord', 'de proefvragen'],
    kotlin: `/** De enige plek waar een model wordt aangeroepen. De implementatie kent de aanbieder. */
interface ModelProvider {
    fun complete(request: ModelRequest): ModelResult
    fun stream(request: ModelRequest, onText: (String) -> Unit): ModelResult
    fun keyStatus(): ProviderKeyDto
}

data class ModelRequest(val model: String, val system: String, val prompt: String, val schema: JsonSchema? = null, val maxTokens: Int)
data class ModelResult(val text: String, val usage: TokenUsage, val costUsd: BigDecimal?, val provider: String)

/** Voor het startscherm. */
interface AiStatus {
    fun current(): AiStatusDto          // werkt het, hoeveel loopt er, hoeveel wacht er
}

/** Voor het vullen van test. */
interface ConversationsCleanup {
    fun anonymise()
}

// luistert naar: ArchiveImported (collection) -> samenvattingen maken
// luistert naar: UserDeleted (auth)           -> gesprekken van dat account verwijderen`,
    uses: [['collection', 'zoeken in het archief, passages ophalen, en samenvattingen bewaren'], ['auth', 'wie er vraagt: gast, bezoeker met account of medewerker'], ['audit', 'gebeurtenissen en handelingen in het beheer vastleggen']],
    tables: ['conversations', 'questions', 'answers', 'answer_sources', 'answer_findings', 'answer_corrections', 'answer_shares', 'ai_spending', 'ai_usage', 'ai_usage_steps', 'ai_settings', 'benchmark_runs'],
    controllers: [
      { name: 'PublicAiController', g: 'public', re: /^\/(ai|shared-answers)/ },
      { name: 'AccountConversationsController', g: 'account', re: /^\/(conversations|answers)/ },
      { name: 'TechnicalAiController', g: 'technical', re: /^\/ai/ },
      { name: 'TechnicalUnpublishedController', g: 'technical', re: /^\/archive\/unpublished$/, note: 'Dit adres toont de stukken die nog niet openbaar zijn, met de instelling van de vraagbaak ernaast. Het staat daarom hier en niet in `collection`: zo hoeft `collection` niets van de vraagbaak te weten.' }
    ] },

  { id: 'operations', layer: 'mid', x: 910, y: 150, title: 'Bijwerken en back-up',
    does: 'Het loket naar de bijwerker: containers naar een nieuwe versie brengen, back-ups maken en terugzetten.',
    how: [
      'De server mag Podman niet aanspreken; dat mag alleen de bijwerker (`hkh-updater`). Deze module stuurt de bijwerker een opdracht en leest de uitkomst.',
      'De vorm van die opdrachten staat in `hkh-contracts`, de code die server en bijwerker delen. Past het niet meer, dan mislukt het bouwen.',
      'De gegevens over updates, back-ups en terugzetten staan bij de bijwerker en niet in de database. Ze gaan over de hele machine en moeten een teruggezette database overleven.',
      'Een back-up maken doet de server zelf: de module maakt de kopie van de database en van de mappen met bestanden, en meldt haar bij de bijwerker aan.'
    ],
    contains: ['de controllers voor Bijwerken en voor Back-up', '`UpdaterClient`: de aanroepen naar de bijwerker', 'het maken van een back-up', 'de nachtelijke taak voor de back-up'],
    kotlin: `/** De aanroepen naar hkh-updater. De berichten komen uit hkh-contracts. */
interface UpdaterClient {
    fun containers(): List<ContainerDto>
    fun update(container: ContainerName, version: Version): UpdateId
    fun restoreBackup(backup: BackupId, target: Environment): RestoreId
    fun restoreProductionInto(target: Environment): RestoreId     // voor Test vullen
}

/** Voor het startscherm. */
interface OperationsStatus {
    fun versions(): List<ContainerDto>
    fun latestBackup(): BackupDto?
}`,
    uses: [['auth', 'alleen de beheerder mag dit'], ['audit', 'vastleggen wie wat bijwerkte of terugzette']],
    tables: ['container_updates', 'backups', 'restores'], tablesNote: 'Deze drie staan bij de bijwerker, niet in de database van de server.',
    external: ['hkh-updater', 'de bijwerker: start en vervangt containers'],
    controllers: [
      { name: 'TechnicalContainersController', g: 'technical', re: /^\/(containers|updates)/ },
      { name: 'TechnicalBackupsController', g: 'technical', re: /^\/(backups|restores)/ }
    ] },

  { id: 'render', layer: 'mid', x: 40, y: 300, title: 'De site opbouwen',
    does: 'Maakt van de sjablonen en de inhoud de HTML-bestanden van de site.',
    how: [
      'De sjablonen (Pebble) zitten in de image van de server. Deze module vult ze met de gepubliceerde inhoud en maakt er een editie van: een map met alle bestanden van de site.',
      'Een voorbeeld in het beheer gebruikt dezelfde sjablonen, maar met de werkversie van één bericht of activiteit. Zo ziet de redacteur precies wat er komt te staan.',
      'De module bewaart niets in de database. Een editie is een map op de schijf, die `publish` daarna laat versturen.',
      'Achter het adres van elk bestand met CSS of JavaScript zet de module een kenmerk van de inhoud, zodat een browser geen oude versie bewaart.'
    ],
    contains: ['de controller voor de voorbeelden', 'de sjablonen en de vaste bestanden van de site', 'de opbouwer van een editie'],
    kotlin: `interface SiteRenderer {
    /** Bouwt de hele site uit de gepubliceerde inhoud. Geeft de map met bestanden terug. */
    fun buildEdition(): EditionDto

    /** Eén pagina, met de werkversie; voor het voorbeeld in het beheer. */
    fun preview(item: ContentRef): String
}

data class EditionDto(val id: EditionId, val directory: Path, val files: Int)`,
    uses: [['content', 'de gepubliceerde inhoud, en voor een voorbeeld de werkversie'], ['media', 'de foto\'s en documenten bij de inhoud'], ['auth', 'een voorbeeld is alleen voor de redactie']],
    tables: [],
    controllers: [{ name: 'EditorialPreviewController', g: 'editorial', re: /\/preview$/ }] },

  { id: 'forms', layer: 'mid', x: 330, y: 300, title: 'Formulieren',
    does: 'Inschrijven voor een activiteit, de wachtlijst, afmelden, contactberichten en aanmeldingen als lid.',
    how: [
      'Een bezoeker schrijft zich in zonder account. De module controleert de vrije plaatsen in dezelfde transactie als het inschrijven, zodat twee mensen niet de laatste plaats krijgen.',
      'Afmelden gaat met een code uit de bevestigingsmail. De server bewaart alleen een vingerafdruk van die code.',
      'Komt er een plaats vrij, dan schuift de eerste van de wachtlijst door en krijgt een e-mail.',
      'Een formulier dat twee keer wordt verstuurd, telt één keer: de site stuurt een eenmalige sleutel mee, en de module onthoudt die een dag.',
      'De instellingen voor inschrijven (hoeveel plaatsen, tot wanneer) staan bij de activiteit, in `content`. Wordt een activiteit afgelast, dan hoort deze module dat via een gebeurtenis en mailt hij de deelnemers.'
    ],
    contains: ['de controllers voor bezoekers en voor de redactie', 'de regels voor vrije plaatsen en de wachtlijst', 'de eenmalige sleutels', 'het exporteren van een deelnemerslijst'],
    kotlin: `/** Voor het startscherm. */
interface FormsCounts {
    fun newMessages(): Int
    fun registrationsFor(activity: ActivityId): RegistrationCountsDto
}

/** Voor het vullen van test. */
interface FormsCleanup {
    fun anonymise()
}

// deze module vult de interface ActivityRegistrations van content in (zie content)
// luistert naar: ActivityCancelled (content) -> de deelnemers mailen
// luistert naar: ActivityChanged (content)   -> bij een nieuwe datum de deelnemers mailen`,
    uses: [['content', 'de instellingen van de activiteit: plaatsen, sluitdatum, afgelast'], ['mail', 'bevestigingen en berichten aan de redactie versturen'], ['auth', 'de rechten van de redactie'], ['audit', 'handelingen van de redactie vastleggen']],
    tables: ['registrations', 'messages', 'idempotency_keys'],
    controllers: [
      { name: 'PublicRegistrationsController', g: 'public', re: /^\/(activities|registrations)/ },
      { name: 'PublicMessagesController', g: 'public', re: /^\/(messages|membership-applications)/ },
      { name: 'EditorialRegistrationsController', g: 'editorial', re: /registrations/ },
      { name: 'EditorialMessagesController', g: 'editorial', re: /^\/messages/ }
    ] },

  { id: 'collection', layer: 'mid', x: 620, y: 300, title: 'Het archief',
    does: 'Leest het archief in uit de bestanden van ZCBS, zoekt erin, en bewaakt de regel voor stukken die nog niet openbaar zijn.',
    how: [
      'Elke nacht haalt de module de gegevensbestanden van ZCBS op van de hosting en leest de gewijzigde in. Er wordt niets aan ZCBS veranderd.',
      'Zoeken gaat met de zoekindex van PostgreSQL. Lange stukken zijn in delen geknipt, zodat de vraagbaak passages kan ophalen.',
      'De regel voor niet-openbare stukken wordt hier afgedwongen, op één plek. Wie zoekt, zegt voor wie: een bezoeker, een medewerker, of de vraagbaak. De module geeft alleen terug wat die mag zien.',
      'Van een pdf-scan maakt de module bij het inlezen één keer een miniatuur en zet die op de hosting.',
      'Op test wordt het archief gewoonlijk overgenomen van productie, met de samenvattingen erbij.'
    ],
    contains: ['de controllers voor bezoekers, voor medewerkers en voor het technische beheer', 'de lezer van de bestanden van ZCBS', 'het zoeken en de facetten', 'de regel voor niet-openbare stukken', 'de nachtelijke taak voor het inlezen'],
    kotlin: `/** Voor wie de zoekopdracht is; bepaalt wat er terug mag komen. */
enum class Audience { VISITOR, STAFF, AI_FOR_VISITOR, AI_FOR_STAFF }

interface ArchiveSearch {
    fun search(query: ArchiveQuery, audience: Audience): ArchivePageDto
    fun item(ref: ItemRef, audience: Audience): ArchiveItemDto?

    /** Passages voor de vraagbaak. heemskringAllowed komt uit de instellingen van de vraagbaak. */
    fun passages(terms: List<String>, audience: Audience, heemskringAllowed: Boolean, limit: Int): List<PassageDto>

    /** Bij elke weergave opnieuw: mag deze lezer deze bron nog zien? */
    fun visibility(refs: List<ItemRef>, audience: Audience): Map<ItemRef, Visibility>
}

interface ArchiveSummaries {
    fun withoutSummary(limit: Int): List<ItemRef>
    fun save(ref: ItemRef, summary: String, keywords: List<String>)
}

/** Voor het startscherm. */
interface ArchiveStatus {
    fun latestImport(): ArchiveImportDto?
}

enum class Visibility { PUBLIC, NOT_PUBLIC_YET, HIDDEN }

// gebeurtenis, na elke keer inlezen
data class ArchiveImported(val importId: ImportId, val newLongItems: Int)`,
    uses: [['hosting', 'de bestanden van ZCBS ophalen en de miniaturen plaatsen'], ['auth', 'of iemand medewerker is'], ['audit', 'het inlezen en het openen van niet-openbare stukken vastleggen']],
    tables: ['archive_items', 'archive_text_parts', 'archive_files', 'archive_imports', 'archive_settings'],
    controllers: [
      { name: 'PublicArchiveController', g: 'public', re: /^\/archive/ },
      { name: 'AccountArchiveController', g: 'account', re: /^\/archive/ },
      { name: 'TechnicalArchiveController', g: 'technical', re: /^\/archive(?!\/unpublished)/ }
    ] },

  { id: 'workflowlog', layer: 'mid', x: 910, y: 300, title: 'hkh-workflow volgen',
    does: 'Het logboek van hkh-workflow: wat het programma op de werkplek meldt, en opdrachten die het op afstand uitvoert.',
    how: [
      'hkh-workflow draait op de bestaande server van de HKH en belt zelf naar buiten. Het meldt elke doorloop, elke inlog en zijn logregels, met een eigen sleutel.',
      'Het vraagt ook of er iets voor hem klaarstaat: een opdracht, of een verzoek om bestanden. De server kan hkh-workflow dus niet zelf bereiken; het haalt alles op.',
      'De module is zelfstandig. Hij gebruikt alleen de modules onderaan.'
    ],
    contains: ['de controller waar hkh-workflow zich meldt', 'de controller voor het technische beheer', 'de opslag van de opgevraagde bestanden op de schijf', 'de taak die oude opdrachten op mislukt zet'],
    kotlin: `/** Voor het startscherm. */
interface WorkflowStatus {
    fun installation(): WorkflowInstallationDto?     // wat hkh-workflow het laatst over zichzelf meldde
    fun lastSeen(): Instant?
}`,
    uses: [['auth', 'de sleutel van hkh-workflow, en de beheerder'], ['audit', 'handelingen in het beheer vastleggen']],
    tables: ['workflow_installation', 'workflow_runs', 'workflow_logins', 'workflow_log_lines', 'workflow_commands', 'workflow_file_requests'],
    external: ['hkh-workflow', 'het programma op de werkplek; meldt zich zelf'],
    controllers: [
      { name: 'WorkflowReportController', g: 'workflow', re: /./ },
      { name: 'TechnicalWorkflowController', g: 'technical', re: /^\/workflow/ }
    ] },

  { id: 'content', layer: 'mid', x: 185, y: 450, title: 'Inhoud',
    does: 'Nieuws, nieuwsbrieven, agenda en exposities: de werkversie, de gepubliceerde versie en de geschiedenis.',
    how: [
      'Van elk bericht en elke activiteit is er een werkversie, die de redactie bewerkt. Wat op de site staat, is een aparte, vastgelegde versie. Opslaan verandert de site dus niet; publiceren wel.',
      'Twee redacteuren die hetzelfde bewerken, overschrijven elkaar niet: elke werkversie heeft een nummer, en opslaan met een oud nummer wordt geweigerd.',
      'Elke versie die ooit op de site stond, blijft bewaard en is terug te halen.',
      'De module weet niets van inschrijvingen. Hij vraagt wel, via een eigen interface, of er inschrijvingen zijn voordat een activiteit wordt verwijderd. `forms` vult die interface in. Zo wijst de afhankelijkheid één kant op.'
    ],
    contains: ['de controllers voor Nieuws en voor Agenda', 'de regels voor versies en voor wat gepubliceerd mag worden', 'het opschonen van HTML uit de teksteditor'],
    kotlin: `/** Wat op de site staat; voor render. */
interface PublishedContent {
    fun news(): List<NewsDto>
    fun activities(): List<ActivityDto>
    fun draft(item: ContentRef): ContentDto          // de werkversie, voor een voorbeeld
}

/** Voor publish. */
interface ContentPublishing {
    fun pendingChanges(): List<ChangeDto>
    fun publish(items: List<ContentRef>, by: UserId): List<PublishedVersionRef>
}

/** Voor forms. */
interface ActivitySettings {
    fun registrationSettings(id: ActivityId): RegistrationSettingsDto?
}

/** Wordt ingevuld door forms; zo hoeft content forms niet te kennen. */
interface ActivityRegistrations {
    fun counts(id: ActivityId): RegistrationCountsDto
    fun hasRegistrations(id: ActivityId): Boolean
}

// gebeurtenissen
data class ActivityCancelled(val id: ActivityId, val reason: String?)
data class ActivityChanged(val id: ActivityId, val dateChanged: Boolean)`,
    uses: [['media', 'nagaan of een gekozen foto bestaat'], ['auth', 'de rechten per onderdeel'], ['audit', 'handelingen van de redactie vastleggen']],
    tables: ['news_items', 'activities', 'published_versions', 'published_history'],
    controllers: [
      { name: 'EditorialNewsController', g: 'editorial', re: /^\/news(?!.*\/preview$)/ },
      { name: 'EditorialActivitiesController', g: 'editorial', re: /^\/activities(?!.*(\/preview$|registrations))/ }
    ] },

  { id: 'media', layer: 'mid', x: 475, y: 450, title: 'Foto\'s en documenten',
    does: 'Het uploaden, verkleinen en bewaren van de foto\'s en documenten van de redactie.',
    how: [
      'Een upload wordt gecontroleerd op soort en grootte. Van een foto maakt de module een paar vaste formaten.',
      'De gegevens staan in de database; de bestanden zelf in een map op de server. Bij publiceren gaan ze mee naar de hosting.',
      'Een bestand dat nog in gebruik is, wordt niet verwijderd. Of het in gebruik is, vraagt de module via een eigen interface, die `content` invult.'
    ],
    contains: ['de controller voor Foto\'s en documenten', 'het verkleinen van afbeeldingen', 'de opslag op de schijf'],
    kotlin: `interface MediaLibrary {
    fun find(id: MediaId): MediaDto?
    fun exists(ids: Collection<MediaId>): Set<MediaId>
    fun file(id: MediaId, size: MediaSize): Path
}

/** Wordt ingevuld door content; zo hoeft media content niet te kennen. */
interface MediaUsage {
    fun usedIn(id: MediaId): List<ContentRef>
}

enum class MediaSize { ORIGINAL, LARGE, SMALL }`,
    uses: [['auth', 'de rechten van de redactie'], ['audit', 'handelingen van de redactie vastleggen']],
    tables: ['media'],
    controllers: [{ name: 'EditorialMediaController', g: 'editorial', re: /^\/media/ }] },

  { id: 'hosting', layer: 'mid', x: 765, y: 450, title: 'De hosting',
    does: 'De verbinding met de webhosting: bestanden sturen en ophalen met ftp.',
    how: [
      'Dit is de enige module die de hosting aanspreekt. Hij kent het ftp-account van deze omgeving, dat alleen in zijn eigen map kan.',
      'Bij het sturen vergelijkt de module elk bestand met wat er de vorige keer is neergezet (grootte en sha256) en stuurt alleen wat is gewijzigd. Eerst komen de nieuwe bestanden, dan de pagina\'s die ernaar verwijzen.',
      'De module haalt ook bestanden op: de gegevensbestanden van ZCBS, voor het inlezen van het archief. Dat is alleen-lezen.',
      'De onderhoudspagina aan- en uitzetten gaat ook hier.'
    ],
    contains: ['de controller voor Naar de hosting', 'de ftp-verbinding', 'het vergelijken van wat er staat met wat er moet staan'],
    kotlin: `interface HostingUploads {
    /** Stuurt een editie van de site; alleen wat is gewijzigd. */
    fun send(edition: Path, reason: UploadReason): UploadId
    fun latest(): UploadDto?

    /** Losse bestanden, bijvoorbeeld de miniaturen van het archief. */
    fun put(files: List<HostingFile>)
}

interface HostingFiles {
    /** Alleen-lezen; voor de gegevensbestanden van ZCBS. */
    fun list(directory: String): List<RemoteFileDto>
    fun fetch(path: String, into: Path)
}`,
    uses: [['auth', 'alleen de beheerder mag dit'], ['audit', 'vastleggen wat er is verstuurd en ingezien']],
    tables: ['hosting_files', 'hosting_uploads'],
    external: ['de webhosting', 'via ftp: de site, en de bestanden van ZCBS'],
    controllers: [{ name: 'TechnicalHostingController', g: 'technical', re: /^\/hosting/ }] },

  { id: 'auth', layer: 'base', x: 40, y: 610, title: 'Inloggen en rechten',
    does: 'Inloggen met Google, de inlogs, de accounts en wie wat mag.',
    how: [
      'Inloggen gaat met Google. De server controleert het bewijs van Google en geeft een eigen code terug, die de browser bij elke aanroep meestuurt. Er zijn geen cookies.',
      'De server bewaart van die code alleen een vingerafdruk. Een account zonder rechten is een gewone bezoeker.',
      'Elke controller vraagt hier wie de aanroep doet en of die het recht heeft. De rechten worden dus op één plek bepaald.',
      'De module controleert ook de sleutels van programma\'s: die van hkh-workflow en die van de bijwerker.'
    ],
    contains: ['de controllers voor Inloggen, voor Personen en rechten en voor het eigen account', 'het filter dat bij elke aanroep de code of de sleutel controleert', 'de grens aan het aantal inlogpogingen'],
    kotlin: `interface CurrentUser {
    fun find(): UserDto?                       // null: niet ingelogd
    fun require(): UserDto                     // anders 401
    fun requireRight(right: Right): UserDto    // anders 403
}

interface Users {
    fun byId(id: UserId): UserDto?
    fun withRight(right: Right): List<UserDto>
}

interface Sessions {
    fun endAll(reason: String)                 // voor het vullen van test
}

enum class Right { NEWS, ACTIVITIES, MESSAGES, STAFF, STATISTICS, ADMIN }
data class UserDto(val id: UserId, val name: String, val email: String, val rights: Set<Right>)

// gebeurtenis, als iemand zijn account verwijdert of wordt verwijderd
data class UserDeleted(val id: UserId)`,
    uses: [['audit', 'inlogpogingen en wijzigingen van rechten vastleggen']],
    tables: ['users', 'sessions'],
    controllers: [
      { name: 'AuthController', g: 'auth', re: /./ },
      { name: 'EditorialUsersController', g: 'editorial', re: /^\/users/ },
      { name: 'AccountController', g: 'account', re: /^$/ }
    ] },

  { id: 'mail', layer: 'base', x: 400, y: 610, title: 'E-mail',
    does: 'Het versturen van e-mail, via een wachtrij in de database.',
    how: [
      'Een module die wil mailen, zet de e-mail klaar in dezelfde transactie als zijn eigen wijziging. De inschrijving en de bevestiging horen zo altijd bij elkaar: ze staan er allebei, of geen van beide.',
      'Een taak verstuurt elke minuut wat klaarstaat en probeert het opnieuw als het mislukt.',
      'De teksten van de e-mails zijn sjablonen in deze module. Op test gaat alle e-mail naar één vast adres.'
    ],
    contains: ['de controller voor E-mail in het technische beheer', 'de sjablonen van de e-mails', 'de taak die verstuurt'],
    kotlin: `interface MailOutbox {
    /** Zet een e-mail klaar; versturen gebeurt daarna. Hoort in de transactie van de aanroeper. */
    fun queue(mail: MailDto)
    fun stuck(): Int                    // voor het startscherm
    fun discardPending()                // voor het vullen van test
}

data class MailDto(val to: String, val template: MailTemplate, val values: Map<String, String>)
enum class MailTemplate { REGISTRATION_CONFIRMED, WAITLIST_PROMOTED, REGISTRATION_CANCELLED, ACTIVITY_CANCELLED, ACTIVITY_CHANGED, NEW_MESSAGE, TEST }`,
    uses: [['auth', 'alleen de beheerder mag de wachtrij zien'], ['audit', 'mislukte e-mail vastleggen']],
    tables: ['outbox_mails'],
    controllers: [{ name: 'TechnicalMailController', g: 'technical', re: /^\/mail/ }] },

  { id: 'audit', layer: 'base', x: 760, y: 610, title: 'Logboek',
    does: 'Drie logboeken: gebeurtenissen op de server, elke aanroep van de API, en handelingen in het beheer.',
    how: [
      'Elke module meldt hier wat er gebeurt. Een handeling in het beheer (wie deed wat) wordt vastgelegd in dezelfde transactie als de handeling zelf.',
      'Een filter legt van elke aanroep het adres, de code en de duur vast. Geen inhoud, en geen codes of sleutels.',
      'De bijwerker stuurt zijn eigen logregels hierheen, via de interne API.',
      'Dit is de onderste module: hij gebruikt geen enkele andere. Wie er iets leest, wordt gecontroleerd door de controller, met een kleine interface die `auth` invult.'
    ],
    contains: ['de controller voor Logboek', 'de controller van de interne API', 'het filter dat aanroepen vastlegt', 'de taak die oude regels opruimt'],
    kotlin: `interface ActionLog {
    /** Wie deed wat in het beheer. Hoort in de transactie van de aanroeper. */
    fun record(by: UserId, action: String, subject: String, details: Map<String, String> = emptyMap())
}

interface EventLog {
    fun info(source: String, message: String)
    fun warning(source: String, message: String)
    fun error(source: String, message: String, cause: Throwable? = null)
    fun recentErrors(since: Instant): Int      // voor het startscherm
}

/** Wordt ingevuld door auth; zo hoeft audit auth niet te kennen. */
interface AccessCheck {
    fun requireAdmin()
    fun requireUpdaterKey()
}`,
    uses: [],
    tables: ['log_events', 'request_log', 'action_log'],
    controllers: [
      { name: 'TechnicalLogController', g: 'technical', re: /^\/log/ },
      { name: 'InternalLogController', g: 'internal', re: /./ }
    ] }
];

// Gebeurtenissen: wie ze uitstuurt en wie luistert. In het diagram een stippellijn.
const EVENTS = [
  ['content', 'forms', 'ActivityCancelled, ActivityChanged', 'de deelnemers mailen'],
  ['collection', 'aisearch', 'ArchiveImported', 'samenvattingen maken van nieuwe lange stukken'],
  ['auth', 'aisearch', 'UserDeleted', 'de gesprekken van dat account verwijderen']
];

// Verwijzingen tussen tabellen. [van, naar, hoe]. Binnen een module is het een sleutel met controle
// door de database; tussen modules alleen een nummer, zonder controle.
const RELATIONS = [
  ['sessions', 'users'],
  ['published_versions', 'news_items'], ['published_versions', 'activities'], ['published_history', 'published_versions'],
  ['publication_items', 'publications'], ['publication_items', 'published_history'],
  ['registrations', 'activities'],
  ['archive_text_parts', 'archive_items'],
  ['questions', 'conversations'], ['answers', 'questions'], ['answer_sources', 'answers'], ['answer_findings', 'answers'], ['answer_corrections', 'answers'], ['answer_shares', 'answers'],
  ['ai_usage', 'questions'], ['ai_usage_steps', 'ai_usage'], ['ai_spending', 'questions'],
  ['answer_sources', 'archive_items'], ['conversations', 'users'], ['action_log', 'users'],
  ['news_items', 'media'], ['activities', 'media'],
  ['hosting_files', 'hosting_uploads']
];

// ---- het diagram van de modules: de plek van elk vak, en de pijlen met hun route
const BOX = { w: 220, h: 84 };
const POS = {
  overview: [40, 26, 1080, 62],
  publish: [200, 130], environment: [640, 130],
  render: [100, 280], forms: [470, 280], aisearch: [800, 280],
  content: [160, 430], collection: [640, 430], operations: [930, 430],
  media: [100, 580], hosting: [580, 580], workflowlog: [900, 580],
  auth: [40, 740, 340, 84], mail: [410, 740, 340, 84], audit: [780, 740, 340, 84]
};
// [van, naar, punten, tekst, waar de tekst staat, gebeurtenis]
const ARROWS = [
  ['publish', 'render', [[260, 214], [260, 280]], 'editie opbouwen', [262, 247]],
  ['publish', 'content', [[345, 214], [345, 430]], 'versies vastleggen', [345, 395]],
  ['publish', 'hosting', [[420, 185], [445, 185], [445, 555], [620, 555], [620, 580]], 'editie versturen', [530, 555]],
  ['render', 'content', [[240, 364], [240, 430]], 'inhoud lezen', [240, 410]],
  ['render', 'media', [[130, 364], [130, 580]], 'foto\'s ophalen', [130, 545]],
  ['content', 'media', [[280, 514], [280, 580]], 'bestaat de foto?', [280, 547]],
  ['forms', 'content', [[500, 364], [380, 452]], 'plaatsen en sluitdatum', [520, 395]],
  ['environment', 'forms', [[665, 214], [665, 280]], 'onherkenbaar maken', [640, 247]],
  ['environment', 'aisearch', [[830, 214], [830, 280]], 'gesprekken loskoppelen', [850, 247]],
  ['environment', 'operations', [[860, 172], [1085, 172], [1085, 430]], 'kopie van productie', [1085, 247]],
  ['aisearch', 'collection', [[820, 364], [820, 430]], 'zoeken en passages', [760, 397]],
  ['collection', 'hosting', [[720, 514], [720, 580]], 'ZCBS-bestanden en miniaturen', [760, 547]],
  ['content', 'forms', [[370, 430], [470, 335]], 'afgelast of gewijzigd', [395, 372], true],
  ['collection', 'aisearch', [[850, 430], [850, 364]], 'ingelezen', [895, 397], true]
];
