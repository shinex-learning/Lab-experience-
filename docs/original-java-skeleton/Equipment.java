public class Equipment {
    private String equipmentId;
    private String name;
    private String type;
    private String status;
    private String location;

    public boolean checkAvailability(TimeSlot slot) { return false; }
    public void setStatus(String status) { this.status = status; }
    public boolean isAvailable() { return "AVAILABLE".equalsIgnoreCase(status); }
}
