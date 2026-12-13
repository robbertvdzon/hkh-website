import java.nio.file.Files;
import java.time.Instant;

class ProfileChecks {
    public static void main(String[] args) throws Exception {
        var dir=Files.createTempDirectory("hkh-profiles");
        var path=dir.resolve("quota.json");
        var now=Instant.parse("2026-07-12T21:59:59Z");
        var b=new Balance("2026-07",0,1,100,false,"2026-07-06",0,25);
        var full=new Balance("2026-07",25,1,100,true,"2026-07-06",25,25);
        try {
            var q=new Quotas(path,3);
            for (int i=1;i<=18;i++) {
                var s=q.accept("first",null,b,now);
                assert s.getProfile().equals(i<=3?"gebruikers":i<=8?"budget":"gratis");
            }
            assert new Quotas(path,3).accept("first",null,b,now)==null;
            assert q.accept("first",null,b,now.plusSeconds(1)).getProfile().equals("gebruikers");
            assert q.accept("next","medewerkers",full,now).getProfile().equals("gratis");
            for(int i=1;i<70;i++)q.accept("reader"+i,null,b,now);
            assert q.accept("next",null,b,now).getProfile().equals("budget");
            assert q.accept("next","gebruikers",b,now).getProfile().equals("budget");
            assert q.capacity("a",b,now).getFreeToday()==11;
            for (int i=0;i<114;i++)assert q.accept("u"+i,"gratis",b,now)!=null;
            assert q.accept("another",null,full,now)==null;
            var free=ProfilesKt.getProfiles().get("gratis");
            assert free.getBatches()==1 && free.getPlans()==1;
            for(String m:new String[]{free.getPlan(),free.getQuick(),free.getResearcher(),free.getWriter(),free.getAudit(),free.getVerify()})
                assert m.endsWith(":free");
            Files.writeString(path,"{\"week\":{\"period\":\"2026-07-06\",\"total\":999}}");
            q=new Quotas(path,3);
            assert q.accept("a",null,b,now).getNumber()==1000;
            assert q.accept("b",null,b,now)==null;
            assert q.accept("b","verdieping",b,now)==null;
            assert q.accept("b",null,b,now.plusSeconds(1)).getNumber()==1;
        } finally {Files.deleteIfExists(path);Files.delete(dir);}
    }
}
