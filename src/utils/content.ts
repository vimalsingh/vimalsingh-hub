import { getCollection, type CollectionEntry } from 'astro:content';
import { getStatusMeta, type CategorySlug } from '@/site.config';

export type ProjectEntry = CollectionEntry<'projects'>;
export type LabNoteEntry = CollectionEntry<'labNotes'>;

export function shouldShowDrafts(): boolean {
  return import.meta.env.PUBLIC_SHOW_DRAFTS === 'true';
}

export async function getVisibleProjects(): Promise<ProjectEntry[]> {
  const showDrafts = shouldShowDrafts();
  const entries = await getCollection('projects', ({ data }) =>
    showDrafts ? true : data.visibility === 'public'
  );

  return entries.sort((a, b) => {
    const timeDiff = b.data.updatedDate.getTime() - a.data.updatedDate.getTime();
    if (timeDiff !== 0) return timeDiff;
    return getStatusMeta(a.data.status).order - getStatusMeta(b.data.status).order;
  });
}

export async function getProjectsByCategory(
  categorySlug: CategorySlug
): Promise<ProjectEntry[]> {
  const all = await getVisibleProjects();
  return all.filter((p) => p.data.category === categorySlug);
}

export async function getVisibleLabNotes(): Promise<LabNoteEntry[]> {
  const showDrafts = shouldShowDrafts();
  const notes = await getCollection('labNotes', ({ data }) =>
    showDrafts ? true : data.visibility === 'public'
  );

  return notes.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export async function getLabNotesForProject(
  projectSlug: string
): Promise<LabNoteEntry[]> {
  const notes = await getVisibleLabNotes();
  return notes.filter((n) => n.data.projectSlug === projectSlug);
}

export function computePortfolioStats(projects: ProjectEntry[]) {
  const total = projects.length;
  const live = projects.filter(
    (p) => p.data.status === 'live' || p.data.status === 'beta'
  ).length;
  const building = projects.filter((p) => p.data.status === 'building').length;
  const comingSoon = projects.filter((p) => p.data.status === 'idea').length;
  const categoriesUsed = new Set(projects.map((p) => p.data.category)).size;

  return {
    total,
    live,
    building,
    comingSoon,
    categoriesUsed,
  };
}
