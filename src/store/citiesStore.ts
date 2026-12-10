import { create } from "zustand";
import { supabase } from "../lib/supabaseClient";
import { slugify } from "../lib/slug";
import { makeId } from "../lib/id";

interface CityRow {
  id: string;
  name: string;
}

interface CitiesState {
  /** City display names, same shape every existing screen already expects. */
  cities: string[];
  /** id/name pairs — used internally (e.g. by projectsStore) to translate a
   * project's city_id into the display name and back. */
  cityRows: CityRow[];
  loading: boolean;
  fetchCities: () => Promise<void>;
  addCity: (name: string) => Promise<void>;
  removeCity: (name: string) => Promise<void>;
}

export const useCitiesStore = create<CitiesState>()((set, get) => ({
  cities: [],
  cityRows: [],
  loading: false,

  fetchCities: async () => {
    set({ loading: true });
    const { data, error } = await supabase.from("cities").select("id, name").order("name");
    if (!error && data) set({ cityRows: data, cities: data.map((c) => c.name) });
    set({ loading: false });
  },

  addCity: async (name) => {
    const trimmed = name.trim();
    if (!trimmed || get().cities.includes(trimmed)) return;
    const existingIds = new Set(get().cityRows.map((c) => c.id));
    let id = slugify(trimmed) || makeId("city");
    if (existingIds.has(id)) id = `${id}-${makeId("").slice(1, 6)}`;
    const { error } = await supabase.from("cities").insert({ id, name: trimmed });
    if (!error) await get().fetchCities();
  },

  removeCity: async (name) => {
    const row = get().cityRows.find((c) => c.name === name);
    if (!row) return;
    const { error } = await supabase.from("cities").delete().eq("id", row.id);
    if (!error) await get().fetchCities();
  },
}));
