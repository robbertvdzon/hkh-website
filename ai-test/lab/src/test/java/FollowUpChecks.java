import java.nio.file.Files;
import java.time.Instant;

class FollowUpChecks {
    public static void main(String[] args) throws Exception {
        var mapper=ServerKt.getMapper();
        var original=mapper.readTree("""
            {"status":"done","question":"Wie waren dat?","resolvedQuestion":"Wie waren de leden van ADO?",
             "selection":{"profile":"budget"},"article":"Het eerste antwoord"}
            """);
        var depth=mapper.readTree("""
            {"status":"done","question":"Wie waren dat?","parentId":"abc",
             "selection":{"profile":"verdieping"},"article":"Het uitgebreide antwoord"}
            """);
        assert new FollowUp(original,original).getContext().get("onderwerp").contains("ADO");
        var next=new FollowUp(depth,original);
        assert next.getProfile().equals("budget");
        assert next.getContext().get("antwoord").equals("Het uitgebreide antwoord");
        try {
            new FollowUp(mapper.readTree("{\"status\":\"running\"}"),original);
            throw new AssertionError();
        } catch(IllegalArgumentException expected) {}
        var review=mapper.readTree("""
            {"vervolgvragen":["Wie waren de leden?", "wie waren de leden?", 3, "Losse tekst",
              "Waar speelden ze?", "Wie was voorzitter?", "Wanneer was dit?"]}
            """);
        assert FollowUpKt.suggestedQuestions(review).size()==3;
        var dir=Files.createTempDirectory("hkh-follow");
        var file=dir.resolve("quota.json");
        try {
            var quota=new Quotas(file,3);
            var b=new Balance("2026-07",0,1,100,false,"2026-07-06",0,25);
            var now=Instant.parse("2026-07-12T10:00:00Z");
            for(int i=0;i<3;i++)quota.accept("reader","verdieping",b,now);
            assert quota.accept("reader",next.getProfile(),b,now).getProfile().equals("budget");
            var c=quota.capacity("reader",b,now);
            assert c.getToday()==1 && c.getWeekCount()==4;
            assert c.getLeft().get("verdieping")==0 && c.getLeft().get("budget")==4;
        } finally {Files.deleteIfExists(file);Files.delete(dir);}
    }
}
