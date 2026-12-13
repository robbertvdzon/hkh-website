import java.nio.file.Files
import java.nio.file.Path
import java.nio.file.StandardCopyOption.*
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId

private const val MUSE="meta/muse-ember"
private const val HAIKU="anthropic/claude-haiku-5.5"
private const val SONNET="anthropic/claude-sonnet-5.5"
data class ModelSet(val label:String,val quick:String,val plan:String,val researcher:String,
                    val writer:String,val audit:String,val verify:String,val batches:Int=8,val plans:Int=2)
val standard=ModelSet("Gebruikers",MUSE,MUSE,MUSE,HAIKU,"google/gemini-3.8-flash",HAIKU)
val profiles=linkedMapOf(
    "medewerkers" to ModelSet("Medewerkers",SONNET,SONNET,HAIKU,"anthropic/claude-opus-5.5","google/gemini-4-neon",SONNET),
    "gebruikers" to standard,
    "budget" to ModelSet("Budget",MUSE,MUSE,MUSE,MUSE,HAIKU,MUSE,3),
    "gratis" to ModelSet("Gratis",FREE,FREE,FREE,FREE,FREE,FREE,batches=1,plans=1)
)
const val dailyLimit=70
private val zone=ZoneId.of("Europe/Amsterdam")
data class Selection(val profile:String,val reason:String,val day:String,val number:Int)

data class Capacity(val left:Map<String,Int>,val next:String?,val reason:String,val today:Int,
                    val weekCount:Int,val weekLimit:Int,val freeToday:Int)

class Quotas(private val path:Path,depth:Int=3) {
    private val daily=linkedMapOf("gebruikers" to 3,"budget" to 5,"gratis" to 10,"verdieping" to depth)
    private val weekly=mapOf("gebruikers" to 175,"budget" to 350,"verdieping" to 10)
    private val weekLimit=1000
    private val freeLimit=125
    private var data=if(Files.exists(path))mapper.readTree(path.toFile()) as com.fasterxml.jackson.databind.node.ObjectNode else mapper.createObjectNode()
    // Before browser quotas existed we only knew global usage. Seed those totals once.
    init {
        val history=path.resolveSibling("metingen")
        if(!Files.exists(path) && Files.isDirectory(history)){
            val now=Instant.now()
            val days=data.putObject("day").put("period",date(now))
            val weeks=data.putObject("week").put("period",week(now))
            Files.newDirectoryStream(history,"*.json").use { files ->
                for(file in files){
                    val r=mapper.readTree(file.toFile())
                    val kind=r.path("selection").path("profile").asText()
                    if(kind !in profiles && kind!="verdieping")continue
                    val at=Instant.parse(r["date"].asText())
                    val tier=if(kind=="medewerkers")"gebruikers" else kind
                    if(date(at)==date(now) && tier!="verdieping")days.put("total",days.path("total").asInt()+1)
                    if(week(at)==week(now)){
                        weeks.put("total",weeks.path("total").asInt()+1)
                        weeks.put(tier,weeks.path(tier).asInt()+1)
                    }
                }
            }
        }
    }
    private fun date(now:Instant)=now.atZone(zone).toLocalDate().toString()
    private fun utc(now:Instant)=now.atZone(java.time.ZoneOffset.UTC).toLocalDate().toString()
    private fun used(section:String,key:String,period:String)=data.path(section).let {
        if(it.path("period").asText()==period)it.path(key).asInt() else 0
    }
    @Synchronized fun capacity(reader:String,b:Balance,now:Instant=Instant.now()):Capacity {
        val day=date(now)
        val week=week(now)
        val all=used("week","total",week)
        val today=used("day","total",day)
        val free=used("utc","gratis",utc(now))
        val left=daily.mapValues { (tier,max) ->
            val remaining=max-used("day","$reader-$tier",day)
            val group=if(tier=="gratis")freeLimit-free else weekly.getValue(tier)-used("week",tier,week)
            val closed=when(tier){
                "gebruikers" -> b.freeOnly || today>=dailyLimit
                "budget" -> b.freeOnly
                "verdieping" -> !canDeepen(b)
                else -> false
            }
            if(closed)0 else minOf(remaining,group,weekLimit-all).coerceAtLeast(0)
        }
        val next=listOf("gebruikers","budget","gratis").firstOrNull { left.getValue(it)>0 }
        val reason=when {
            all>=weekLimit -> "weeklimiet"
            next==null -> "daglimiet"
            b.freeOnly -> if(b.weekSpent+0.20>=b.weekLimit)"weekbudget" else "maandgrens"
            next=="gebruikers" -> "standaard"
            next=="budget" && today>=dailyLimit -> "daggrens"
            else -> "quotum"
        }
        return Capacity(left,next,reason,today,all,weekLimit,free)
    }
    @Synchronized fun accept(reader:String,requested:String?,b:Balance,now:Instant=Instant.now()):Selection? {
        require(requested==null || requested in profiles || requested=="verdieping")
        val c=capacity(reader,b,now)
        val manual=if(requested=="medewerkers")"gebruikers" else requested
        val allowed=manual!=null && c.left.getValue(manual)>0
        if(!allowed && (requested=="verdieping" || requested=="gratis" || (requested=="budget" && c.next=="gebruikers")))return null
        val profile=if(allowed)requested!! else c.next ?: return null
        val tier=if(profile=="medewerkers")"gebruikers" else profile
        val day=date(now)
        val copy=data.deepCopy()
        fun increment(section:String,period:String,key:String){
            val node=copy.withObjectProperty(section)
            if(node.path("period").asText()!=period){node.removeAll();node.put("period",period)}
            node.put(key,node.path(key).asInt()+1)
        }
        increment("day",day,"$reader-$tier")
        if(tier!="verdieping")increment("day",day,"total")
        increment("week",week(now),tier)
        increment("week",week(now),"total")
        if(tier=="gratis")increment("utc",utc(now),"gratis")
        val tmp=Files.createTempFile(path.parent,"limieten",".tmp")
        try {
            mapper.writeValue(tmp.toFile(),copy)
            Files.move(tmp,path,ATOMIC_MOVE,REPLACE_EXISTING)
            data=copy
        } finally { Files.deleteIfExists(tmp) }
        return Selection(profile,if(allowed)"handmatig" else c.reason,day,c.weekCount+1)
    }
}
