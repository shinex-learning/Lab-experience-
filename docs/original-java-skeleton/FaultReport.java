import java.time.LocalDate;

public class FaultReport {
    private String reportId;
    private String description;
    private LocalDate reportDate;
    private String severity;
    private String status;

    public void create(Equipment equipment) { }
    public void updateStatus(String status) { this.status = status; }
}
