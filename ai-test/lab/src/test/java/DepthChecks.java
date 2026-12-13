import java.nio.file.Files;
import java.time.Instant;
import java.util.UUID;

class DepthChecks {
    public static void main(String[] args) throws Exception {
        var dir=Files.createTempDirectory("hkh-depth");
        var path=dir.resolve("quota.json");
        var user=UUID.randomUUID().toString();
        var other=UUID.randomUUID().toString();
        var now=Instant.parse("2026-07-14T21:59:59Z");
        try {
            var balance=new Balance("2026-07",0,1,100,false,"2026-07-13",0,25); var q=new Quotas(path,3);
            assert q.capacity(user,balance,now).getLeft().get("verdieping")==3;
            for(int i=1;i<=3;i++) {
                var s=q.accept(user,"verdieping",balance,now);
                assert s.getProfile().equals("verdieping") && s.getNumber()==i;
            }
            assert new Quotas(path,3).accept(user,"verdieping",balance,now)==null;
            assert q.capacity(other,balance,now).getLeft().get("verdieping")==3;
            assert q.accept(other,"verdieping",balance,now)!=null;
            assert q.capacity(user,balance,now).getLeft().get("verdieping")==0;
            assert q.capacity(user,balance,now.plusSeconds(1)).getLeft().get("verdieping")==3;
            assert q.accept(user,"verdieping",balance,now.plusSeconds(1))!=null;
            assert q.capacity(other,balance,now.plusSeconds(1)).getLeft().get("verdieping")==3;
        } finally {Files.deleteIfExists(path);Files.delete(dir);}
    }
}
