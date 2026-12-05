import type { APIRoute } from 'astro';
import { SITE_CONFIG } from '@/site.config';

export const GET: APIRoute = () => {
  const sitemapUrl = new URL('/sitemap-index.xml', SITE_CONFIG.siteUrl).toString();
  const body = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /styleguide/',
    '',
    `Sitemap: ${sitemapUrl}`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
