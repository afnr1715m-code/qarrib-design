import { useMemo, useState } from "react";
import { groupCitiesByRegion } from "../../lib/cities";
import { Plus, Trash2, MapPin } from "lucide-react";
import { useCitiesStore } from "../../store/citiesStore";
import Button from "../../components/ui/Button";

export default function AdminCities() {
  const cities = useCitiesStore((s) => s.cities);
  const addCity = useCitiesStore((s) => s.addCity);
  const removeCity = useCitiesStore((s) => s.removeCity);
  const [newCity, setNewCity] = useState("");
  const [search, setSearch] = useState("");
  const groups = useMemo(() => groupCitiesByRegion(cities, search), [cities, search]);

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-h1 text-ink">إدارة المدن</h1>

      <div className="flex items-center gap-2">
        <input
          value={newCity}
          onChange={(e) => setNewCity(e.target.value)}
          placeholder="اسم مدينة جديدة"
          className="text-body-sm h-10 flex-1 rounded-xl border border-line bg-white px-3 outline-none focus:border-primary-green"
        />
        <Button
          variant="primary"
          icon={<Plus size={15} />}
          disabled={!newCity.trim()}
          onClick={() => {
            addCity(newCity);
            setNewCity("");
          }}
        >
          إضافة
        </Button>
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="ابحث في المدن"
        className="text-body-sm h-10 w-full max-w-xs rounded-xl border border-line bg-white px-3 outline-none focus:border-primary-green"
      />

      {groups.map((group) => (
        <div key={group.region}>
          <p className="text-body-sm mb-2 font-bold text-ink">{group.region}</p>
          <div className="flex flex-wrap gap-2.5">
            {group.cities.map((city) => (
              <span key={city} className="flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2">
                <MapPin size={13} className="text-deep-green" />
                <span className="text-body-sm text-ink">{city}</span>
                <button type="button" onClick={() => removeCity(city)} className="text-terracotta" aria-label={`حذف ${city}`}>
                  <Trash2 size={12} />
                </button>
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
