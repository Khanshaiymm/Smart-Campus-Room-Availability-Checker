import {
  EQUIPMENT,
  type Equipment,
  type RoomFilters,
  type StatusFilter,
} from "../domain/rooms";

interface FilterPanelProps {
  filters: RoomFilters;
  onChange: (next: RoomFilters) => void;
}

export function FilterPanel({ filters, onChange }: FilterPanelProps) {
  const toggleEquipment = (item: Equipment) => {
    const next = filters.equipment.includes(item)
      ? filters.equipment.filter((e) => e !== item)
      : [...filters.equipment, item];
    onChange({ ...filters, equipment: next });
  };

  return (
    <section className="card" aria-label="Room filters">
      <h2 className="section-title">Filter rooms</h2>
      <div className="field">
        <label htmlFor="status-filter">Status</label>
        <select
          id="status-filter"
          value={filters.status}
          onChange={(e) => onChange({ ...filters, status: e.target.value as StatusFilter })}
        >
          <option value="all">All rooms</option>
          <option value="open">Open only</option>
        </select>
      </div>

      <fieldset className="equipment-group">
        <legend>Equipment (must have all selected)</legend>
        {EQUIPMENT.map((item) => (
          <label key={item} className="check-option">
            <input
              type="checkbox"
              checked={filters.equipment.includes(item)}
              onChange={() => toggleEquipment(item)}
            />
            <span>{item}</span>
          </label>
        ))}
      </fieldset>
    </section>
  );
}
