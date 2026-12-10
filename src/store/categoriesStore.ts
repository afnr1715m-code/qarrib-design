import { create } from "zustand";
import type { Category } from "../types/domain";
import { supabase } from "../lib/supabaseClient";
import { CATEGORY_IMAGE_BY_ID } from "../data/categoryImages";
import { slugify } from "../lib/slug";
import { makeId } from "../lib/id";
import { uploadDataUrlToBucket } from "../lib/uploadImage";

interface CategoryRow {
  id: string;
  label: string;
  parent_id: string | null;
  image_url: string | null;
}

function mapRow(row: CategoryRow): Category {
  return {
    id: row.id as Category["id"],
    label: row.label,
    image: row.image_url ?? CATEGORY_IMAGE_BY_ID[row.id] ?? "",
    parentId: (row.parent_id ?? undefined) as Category["parentId"] | undefined,
  };
}

interface CategoriesState {
  categories: Category[];
  loading: boolean;
  fetchCategories: () => Promise<void>;
  addCategory: (input: Omit<Category, "id">) => Promise<void>;
  updateCategory: (id: string, patch: Partial<Omit<Category, "id">>) => Promise<void>;
  removeCategory: (id: string) => Promise<void>;
}

export const useCategoriesStore = create<CategoriesState>()((set, get) => ({
  categories: [],
  loading: false,

  fetchCategories: async () => {
    set({ loading: true });
    const { data, error } = await supabase
      .from("categories")
      .select("id, label, parent_id, image_url")
      .order("id");
    if (!error && data) set({ categories: data.map(mapRow) });
    set({ loading: false });
  },

  addCategory: async (input) => {
    const existingIds = new Set(get().categories.map((c) => c.id as string));
    let id = slugify(input.label) || makeId("cat");
    if (existingIds.has(id)) id = `${id}-${makeId("").slice(1, 6)}`;

    const imageUrl = input.image?.startsWith("data:")
      ? await uploadDataUrlToBucket("category-images", `${id}.jpg`, input.image)
      : input.image || null;

    const { error } = await supabase
      .from("categories")
      .insert({ id, label: input.label, parent_id: input.parentId ?? null, image_url: imageUrl });
    if (!error) await get().fetchCategories();
  },

  updateCategory: async (id, patch) => {
    const row: Record<string, unknown> = {};
    if (patch.label !== undefined) row.label = patch.label;
    if (patch.parentId !== undefined) row.parent_id = patch.parentId;
    if (patch.image !== undefined) {
      row.image_url = patch.image.startsWith("data:")
        ? await uploadDataUrlToBucket("category-images", `${id}.jpg`, patch.image)
        : patch.image;
    }
    const { error } = await supabase.from("categories").update(row).eq("id", id);
    if (!error) await get().fetchCategories();
  },

  removeCategory: async (id) => {
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (!error) await get().fetchCategories();
  },
}));
