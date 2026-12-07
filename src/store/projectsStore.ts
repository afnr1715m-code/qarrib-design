import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Project, ProjectStats, ProjectStatus } from "../types/domain";
import { makeId } from "../lib/id";
import { PROJECTS } from "../data/mock";

type NewProject = Omit<Project, "id" | "status" | "isFeatured" | "joinedAt" | "stats">;

interface ProjectsState {
  projects: Project[];
  addProject: (draft: NewProject) => string;
  updateProject: (id: string, patch: Partial<Project>) => void;
  setStatus: (id: string, status: ProjectStatus) => void;
  setFeatured: (id: string, featured: boolean) => void;
  incrementStat: (id: string, key: keyof ProjectStats) => void;
}

export const useProjectsStore = create<ProjectsState>()(
  persist(
    (set, get) => ({
      projects: PROJECTS,

      addProject: (draft) => {
        const id = makeId("proj");
        const normalizedPhone = draft.ownerPhone.replace(/\D/g, "");
        const hasPriorStrike = get().projects.some(
          (p) =>
            (p.status === "rejected" || p.status === "suspended") &&
            p.ownerPhone.replace(/\D/g, "") === normalizedPhone
        );
        const project: Project = {
          ...draft,
          id,
          status: "pending",
          isFeatured: false,
          isFlagged: hasPriorStrike,
          joinedAt: new Date().toISOString().slice(0, 10),
          stats: { visits: 0, productViews: 0, whatsappClicks: 0 },
        };
        set({ projects: [project, ...get().projects] });
        return id;
      },

      updateProject: (id, patch) =>
        set({ projects: get().projects.map((p) => (p.id === id ? { ...p, ...patch } : p)) }),

      setStatus: (id, status) =>
        set({ projects: get().projects.map((p) => (p.id === id ? { ...p, status } : p)) }),

      setFeatured: (id, featured) =>
        set({ projects: get().projects.map((p) => (p.id === id ? { ...p, isFeatured: featured } : p)) }),

      incrementStat: (id, key) =>
        set({
          projects: get().projects.map((p) =>
            p.id === id ? { ...p, stats: { ...p.stats, [key]: p.stats[key] + 1 } } : p
          ),
        }),
    }),
    { name: "qarrib.projects" }
  )
);
