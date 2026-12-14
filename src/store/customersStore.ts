import { create } from "zustand";
import type { ContactHistoryEntry } from "../types/domain";
import { supabase } from "../lib/supabaseClient";
import { useAuthStore } from "./authStore";

interface ContactHistoryRow {
  type: "project" | "product";
  project_id: string | null;
  product_id: string | null;
  contacted_at: string;
}

function mapContactHistory(rows: ContactHistoryRow[]): ContactHistoryEntry[] {
  // contact_history is append-only (no UPDATE/DELETE grant, by design — it's
  // a permanent log), so re-contacting the same project/product adds another
  // row instead of bumping an existing one. Rows already arrive newest-first,
  // so de-duplicating here (keep only the first occurrence of each target)
  // reproduces the old "most recent contact per target" list the UI expects.
  const seen = new Set<string>();
  const entries: ContactHistoryEntry[] = [];
  for (const row of rows) {
    const id = row.type === "project" ? row.project_id : row.product_id;
    if (!id) continue;
    const key = `${row.type}-${id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    entries.push({ type: row.type, id, contactedAt: row.contacted_at });
  }
  return entries;
}

interface CustomersState {
  favoriteProjectIds: string[];
  favoriteProductIds: string[];
  contactHistory: ContactHistoryEntry[];
  loading: boolean;
  /** Loads the signed-in customer's own favorites/contact history — scoped
   * entirely by RLS to auth.uid(), never a global customer list. */
  fetchMyCustomerData: () => Promise<void>;
  toggleFavoriteProject: (projectId: string) => Promise<void>;
  toggleFavoriteProduct: (productId: string) => Promise<void>;
  logContact: (type: ContactHistoryEntry["type"], id: string) => Promise<void>;
  reset: () => void;
}

export const useCustomersStore = create<CustomersState>()((set, get) => ({
  favoriteProjectIds: [],
  favoriteProductIds: [],
  contactHistory: [],
  loading: false,

  fetchMyCustomerData: async () => {
    set({ loading: true });
    const [{ data: favProjects }, { data: favProducts }, { data: contacts }] = await Promise.all([
      supabase.from("favorite_projects").select("project_id"),
      supabase.from("favorite_products").select("product_id"),
      supabase
        .from("contact_history")
        .select("type, project_id, product_id, contacted_at")
        .order("contacted_at", { ascending: false })
        .limit(100),
    ]);
    set({
      favoriteProjectIds: (favProjects ?? []).map((r) => r.project_id),
      favoriteProductIds: (favProducts ?? []).map((r) => r.product_id),
      contactHistory: mapContactHistory((contacts as ContactHistoryRow[] | null) ?? []).slice(0, 50),
      loading: false,
    });
  },

  toggleFavoriteProject: async (projectId) => {
    const customerId = useAuthStore.getState().currentCustomerId;
    if (!customerId) return;
    const isFavorite = get().favoriteProjectIds.includes(projectId);
    if (isFavorite) {
      const { error } = await supabase
        .from("favorite_projects")
        .delete()
        .eq("customer_id", customerId)
        .eq("project_id", projectId);
      if (error) throw error;
      set({ favoriteProjectIds: get().favoriteProjectIds.filter((id) => id !== projectId) });
    } else {
      const { error } = await supabase.from("favorite_projects").insert({ customer_id: customerId, project_id: projectId });
      if (error) throw error;
      set({ favoriteProjectIds: [...get().favoriteProjectIds, projectId] });
    }
  },

  toggleFavoriteProduct: async (productId) => {
    const customerId = useAuthStore.getState().currentCustomerId;
    if (!customerId) return;
    const isFavorite = get().favoriteProductIds.includes(productId);
    if (isFavorite) {
      const { error } = await supabase
        .from("favorite_products")
        .delete()
        .eq("customer_id", customerId)
        .eq("product_id", productId);
      if (error) throw error;
      set({ favoriteProductIds: get().favoriteProductIds.filter((id) => id !== productId) });
    } else {
      const { error } = await supabase.from("favorite_products").insert({ customer_id: customerId, product_id: productId });
      if (error) throw error;
      set({ favoriteProductIds: [...get().favoriteProductIds, productId] });
    }
  },

  logContact: async (type, id) => {
    const customerId = useAuthStore.getState().currentCustomerId;
    if (!customerId) return;
    const { error } = await supabase.from("contact_history").insert({
      customer_id: customerId,
      type,
      project_id: type === "project" ? id : null,
      product_id: type === "product" ? id : null,
    });
    if (error) throw error;
    await get().fetchMyCustomerData();
  },

  reset: () => set({ favoriteProjectIds: [], favoriteProductIds: [], contactHistory: [] }),
}));
