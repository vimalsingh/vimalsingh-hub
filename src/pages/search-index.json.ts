import type { APIRoute } from 'astro';
import { CATEGORIES, getCategoryBySlug } from '@/site.config';
import { getVisibleProjects, getVisibleLabNotes } from '@/utils/content';

export const GET: APIRoute = async () => {
  const projects = await getVisibleProjects();
  const notes = await getVisibleLabNotes();

  const docs = [
    ...projects.map((p) => {
      const cat = getCategoryBySlug(p.data.category);
      return {
        title: p.data.title,
        url: `/projects/${p.data.slug}/`,
        excerpt: p.data.summary,
        kind: `${cat?.label ?? p.data.category} · ${p.data.status}`,
        category: cat?.label ?? p.data.category,
        status: p.data.status,
      };
    }),
    ...CATEGORIES.map((c) => ({
      title: `${c.label} Projects`,
      url: `/category/${c.slug}/`,
      excerpt: c.shortDescription,
      kind: 'Category',
      category: c.label,
    })),
    ...notes.map((n) => ({
      title: n.data.title,
      url: `/lab-notes/#${n.data.slug}`,
      excerpt: n.data.summary,
      kind: 'Lab Note',
      category: n.data.category ?? '',
    })),
  ];

  return new Response(JSON.stringify(docs), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
