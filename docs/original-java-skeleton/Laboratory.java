import java.util.ArrayList;
import java.util.List;

public class Laboratory {
    private String labId;
    private String name;
    private String location;
    private final List<Equipment> equipmentList = new ArrayList<>();

    public List<Equipment> getEquipmentList() { return List.copyOf(equipmentList); }
}
