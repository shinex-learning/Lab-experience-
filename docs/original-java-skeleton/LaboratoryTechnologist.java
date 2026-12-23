public class LaboratoryTechnologist {
    private String staffId;
    private String labName;

    public void approveBooking(Booking booking) { }
    public void rejectBooking(Booking booking, String reason) { }
    public void issueEquipment(Booking booking) { }
    public void recordReturn(Booking booking, String condition) { }
    public FaultReport logFault(Equipment equipment, String description) { return null; }
    public Report generateReport() { return null; }
}
