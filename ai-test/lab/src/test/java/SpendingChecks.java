import java.nio.file.Files;
import java.time.Instant;

class SpendingChecks {
    public static void main(String[] args) throws Exception {
        var dir=Files.createTempDirectory("hkh-spend");
        var folder=Files.createDirectory(dir.resolve("metingen"));
        var now=Instant.parse("2026-07-31T21:59:59Z");
        var sample=folder.resolve("run.json");
        try {
            Files.writeString(sample,"{\"date\":\"2026-07-10T10:00:00Z\",\"steps\":[{\"cost\":0.5}]}");
            var budget=new Spending(folder,2.0,100);
            assert budget.balance(now).getSpentUsd()==0.5;
            var hold=budget.reserve(23.69,now);
            assert hold!=null && budget.reserve(0.01,now)==null;
            assert new Spending(folder,2.0,100).balance(now).getFreeOnly();
            budget.settle(hold,0.5);
            assert budget.balance(now).getSpentUsd()==1;
            var lost=budget.reserve(23.19,now);
            budget.settle(lost,null);
            assert budget.balance(now).getFreeOnly();
            assert budget.balance(now.plusSeconds(1)).getFreeOnly();
            assert !budget.balance(now.plusSeconds(259200)).getFreeOnly();
            assert new Spending(folder,1,0).balance(now).getFreeOnly();
        } finally {
            Files.deleteIfExists(dir.resolve("kosten-2026-07.json"));
            Files.deleteIfExists(dir.resolve("kosten-week-2026-07-27.json"));
            Files.delete(sample); Files.delete(folder); Files.delete(dir);
        }
    }
}
