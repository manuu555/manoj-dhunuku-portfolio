import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  DEFAULT_PROFILE_SETTINGS,
  DEFAULT_PROJECTS,
} from '../data/portfolioData';
import type { ProfileSettings, ProjectItem } from '../types/portfolio';

export const IS_OWNER_MODE = import.meta.env.DEV;

const PROJECTS_STORAGE_KEY = 'dm_portfolio_projects_v1';
const PROFILE_STORAGE_KEY = 'dm_portfolio_profile_v1';

export type ProjectInput = Omit<ProjectItem, 'id' | 'updatedAt'>;

interface PortfolioContextValue {
  projects: ProjectItem[];
  profile: ProfileSettings;
  isOwnerMode: boolean;
  addProject: (input: ProjectInput) => ProjectItem;
  updateProject: (id: string, patch: Partial<ProjectInput>) => void;
  deleteProject: (id: string) => void;
  resetProjects: () => void;
  importProjects: (items: ProjectItem[]) => void;
  updateProfile: (patch: Partial<ProfileSettings>) => void;
  resetProfile: () => void;
  publishToSource: (
    overrideProjects?: ProjectItem[],
    overrideProfile?: ProfileSettings,
  ) => Promise<{ ok: boolean; error?: string }>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function slugifyId(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base || 'project'}-${suffix}`;
}

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<ProjectItem[]>(() => {
    if (!IS_OWNER_MODE) return DEFAULT_PROJECTS;
    const stored = safeReadStorage<ProjectItem[]>(PROJECTS_STORAGE_KEY, DEFAULT_PROJECTS);
    return Array.isArray(stored) ? stored : DEFAULT_PROJECTS;
  });

  const [profile, setProfile] = useState<ProfileSettings>(() => {
    if (!IS_OWNER_MODE) return DEFAULT_PROFILE_SETTINGS;
    const stored = safeReadStorage<Partial<ProfileSettings>>(PROFILE_STORAGE_KEY, {});
    return {
      ...DEFAULT_PROFILE_SETTINGS,
      ...stored,
      githubUrl: stored.githubUrl || DEFAULT_PROFILE_SETTINGS.githubUrl,
      linkedinUrl: stored.linkedinUrl || DEFAULT_PROFILE_SETTINGS.linkedinUrl,
    };
  });

  useEffect(() => {
    if (!IS_OWNER_MODE) return;
    try {
      window.localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [projects]);

  useEffect(() => {
    if (!IS_OWNER_MODE) return;
    try {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [profile]);

  const addProject = useCallback((input: ProjectInput) => {
    const next: ProjectItem = {
      ...input,
      id: slugifyId(input.title),
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    setProjects((prev) => [next, ...prev]);
    return next;
  }, []);

  const updateProject = useCallback((id: string, patch: Partial<ProjectInput>) => {
    setProjects((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              ...patch,
              updatedAt: new Date().toISOString().slice(0, 10),
            }
          : item,
      ),
    );
  }, []);

  const deleteProject = useCallback((id: string) => {
    setProjects((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const resetProjects = useCallback(() => {
    setProjects(DEFAULT_PROJECTS);
  }, []);

  const importProjects = useCallback((items: ProjectItem[]) => {
    if (Array.isArray(items) && items.length > 0) {
      setProjects(items);
    }
  }, []);

  const updateProfile = useCallback((patch: Partial<ProfileSettings>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetProfile = useCallback(() => {
    setProfile(DEFAULT_PROFILE_SETTINGS);
  }, []);

  const publishToSource = useCallback(
    async (overrideProjects?: ProjectItem[], overrideProfile?: ProfileSettings) => {
      if (!IS_OWNER_MODE) {
        return { ok: false, error: 'Publishing is only available in local dev mode.' };
      }
      try {
        const res = await fetch('/__owner-sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            projects: overrideProjects ?? projects,
            profile: overrideProfile ?? profile,
          }),
        });
        const data = (await res.json().catch(() => null)) as {
          ok?: boolean;
          error?: string;
        } | null;
        if (!res.ok || !data?.ok) {
          return { ok: false, error: data?.error || `Sync returned HTTP ${res.status}` };
        }
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Network error during publish.',
        };
      }
    },
    [projects, profile],
  );

  const value = useMemo(
    () => ({
      projects,
      profile,
      isOwnerMode: IS_OWNER_MODE,
      addProject,
      updateProject,
      deleteProject,
      resetProjects,
      importProjects,
      updateProfile,
      resetProfile,
      publishToSource,
    }),
    [
      projects,
      profile,
      addProject,
      updateProject,
      deleteProject,
      resetProjects,
      importProjects,
      updateProfile,
      resetProfile,
      publishToSource,
    ],
  );

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used inside PortfolioProvider');
  }
  return ctx;
}
