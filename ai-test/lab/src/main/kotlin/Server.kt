import com.fasterxml.jackson.databind.ObjectMapper
import com.fasterxml.jackson.databind.node.ObjectNode
import com.sun.net.httpserver.HttpExchange
import com.sun.net.httpserver.HttpServer
import java.net.InetSocketAddress
import java.nio.file.Files
import java.nio.file.Path
import java.nio.file.StandardCopyOption.*
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicReference

val mapper = ObjectMapper()
private val folder = Path.of("../lokaal/metingen")
private val current = AtomicReference<ObjectNode?>()
private val worker = Executors.newSingleThreadExecutor()

private fun save(node: ObjectNode) {
    val tmp = Files.createTempFile(folder,"meting",".tmp")
    mapper.writeValue(tmp.toFile(),node)
    Files.move(tmp,folder.resolve(node["id"].asText()+".json"),ATOMIC_MOVE,REPLACE_EXISTING)
}

private fun HttpExchange.send(code:Int, type:String, data:ByteArray) {
    responseHeaders.set("Content-Type","$type; charset=utf-8")
    responseHeaders.set("Cache-Control","no-store")
    responseHeaders.set("X-Content-Type-Options","nosniff")
    responseHeaders.set("Content-Security-Policy","default-src 'self'; img-src 'self' https://hkh.vdzonsoftware.nl; frame-ancestors 'none'; base-uri 'none'")
    sendResponseHeaders(code,data.size.toLong())
    responseBody.use { it.write(data) }
}

private fun HttpExchange.json(value:Any, status:Int=200) =
    send(status,"application/json",mapper.writeValueAsBytes(value))

private fun HttpExchange.input(): ObjectNode {
    require(requestHeaders.getFirst("Content-Type")=="application/json")
    val bytes=requestBody.readNBytes(8193)
    require(bytes.size<=8192)
    return mapper.readTree(bytes) as ObjectNode
}

private fun read(file:Path) = mapper.readTree(file.toFile()) as ObjectNode

fun main() {
    val archive=Archive(Path.of("../lokaal/archief.jsonl"))
    Files.createDirectories(folder)
    val port=System.getenv("ZOEKLAB_PORT")?.toIntOrNull() ?: 8787
    spending=Spending(folder,System.getenv("ZOEKLAB_EURO_PER_CREDIT")?.toDouble() ?: 1.0,
        System.getenv("ZOEKLAB_MAANDBUDGET")?.toDouble() ?: 100.0)
    val depthLimit=System.getenv("ZOEKLAB_VERDIEPINGEN")?.toInt() ?: 3
    val quota=Quotas(folder.parent.resolve("limieten.json"),depthLimit)
    val completed=java.util.concurrent.ConcurrentHashMap<String,String>()
    Files.newDirectoryStream(folder,"*.json").use { files ->
        files.forEach { path ->
            val old=read(path)
            if(old.hasNonNull("parentId") && old.path("status").asText()=="done")
                completed[old["parentId"].asText()]=old["id"].asText()
        }
    }
    fun start(run:Run,prior:EarlierArticle?=null,followUp:FollowUp?=null){
        current.set(mapper.valueToTree(run))
        worker.submit {
            try {
                val publish:(Run)->Unit={ state ->
                    val snapshot=mapper.valueToTree<ObjectNode>(state)
                    if(state.status=="running") current.set(snapshot) else {
                        save(snapshot)
                        if(state.status=="done" && state.parentId!=null)completed[state.parentId]=state.id
                    }
                }
                if(prior!=null || followUp!=null)Research(archive,run,publish,prior,followUp).execute()
                else Experiment(archive,run,publish).execute()
            } finally {current.set(null)}
        }
    }
    val server=HttpServer.create(InetSocketAddress("127.0.0.1",port),0)
    server.executor=Executors.newVirtualThreadPerTaskExecutor()
    server.createContext("/") { exchange ->
        with(exchange) {
            try {
                require(requestHeaders.getFirst("Host") in listOf("127.0.0.1:$port","localhost:$port"))
                val cookie=requestHeaders.getFirst("Cookie").orEmpty().split(';').map { it.trim() }
                    .firstOrNull { it.startsWith("hkh_reader=") }?.substringAfter('=')
                    ?.takeIf { runCatching { java.util.UUID.fromString(it).toString()==it }.getOrDefault(false) }
                val reader=cookie ?: java.util.UUID.randomUUID().toString()
                if(cookie==null && requestURI.path in listOf("/","/archief","/api/info") || (cookie==null && requestURI.path.startsWith("/api/deepen/")))responseHeaders.add("Set-Cookie","hkh_reader=$reader; HttpOnly; SameSite=Strict; Path=/; Max-Age=2592000")
                val route=requestURI.path
                val id=route.substringAfterLast("/")
                val file=if (id.matches(Regex("[a-f0-9-]{36}"))) folder.resolve("$id.json") else null
                when {
                    requestMethod=="GET" && route=="/logo.png" -> send(200,"image/png",Files.readAllBytes(Path.of("../../docs/mockup-website/assets/logo.png")))
                    requestMethod=="GET" && route=="/letter.ttf" -> send(200,"font/ttf",Files.readAllBytes(Path.of("../../docs/mockup-website/assets/letter.ttf")))
                    requestMethod=="GET" && route in setOf("/","/style.css","/app.js","/article.js","/archief","/archief.css","/archief.js") -> {
                        val resource=when(route) { "/" -> "/index.html"; "/archief" -> "/archief.html"; else -> route }
                        val mime=when(resource.substringAfterLast('.')) { "html" -> "text/html"; "js" -> "text/javascript"; else -> "text/css" }
                        send(200,mime,Archive::class.java.getResourceAsStream(resource)!!.use { it.readBytes() })
                    }
                    requestMethod=="GET" && route=="/api/info" -> json(mapOf("models" to models,
                        "profiles" to profiles, "balance" to spending!!.balance(),
                        "capacity" to quota.capacity(reader,spending!!.balance()),"limit" to dailyLimit,
                        "methods" to methodNames, "size" to archive.size,
                        "date" to archive.date,"ready" to available,"active" to current.get()?.path("id")))
                    requestMethod=="GET" && route=="/api/runs" -> {
                        val history=Files.newDirectoryStream(folder,"*.json").use { files ->
                            files.map { read(it).apply { remove(listOf("article","originalArticle","quick","sources","facts")) } }
                        }
                        json(history.sortedByDescending { it["date"].asText() })
                    }
                    file!=null && route=="/api/deepen/$id" && Files.exists(file) -> {
                        val prior=EarlierArticle(read(file))
                        if(requestMethod=="GET")json(mapOf("remaining" to quota.capacity(reader,spending!!.balance()).left["verdieping"],"limit" to depthLimit,
                            "enabled" to (available && canDeepen(spending!!.balance())), "existing" to completed[id]))
                        else {
                            require(requestMethod=="POST" && cookie!=null)
                            input()
                            synchronized(current){
                                val existing=completed[id]
                                when {
                                    existing!=null -> json(mapOf("id" to existing))
                                    current.get()!=null -> json("Er loopt al een onderzoek.",409)
                                    !available || !canDeepen(spending!!.balance()) -> json("Onvoldoende week- of maandbudget.",402)
                                    else -> {
                                        val choice=quota.accept(reader,"verdieping",spending!!.balance())
                                        if(choice==null)json("Daglimiet bereikt.",429)
                                        else {
                                            val run=Run(prior.question,"parallel",depthSet.quick,depthSet.writer,archive.date,
                                                planner=depthSet.plan,visitor=true,selection=choice,modelSet=depthSet,parentId=id,resolvedQuestion=prior.resolvedQuestion)
                                            start(run,prior)
                                            json(mapOf("id" to run.id),202)
                                        }
                                    }
                                }
                            }
                        }
                    }
                    requestMethod=="GET" && file!=null && route=="/api/runs/$id" -> {
                        val active=current.get()
                        if (active?.path("id")?.asText()==id) json(active)
                        else if (Files.exists(file)) json(read(file))
                        else json("Onbekende meting",404)
                    }
                    requestMethod=="POST" && route in setOf("/api/questions","/api/runs") -> {
                        val data=input()
                        val question=data.path("question").asText().trim()
                        val visitor=route=="/api/questions"
                        val followUpTo=data.get("followUpTo")?.asText()
                        val followUp=followUpTo?.let {
                            require(visitor && !data.has("profile"))
                            fun loadRun(key:String):ObjectNode {
                                require(key.matches(Regex("[a-f0-9-]{36}")))
                                return read(folder.resolve("$key.json"))
                            }
                            val previous=loadRun(it)
                            val original=if(previous.hasNonNull("parentId"))loadRun(previous["parentId"].asText()) else previous
                            FollowUp(previous,original)
                        }
                        val requested=followUp?.profile ?: data.get("profile")?.asText()
                        if(!available) json("OPENROUTER_TOKEN ontbreekt.",503)
                        else synchronized(current) {
                            require(question.length in 2..600)
                            if(current.get()!=null) json("Er loopt al een onderzoek.",409)
                            else {
                                require(cookie!=null)
                                val run=if(visitor || spending!!.balance().freeOnly) {
                                    require(requested==null || requested in profiles)
                                    val choice=quota.accept(reader,requested,spending!!.balance())
                                    if(choice==null){
                                        json("Vraaglimiet bereikt.",429)
                                        return@synchronized
                                    }
                                    val set=profiles.getValue(choice.profile)
                                    Run(question,"parallel",set.quick,set.writer,archive.date,planner=set.plan,
                                        visitor=true,selection=choice,modelSet=set,followUpTo=followUpTo)
                                } else {
                                    require(requested==null)
                                    Run(question,data.path("method").asText(),data.path("quickModel").asText(),
                                        data.path("writer").asText(),archive.date).also {
                                        require(it.method in methodNames && it.quickModel in models && it.writer in models)
                                    }
                                }
                                start(run,followUp=followUp)
                                json(mapOf("id" to run.id),202)
                            }
                        }
                    }
                    requestMethod=="POST" && file!=null && route.startsWith("/api/review/") -> {
                        val data=input()
                        val item=read(file)
                        require(item["status"].asText()=="done")
                        for (key in listOf("quickScore","articleScore")) {
                            val score=data.path(key).asInt()
                            require(score in 1..10)
                            item.put(key,score)
                        }
                        item.put("note",data.path("note").asText().take(1000))
                        save(item)
                        json(item)
                    }
                    else -> json("Onbekende route",404)
                }
            } catch (e: Exception) {
                if (responseCode==-1) json("Kon deze aanvraag niet verwerken.",400)
            } finally { close() }
        }
    }
    server.start()
    println("Zoeklab op http://127.0.0.1:$port met ${archive.size} stukken")
}
