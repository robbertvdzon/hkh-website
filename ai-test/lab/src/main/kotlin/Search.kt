import java.nio.file.Files
import java.nio.file.Path
import java.text.Normalizer

private val punctuation = Regex("[^a-z0-9]+")
private val marks = Regex("\\p{M}+")
internal fun normalize(input: String) = Normalizer.normalize(input.lowercase(), Normalizer.Form.NFD)
    .replace(marks, "").replace(Regex("['’]"), "").replace(punctuation, " ").trim()

private val stop = "wat wie waar wanneer hoe welke waarom weet je over van de een het en er op in door aan tijdens dat niet veel mensen zijn leuke feitjes woonden kan wil ik mij met voor uit is te om vertel kun meer heemskerk".split(" ").toSet()

interface SearchMethod {
    val name: String
    fun terms(question: String, plan: () -> String): List<String>
}

object Literal : SearchMethod {
    override val name = "Direct zoeken"
    override fun terms(question: String, plan: () -> String): List<String> {
        val words = normalize(question).split(" ").filter { it.length >= 2 && it !in stop }
        return words.ifEmpty { listOf(normalize(question)) }.distinct().take(8)
    }
}

object Planned : SearchMethod {
    override val name = "AI-zoekplan"
    override fun terms(question: String, plan: () -> String): List<String> {
        val terms = plan().split('|','\n',',').map(::normalize).filter { it.length in 2..65 }
        return (terms + Literal.terms(question,plan)).distinct().take(10)
    }
}

val methods = mapOf("direct" to Literal, "plan" to Planned)
val methodNames = methods.mapValues { it.value.name } + researchModes.mapValues { it.value.label }

data class Item(val id: String, val title: String, val year: String, val description: String, val text: String, val summary:String="") {
    val descriptionKey=normalize(description)
    val summaryKey=normalize(summary)
    val heading = " " + normalize(title) + " "
    val meta = " " + normalize("$description $year") + " "
    val body = " " + normalize(text) + " "
}

data class Source(val number: Int, val id: String, val title: String, val year: String, val excerpt: String)

class Archive(path: Path) {
    internal val items = Files.newBufferedReader(path).useLines { lines ->
        lines.map { line ->
            val n = mapper.readTree(line)
            fun field(key: String) = n.path(key).asText("").trim()
            Item(field("id"), field("title").ifBlank { field("id") },field("year"),
                field("description"),field("text"),field("summary"))
        }.toList()
    }
    val size = items.size
    val date = Files.getLastModifiedTime(path).toInstant().toString()

    fun search(terms: List<String>): List<Source> {
        val keys = terms.map { " $it " }
        val matches = items.mapNotNull { item ->
            val score = keys.sumOf { term ->
                var points = if (term in item.heading) 12 else 0
                if (term in item.meta) points += 6
                if (term in item.body) points += 4
                points.toDouble()
            }
            if (score == 0.0) null else item to score + (if (item.text.isNotBlank()) 3 else 0)
        }.sortedByDescending { it.second }
        return matches.take(16).mapIndexed { i,(item,_) ->
            val position = keys.map { item.body.indexOf(it) }.filter { it >= 0 }.minOrNull() ?: 0
            val start = (position - 550).coerceIn(0,(item.text.length-1900).coerceAtLeast(0))
            val excerpt = listOf(item.description.take(850), item.text.drop(start).take(1900))
                .filter { it.isNotBlank() }.joinToString("\n")
            Source(i+1,item.id,item.title,item.year,excerpt)
        }
    }
}
