/** Controller lifeline already used in the Part II sequence diagram. */
public class BookingController {
    public Booking bookEquipment(User user, Equipment equipment, TimeSlot slot) {
        if (user == null || user.isBarred()) return null;
        if (equipment == null || !equipment.checkAvailability(slot)) return null;
        Booking booking = new Booking();
        booking.create();
        return booking;
    }
}
