import java.time.LocalDate;
import java.time.LocalDateTime;

public class TimeSlot {
    private String slotId;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private LocalDate date;

    public boolean overlaps(TimeSlot other) {
        return other != null && startTime.isBefore(other.endTime) && other.startTime.isBefore(endTime);
    }
}
