import com.fasterxml.jackson.databind.JsonNode
val depthSet=standard.copy(label="Verdieping",writer=profiles.getValue("medewerkers").writer,plans=3)
internal fun canDeepen(b:Balance)=!b.freeOnly && b.weekSpent+1.50<=b.weekLimit && (b.spentUsd+1.50)*b.euroPerCredit<=b.limitEuro

internal class EarlierArticle(node:JsonNode) {
    val question=node.required("question").asText()
    val resolvedQuestion=node.get("resolvedQuestion")?.textValue()
    val article=node.required("article").asText()
    val issues=node.path("findings").filter { !it.hasNonNull("correctie") }.map { it.path("reden").asText() }
    private val references=Regex("""\[([0-9, ]+)]""")
    private val text=article.replace(Regex("""(?im)^[ *]*foto *:? *\[?\d+\]?[ *.]*$"""),"")
    val draft=text.replace(references,"").take(24000)
    private val cited=references.findAll(article).flatMap {
        it.groupValues[1].split(',').mapNotNull { n -> n.trim().toIntOrNull() }
    }.toSet()
    val ids=node.path("sources").filter { it.path("number").asInt() in cited }.map { it.path("id").asText() }.toSet()
    init {
        require(node.path("status").asText()=="done" && !node.hasNonNull("parentId") && article.isNotBlank())
    }
}
