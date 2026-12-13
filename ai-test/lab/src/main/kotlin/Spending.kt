import java.nio.file.Files
import java.nio.file.Path
import java.nio.file.StandardCopyOption.*
import java.time.Instant
import java.time.YearMonth
import java.time.ZoneId
import java.util.concurrent.TimeUnit

internal const val FREE="meta/muse-ember-1.1:free"
internal var spending:Spending?=null
private val amsterdam=ZoneId.of("Europe/Amsterdam")
private fun month(at:Instant)=YearMonth.from(at.atZone(amsterdam)).toString()
internal fun week(at:Instant)=at.atZone(amsterdam).toLocalDate()
    .with(java.time.temporal.TemporalAdjusters.previousOrSame(java.time.DayOfWeek.MONDAY)).toString()
data class Balance(val month:String,val spentUsd:Double,val euroPerCredit:Double,val limitEuro:Double,val freeOnly:Boolean,val weekStart:String,val weekSpent:Double,val weekLimit:Double)
data class Reservation(val month:String,val week:String,val amount:Double)
data class Rates(val prompt:Double,val completion:Double,val request:Int=0)
internal fun priceLimit(model:String)=when(model){
    FREE -> Rates(0.0,0.0)
    "anthropic/claude-opus-5.5","google/gemini-4-neon" -> Rates(5.0,25.0)
    "anthropic/claude-sonnet-5.5" -> Rates(3.0,15.0)
    "meta/muse-ember" -> Rates(0.15,0.75)
    "anthropic/claude-haiku-5.5" -> Rates(0.6,3.0)
    "google/gemini-3.8-flash" -> Rates(1.0,5.0)
    else -> Rates(2.0,10.0)
}

// One local server. Reserve before dispatch so simultaneous workers cannot spend the same credit.
// A missing final usage record leaves the reservation in place, including after a restart.
class Spending(private val folder:Path,private val rate:Double=1.0,private val limit:Double=100.0){
    init { require(rate.isFinite() && rate>0 && limit.isFinite() && limit>=0) }
    private val weeklyLimit=25.0
    private val withFee=1.055 // Standard card purchase fee
    private val totals=mutableMapOf<String,Double>()
    private fun ledger(key:String)=folder.resolveSibling("kosten-$key.json")
    private fun total(key:String)=totals.getOrPut(key){
        val file=ledger(key)
        if(Files.exists(file)) mapper.readTree(file.toFile()).required("spentUsd").doubleValue()
        else Files.newDirectoryStream(folder,"*.json").use { files ->
            files.sumOf { path ->
                val r=mapper.readTree(path.toFile())
                val date=Instant.parse(r["date"].asText())
                if(key!=month(date) && key!="week-"+week(date)) 0.0
                else r["steps"].sumOf { it.path("cost").asDouble() }
            }
        }
    }
    private fun save(key:String,amount:Double){
        val file=ledger(key)
        val tmp=Files.createTempFile(file.parent,"reservering",".tmp")
        try {
            mapper.writeValue(tmp.toFile(),mapOf("spentUsd" to amount))
            Files.move(tmp,file,ATOMIC_MOVE,REPLACE_EXISTING)
            totals[key]=amount
        } finally { Files.deleteIfExists(tmp) }
    }
    @Synchronized fun balance(at:Instant=Instant.now()):Balance {
        val key=month(at)
        val used=total(key)
        // Leave a small margin to avoid starting a paid question on the last cents.
        val monday=week(at)
        val weekUsed=total("week-"+monday)*withFee
        return Balance(key,used,rate,limit,(used+0.20)*rate>=limit || weekUsed+0.20>=weeklyLimit,monday,weekUsed,weeklyLimit)
    }
    @Synchronized fun reserve(amount:Double,at:Instant=Instant.now()):Reservation? {
        require(amount.isFinite() && amount>=0)
        val key=month(at)
        val next=total(key)+amount
        val wk="week-"+week(at)
        val weekNext=total(wk)+amount
        if(next*rate>limit || weekNext*withFee>weeklyLimit)return null
        save(wk,weekNext)
        save(key,next)
        return Reservation(key,wk,amount)
    }
    @Synchronized fun settle(held:Reservation,cost:Double?){
        if(cost!=null && cost.isFinite() && cost>=0)
            for(key in listOf(held.week,held.month)) save(key,(total(key)-held.amount).coerceAtLeast(0.0)+cost)
    }
}

// Free OpenRouter requests share a rolling minute window across all steps.
internal object FreeCalls {
    private val starts=ArrayDeque<Long>()
    @Synchronized fun acquire(){
        val minute=TimeUnit.SECONDS.toNanos(61)
        while(true){
            val now=System.nanoTime()
            while(starts.isNotEmpty() && now-starts.first()>=minute) starts.removeFirst()
            if(starts.size<20){ starts.addLast(now); return }
            TimeUnit.NANOSECONDS.sleep(minute-(now-starts.first()))
        }
    }
}
