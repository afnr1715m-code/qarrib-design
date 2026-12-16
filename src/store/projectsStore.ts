import { create } from "zustand";
import type { Project, ProjectStats, ProjectStatus } from "../types/domain";
import { supabase } from "../lib/supabaseClient";
import { useCitiesStore } from "./citiesStore";

type NewProject = Omit<Project, "id" | "status" | "isFeatured" | "joinedAt" | "stats">;

const STAT_DB_NAME: Record<keyof ProjectStats, string> = {
  visits: "visits",
  productViews: "product_views",
  whatsappClicks: "whatsapp_clicks",
};

function dbStatusToFrontend(status: string): ProjectStatus {
  return status === "needs_info" ? "needs-info" : (status as ProjectStatus);
}

function frontendStatusToDb(status: ProjectStatus): string {
  return status === "needs-info" ? "needs_info" : status;
}

interface ProjectRow {
  id: string;
  slug: string;
  name: string;
  description: string;
  logo_image_url: string | null;
  cover_image_url: string | null;
  city_id: string | null;
  category_id: string | null;
  status: string;
  rejection_reason: string | null;
  suspension_reason: string | null;
  info_request_note: string | null;
  is_featured: boolean;
  is_flagged: boolean;
  maroof_number: string | null;
  joined_at: string;
  delivery_available: boolean;
  pickup_available: boolean;
  working_hours_label: string | null;
  whatsapp_number: string;
  instagram: string | null;
  tiktok: string | null;
  snapchat: string | null;
  visits: number;
  product_views: number;
  whatsapp_clicks: number;
  owner: { display_name: string | null; phone: string | null; email: string | null } | null;
}

function mapRow(row: ProjectRow): Project {
  const cityName = useCitiesStore.getState().cityRows.find((c) => c.id === row.city_id)?.name ?? row.city_id ?? "";
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    logoImage: row.logo_image_url ?? "",
    coverImage: row.cover_image_url ?? "",
    city: cityName,
    category: row.category_id as Project["category"],
    description: row.description,
    status: dbStatusToFrontend(row.status),
    statusNote:
      (row.status === "needs_info" ? row.info_request_note : row.status === "rejected" ? row.rejection_reason : row.status === "suspended" ? row.suspension_reason : null) ??
      undefined,
    isFeatured: row.is_featured,
    maroofNumber: row.maroof_number ?? undefined,
    isFlagged: row.is_flagged,
    joinedAt: row.joined_at,
    deliveryOptions: { delivery: row.delivery_available, pickup: row.pickup_available },
    workingHoursLabel: row.working_hours_label ?? undefined,
    social: {
      whatsappNumber: row.whatsapp_number,
      instagram: row.instagram ?? undefined,
      tiktok: row.tiktok ?? undefined,
      snapchat: row.snapchat ?? undefined,
    },
    stats: { visits: row.visits, productViews: row.product_views, whatsappClicks: row.whatsapp_clicks },
    ownerName: row.owner?.display_name ?? "",
    ownerEmail: row.owner?.email ?? "",
    ownerPhone: row.owner?.phone ?? "",
  };
}

const SELECT_COLUMNS =
  "id, slug, name, description, logo_image_url, cover_image_url, city_id, category_id, status, rejection_reason, suspension_reason, info_request_note, is_featured, is_flagged, maroof_number, joined_at, delivery_available, pickup_available, working_hours_label, whatsapp_number, instagram, tiktok, snapchat, visits, product_views, whatsapp_clicks, owner:profiles(display_name, phone, email)";

interface ProjectsState {
  projects: Project[];
  loading: boolean;
  /** true once the first fetch has succeeded — screens show skeletons until
   * then instead of an empty state, and keep showing data during refetches. */
  hasLoaded: boolean;
  /** Set when the latest fetch failed — screens show a retry button instead
   * of treating a network error as "no results". */
  error: boolean;
  fetchProjects: () => Promise<void>;
  addProject: (ownerId: string, draft: NewProject) => Promise<string>;
  updateProject: (id: string, patch: Partial<Project>) => Promise<void>;
  setStatus: (id: string, status: ProjectStatus, reason?: string) => Promise<void>;
  setFeatured: (id: string, featured: boolean) => Promise<void>;
  incrementStat: (id: string, key: keyof ProjectStats) => Promise<void>;
}

let projectsRequestSeq = 0;

export const useProjectsStore = create<ProjectsState>()((set, get) => ({
  projects: [],
  loading: true,
  hasLoaded: false,
  error: false,

  fetchProjects: async () => {
    // Only the most recent request may write to the store: a slow, older
    // response (e.g. the anonymous fetch at startup) must never overwrite the
    // newer one fetched after sign-in.
    const requestId = ++projectsRequestSeq;
    set({ loading: true });
    const { data, error } = await supabase
      .from("projects")
      .select(SELECT_COLUMNS)
      .order("created_at", { ascending: false });
    if (requestId !== projectsRequestSeq) return;
    if (!error && data) set({ projects: (data as unknown as ProjectRow[]).map(mapRow), hasLoaded: true, error: false, loading: false });
    else set({ error: true, loading: false });
  },

  addProject: async (ownerId, draft) => {
    const cityId = useCitiesStore.getState().cityRows.find((c) => c.name === draft.city)?.id ?? null;

    // `slug` is unique in the DB, and the wizard derives it from the project
    // name — two sellers with the same (or a similarly-transliterated) shop
    // name, or one seller retrying after an earlier failed attempt, collide
    // on it (Postgres code 23505). Left unhandled, that throw aborted the
    // seller's own account between signup and project creation, leaving it
    // orphaned with nothing to show for it. Retry with a short random suffix
    // instead of failing the whole signup over a URL slug.
    let slug = draft.slug;
    for (let attempt = 0; attempt < 5; attempt++) {
      const { data, error } = await supabase
        .from("projects")
        .insert({
          owner_id: ownerId,
          slug,
          name: draft.name,
          description: draft.description,
          logo_image_url: draft.logoImage || null,
          cover_image_url: draft.coverImage || null,
          city_id: cityId,
          category_id: draft.category,
          delivery_available: draft.deliveryOptions.delivery,
          pickup_available: draft.deliveryOptions.pickup,
          working_hours_label: draft.workingHoursLabel ?? null,
          whatsapp_number: draft.social.whatsappNumber,
          instagram: draft.social.instagram ?? null,
          tiktok: draft.social.tiktok ?? null,
          snapchat: draft.social.snapchat ?? null,
          maroof_number: draft.maroofNumber ?? null,
        })
        .select("id")
        .single();

      if (!error && data) {
        await get().fetchProjects();
        return data.id;
      }

      const isSlugCollision = error?.code === "23505" && error.message.includes("slug");
      if (!isSlugCollision || attempt === 4) throw error ?? new Error("insert_failed");
      slug = `${draft.slug}-${Math.random().toString(36).slice(2, 6)}`;
    }
    throw new Error("insert_failed");
  },

  updateProject: async (id, patch) => {
    const row: Record<string, unknown> = {};
    if (patch.name !== undefined) row.name = patch.name;
    if (patch.description !== undefined) row.description = patch.description;
    if (patch.logoImage !== undefined) row.logo_image_url = patch.logoImage || null;
    if (patch.coverImage !== undefined) row.cover_image_url = patch.coverImage || null;
    if (patch.city !== undefined) {
      row.city_id = useCitiesStore.getState().cityRows.find((c) => c.name === patch.city)?.id ?? null;
    }
    if (patch.category !== undefined) row.category_id = patch.category;
    if (patch.deliveryOptions !== undefined) {
      row.delivery_available = patch.deliveryOptions.delivery;
      row.pickup_available = patch.deliveryOptions.pickup;
    }
    if (patch.workingHoursLabel !== undefined) row.working_hours_label = patch.workingHoursLabel;
    if (patch.social !== undefined) {
      row.whatsapp_number = patch.social.whatsappNumber;
      row.instagram = patch.social.instagram ?? null;
      row.tiktok = patch.social.tiktok ?? null;
      row.snapchat = patch.social.snapchat ?? null;
    }
    if (patch.maroofNumber !== undefined) row.maroof_number = patch.maroofNumber;

    const { error } = await supabase.from("projects").update(row).eq("id", id);
    if (!error) await get().fetchProjects();
  },

  setStatus: async (id, status, reason) => {
    const { error } = await supabase.rpc("admin_set_project_status", {
      p_project_id: id,
      p_new_status: frontendStatusToDb(status),
      p_reason: reason ?? null,
    });
    if (!error) await get().fetchProjects();
  },

  setFeatured: async (id, featured) => {
    const { error } = await supabase.rpc("admin_set_project_featured", {
      p_project_id: id,
      p_featured: featured,
    });
    if (!error) await get().fetchProjects();
  },

  incrementStat: async (id, key) => {
    const { error } = await supabase.rpc("increment_project_stat", {
      p_project_id: id,
      p_stat: STAT_DB_NAME[key],
    });
    // Bump the one counter locally instead of refetching every project on
    // each shop visit / WhatsApp tap (that refetch was the app's most
    // frequent duplicate request).
    if (!error) {
      set({
        projects: get().projects.map((p) => (p.id === id ? { ...p, stats: { ...p.stats, [key]: p.stats[key] + 1 } } : p)),
      });
    }
  },
}));
