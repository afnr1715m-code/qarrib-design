import { create } from "zustand";
import { supabase } from "../lib/supabaseClient";
import { useProjectsStore } from "./projectsStore";
import { useProductsStore } from "./productsStore";
import { useCustomersStore } from "./customersStore";
import { useReviewsStore } from "./reviewsStore";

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
  /** The signed-in customer's id — equal to her real auth.uid() once logged
   * in via the email-link flow below, not a locally-made-up id. */
  currentCustomerId: string | null;

  init: () => Promise<void>;
  signUpSeller: (input: {
    email: string;
    password: string;
    displayName: string;
    phone: string;
    /** The join form's project, kept on the account until it can be created
     * (see createPendingProject) — needed when email confirmation is on. */
    pendingProject?: PendingProject;
  }) => Promise<{ needsEmailConfirmation: boolean; userId: string }>;
  signIn: (email: string, password: string) => Promise<void>;
  /** Called right after a freshly-signed-up seller's project is inserted —
   * loadProfileAndProject() ran during signUpSeller() before that project
   * existed, so currentProjectId would otherwise stay null for the rest of
   * the session. */
  setCurrentProjectId: (projectId: string) => void;
  signUpCustomer: (input: { email: string; password: string; displayName: string }) => Promise<{
    needsEmailConfirmation: boolean;
    userId: string;
  }>;
  /** Sends a one-time password-reset link to the given email. Works for any
   * role — the link lands on /reset-password where she sets a new password. */
  requestPasswordReset: (email: string) => Promise<void>;
  /** Sets a new password for the session Supabase established from the
   * reset-password link (via detectSessionInUrl) — called only from
   * ResetPasswordScreen, never during a normal logged-in session. */
  updatePassword: (newPassword: string) => Promise<void>;
  /** In-account password change: re-checks the current password first, so a
   * session left open on a shared device can't be used to lock the owner out. */
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  /** Starts Supabase's email-change flow: confirmation links are emailed
   * (to the new address, and to the old one when "Secure email change" is on);
   * the email only changes once they are opened. */
  changeEmail: (newEmail: string, currentPassword: string) => Promise<void>;
  logout: () => Promise<void>;
}

/** What the join form collects for the project, saved in the new account's
 * metadata at signup. When Supabase requires email confirmation there is no
 * session yet, so the project can't be inserted at signup time; it's created
 * on the seller's first sign-in after confirming instead. */
export type PendingProject = Parameters<ReturnType<typeof useProjectsStore.getState>["addProject"]>[1];

// signUp/signIn and the onAuthStateChange listener can both reach this at
// the same moment; share one in-flight attempt so the project is never
// inserted twice.
let pendingCreation: Promise<string | null> | null = null;

function createPendingProject(userId: string): Promise<string | null> {
  if (!pendingCreation) {
    pendingCreation = createPendingProjectOnce(userId).finally(() => {
      pendingCreation = null;
    });
  }
  return pendingCreation;
}

async function createPendingProjectOnce(userId: string): Promise<string | null> {
  // Another tab/listener may have created it in the meantime.
  const { data: existing } = await supabase.from("projects").select("id").eq("owner_id", userId).limit(1).maybeSingle();
  if (existing?.id) return existing.id;
  const { data } = await supabase.auth.getUser();
  const pending = data.user?.user_metadata?.pending_project as PendingProject | undefined;
  if (!pending || data.user?.id !== userId) return null;
  try {
    const projectId = await useProjectsStore.getState().addProject(userId, pending);
    // Clear it so a later sign-in can never create a second project.
    await supabase.auth.updateUser({ data: { pending_project: null } });
    return projectId;
  } catch (err) {
    console.error("Creating the project saved at signup failed:", err);
    return null;
  }
}

async function loadProfileAndProject(
  userId: string
): Promise<Pick<AuthState, "profile" | "currentProjectId" | "currentCustomerId">> {
  const { data: profileRow } = await supabase
    .from("profiles")
    .select("id, role, display_name, phone, email")
    .eq("id", userId)
    .single();

  if (!profileRow) {
    return { profile: null, currentProjectId: null, currentCustomerId: null };
  }

  const profile: Profile = {
    id: profileRow.id,
    role: profileRow.role,
    displayName: profileRow.display_name,
    phone: profileRow.phone,
    email: profileRow.email,
  };

  if (profile.role === "customer") {
    // The customers row (needed as the FK target for favorites/contact
    // history) doesn't exist until now — this is the first real write for
    // a brand-new customer, and a harmless no-op resync for a returning one.
    await supabase.from("customers").upsert({ id: userId, name: profile.displayName ?? "" }, { onConflict: "id" });
    await Promise.all([useCustomersStore.getState().fetchMyCustomerData(), useReviewsStore.getState().fetchMyReviews()]);
    return { profile, currentProjectId: null, currentCustomerId: userId };
  }

  let currentProjectId: string | null = null;
  if (profile.role === "seller") {
    const { data: projectRow } = await supabase
      .from("projects")
      .select("id")
      .eq("owner_id", userId)
      .limit(1)
      .maybeSingle();
    currentProjectId = projectRow?.id ?? null;
    // Signed up while email confirmation was required: create the project
    // from the join form now that a confirmed session exists.
    if (!currentProjectId) currentProjectId = await createPendingProject(userId);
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

  return { profile, currentProjectId, currentCustomerId: null };
}

export const useAuthStore = create<AuthState>()((set) => ({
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
      const { profile, currentProjectId, currentCustomerId } = await loadProfileAndProject(session.user.id);
      set({
        profile,
        currentProjectId,
        currentCustomerId,
        role: profile?.role ?? "visitor",
        loading: false,
      });
    } else {
      set({ loading: false });
    }

    supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!session?.user) {
        set({ profile: null, currentProjectId: null, currentCustomerId: null, role: "visitor" });
        useCustomersStore.getState().reset();
        useReviewsStore.setState({ myReviews: [] });
        return;
      }
      const { profile, currentProjectId, currentCustomerId } = await loadProfileAndProject(session.user.id);
      set({ profile, currentProjectId, currentCustomerId, role: profile?.role ?? "visitor" });
    });
  },

  signUpSeller: async ({ email, password, displayName, phone, pendingProject }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { role: "seller", display_name: displayName, phone, pending_project: pendingProject ?? null },
        emailRedirectTo: `${window.location.origin}/login?confirmed=1`,
      },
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

  signUpCustomer: async ({ email, password, displayName }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { role: "customer", display_name: displayName } },
    });
    if (error) throw error;
    if (!data.user) throw new Error("signup_failed");

    if (!data.session) {
      // Email confirmation is required before a session exists.
      return { needsEmailConfirmation: true, userId: data.user.id };
    }

    const { profile, currentProjectId, currentCustomerId } = await loadProfileAndProject(data.user.id);
    set({ profile, currentProjectId, currentCustomerId, role: profile?.role ?? "visitor", loading: false });
    return { needsEmailConfirmation: false, userId: data.user.id };
  },

  requestPasswordReset: async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw error;
  },

  updatePassword: async (newPassword) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
  },

  changePassword: async (currentPassword, newPassword) => {
    const email = (await supabase.auth.getUser()).data.user?.email;
    if (!email) throw new Error("not_signed_in");
    const { error: checkError } = await supabase.auth.signInWithPassword({ email, password: currentPassword });
    if (checkError) throw new Error("wrong_current_password");
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
  },

  changeEmail: async (newEmail, currentPassword) => {
    const email = (await supabase.auth.getUser()).data.user?.email;
    if (!email) throw new Error("not_signed_in");
    const { error: checkError } = await supabase.auth.signInWithPassword({ email, password: currentPassword });
    if (checkError) throw new Error("wrong_current_password");
    const { error } = await supabase.auth.updateUser(
      { email: newEmail },
      { emailRedirectTo: `${window.location.origin}/login?email-changed=1` }
    );
    if (error) throw error;
  },

  logout: async () => {
    await supabase.auth.signOut();
    useCustomersStore.getState().reset();
    useReviewsStore.setState({ myReviews: [] });
    set({ role: "visitor", profile: null, currentProjectId: null, currentCustomerId: null });
  },
}));
