import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE_CONFIG } from '@/site.config';
import { getVisibleLabNotes } from '@/utils/content';

export async function GET(context: APIContext) {
  const notes = await getVisibleLabNotes();

  return rss({
    title: `${SITE_CONFIG.name} — Lab Notes`,
    description: `${SITE_CONFIG.tagline}. Chronological build log and updates across AI projects.`,
    site: context.site ?? SITE_CONFIG.siteUrl,
    items: notes.map((note) => ({
      title: note.data.title,
      pubDate: note.data.date,
      description: note.data.summary,
      link: `/lab-notes/#${note.data.slug}`,
      categories: [
        ...(note.data.category ? [note.data.category] : []),
        ...note.data.tags,
      ],
    })),
    customData: '<language>en-us</language>',
  });
}
