import java.time.LocalDateTime;

public class Booking {
    private String bookingId;
    private String status;
    private LocalDateTime requestDate;
    private LocalDateTime issueDate;
    private LocalDateTime returnDate;
    private String purpose;

    public void create() { status = "PENDING"; }
    public void approve() { status = "APPROVED"; }
    public void reject(String reason) { status = "REJECTED"; }
    public void markIssued() { status = "ISSUED"; issueDate = LocalDateTime.now(); }
    public void markReturned() { status = "RETURNED"; returnDate = LocalDateTime.now(); }
    public boolean isOverdue() { return false; }
    public void cancel() { status = "CANCELLED"; }
}
