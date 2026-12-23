import java.time.LocalDate;
import java.util.List;

public abstract class User {
    private String userId;
    private String name;
    private String email;
    private String phone;
    private boolean barred;
    private LocalDate barEndDate;

    public boolean login() { return false; }
    public List<Booking> viewBookings() { return List.of(); }
    public boolean isBarred() { return barred && (barEndDate == null || !LocalDate.now().isAfter(barEndDate)); }
    public void setBarStatus(int days) { this.barred = days > 0; this.barEndDate = days > 0 ? LocalDate.now().plusDays(days) : null; }
}
