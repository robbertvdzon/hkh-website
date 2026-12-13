import java.util.List;
import java.util.Map;
import com.fasterxml.jackson.databind.ObjectMapper;

// Offline regression checks. Run with java -ea after compiling the lab.
class CorrectionChecks {
    public static void main(String[] args) {
        String old = "De verenigingen fuseerden in 1982 [9].";
        String corrected = old.replace("1982", "1992");
        String quote = "De verenigingen fuseerden in 1992.";
        String original = "## Begin\n"+old+" De club bleef bestaan [9].\nFoto [2]";
        var docs = Map.of(9, new Document(9,"archief","Test","","",quote));
        var item = new ObjectMapper().createObjectNode().put("tekst",old)
            .put("voorstel",corrected).put("bron",9).put("bewijs",quote);
        var ok = CorrectionsKt.proposals(original,List.of(item),docs);
        assert ok.size()==1;
        assert CorrectionsKt.revise(original,ok).equals(original.replace("1982","1992"));
        assert CorrectionsKt.proposals(original+old,List.of(item),docs).isEmpty();
        assert CorrectionsKt.proposals(original,List.of(item,item),docs).isEmpty();
        assert CorrectionsKt.proposals("## "+old,List.of(item),docs).isEmpty();
        for (String invalid : List.of(corrected.replace("[9]","[7]"),corrected+"\nFoto 7",old)) {
            var proposal = item.deepCopy().put("voorstel",invalid);
            assert CorrectionsKt.proposals(original,List.of(proposal),docs).isEmpty();
        }
        var invented = item.deepCopy().put("bewijs",quote.replace("1992","1993"));
        assert CorrectionsKt.proposals(original,List.of(invented),docs).isEmpty();
    }
}
