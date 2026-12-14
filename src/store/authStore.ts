import { create } from "zustand";
import { supabase } from "../lib/supabaseClient";
import { useProjectsStore } from "./projectsStore";
import { useProductsStore } from "./productsStore";

export type Role = "visitor" | "customer" | "seller" | "admin";

interface Profile {
  id: string;
  role: "customer" | "seller" | "admin";
  displayName: string | null;
  phone: string | null;
  email: string | null;
}

interface AuthState {
  role: Role;
  /** true until the initial session check (and profile/project lookup) resolves. */
  loading: boolean;
  profile: Profile | null;
  /** The signed-in seller's own project id, once resolved. */
  currentProjectId: string | null;
  /** The logged-in customer's id, once logged in as a customer — still a
   * local mock, customer accounts are not yet wired to Supabase Auth. */
  currentCustomerId: string | null;

  init: () => Promise<void>;
  signUpSeller: (input: {
    email: string;
    password: string;
    displayName: string;
    phone: string;
  }) => Promise<{ needsEmailConfirmation: boolean; userId: string }>;
  signIn: (email: string, password: string) => Promise<void>;
  /** Called right after a freshly-signed-up seller's project is inserted —
   * loadProfileAndProject() ran during signUpSeller() before that project
   * existed, so currentProjectId would otherwise stay null for the rest of
   * the session. */
  setCurrentProjectId: (projectId: string) => void;
  loginAsCustomer: (customerId: string) => void;
  logout: () => Promise<void>;
}

async function loadProfileAndProject(userId: string): Promise<Pick<AuthState, "profile" | "currentProjectId">> {
  const { data: profileRow } = await supabase
    .from("profiles")
    .select("id, role, display_name, phone, email")
    .eq("id", userId)
    .single();

  if (!profileRow || profileRow.role === "customer") {
    return { profile: null, currentProjectId: null };
  }

  const profile: Profile = {
    id: profileRow.id,
    role: profileRow.role,
    displayName: profileRow.display_name,
    phone: profileRow.phone,
    email: profileRow.email,
  };

  let currentProjectId: string | null = null;
  if (profile.role === "seller") {
    const { data: projectRow } = await supabase
      .from("projects")
      .select("id")
      .eq("owner_id", userId)
      .limit(1)
      .maybeSingle();
    currentProjectId = projectRow?.id ?? null;
  }

  // The global projects/products lists may have been fetched before this
  // session was authenticated (or by a previous, signed-out visitor), so
  // they can be missing rows RLS only reveals to this role (a seller's own
  // non-public project or hidden products, or — for admins — every
  // pending/needs-info/rejected/suspended project and every hidden product
  // system-wide). Refresh both now that we're authenticated. Awaited (not
  // fire-and-forget): every caller of loadProfileAndProject only flips
  // `loading` to false after this resolves, so dashboard/admin pages never
  // render before the role-appropriate data has actually landed in the store.
  await Promise.all([useProjectsStore.getState().fetchProjects(), useProductsStore.getState().fetchProducts()]);

  return { profile, currentProjectId };
}

export const useAuthStore = create<AuthState>()((set, get) => ({
  role: "visitor",
  loading: true,
  profile: null,
  currentProjectId: null,
  currentCustomerId: null,

  init: async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (session?.user) {
      const { profile, currentProjectId } = await loadProfileAndProject(session.user.id);
      set({
        profile,
        currentProjectId,
        role: profile?.role ?? "visitor",
        loading: false,
      });
    } else {
      set({ loading: false });
    }

    supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!session?.user) {
        set({ profile: null, currentProjectId: null, role: get().currentCustomerId ? "customer" : "visitor" });
        return;
      }
      const { profile, currentProjectId } = await loadProfileAndProject(session.user.id);
      set({ profile, currentProjectId, role: profile?.role ?? "visitor" });
    });
  },

  signUpSeller: async ({ email, password, displayName, phone }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { role: "seller", display_name: displayName, phone } },
    });
    if (error) throw error;
    if (!data.user) throw new Error("signup_failed");

    if (!data.session) {
      // Email confirmation is required before a session exists.
      return { needsEmailConfirmation: true, userId: data.user.id };
    }

    const { profile, currentProjectId } = await loadProfileAndProject(data.user.id);
    set({ profile, currentProjectId, role: profile?.role ?? "visitor", loading: false });
    return { needsEmailConfirmation: false, userId: data.user.id };
  },

  signIn: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    const { profile, currentProjectId } = await loadProfileAndProject(data.user.id);
    set({ profile, currentProjectId, role: profile?.role ?? "visitor", loading: false });
  },

  setCurrentProjectId: (projectId) => set({ currentProjectId: projectId }),

  loginAsCustomer: (customerId) => set({ role: "customer", currentCustomerId: customerId }),

  logout: async () => {
    await supabase.auth.signOut();
    set({ role: "visitor", profile: null, currentProjectId: null, currentCustomerId: null });
  },
}));
