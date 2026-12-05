import path from 'node:path';
import type { APIRoute, GetStaticPaths } from 'astro';
import opentype, { type Font } from 'opentype.js';
import sharp from 'sharp';
import { SITE_CONFIG, CATEGORIES, getCategoryBySlug } from '@/site.config';
import { getVisibleProjects } from '@/utils/content';

const root = process.cwd();
const serifFont = opentype.loadSync(
  path.join(
    root,
    'node_modules/@fontsource/fraunces/files/fraunces-latin-600-normal.woff'
  )
);
const sansFont = opentype.loadSync(
  path.join(root, 'node_modules/@fontsource/dm-sans/files/dm-sans-latin-500-normal.woff')
);

type OgCardProps = {
  kicker: string;
  title: string;
  summary: string;
  accent: string;
  tint: string;
  badge?: string;
};

export const getStaticPaths: GetStaticPaths = async () => {
  const projects = await getVisibleProjects();

  const paths: Array<{ params: { slug: string }; props: OgCardProps }> = [
    {
      params: { slug: 'default' },
      props: {
        kicker: `${SITE_CONFIG.name.toUpperCase()}  ·  PERSONAL AI PROJECT HUB`,
        title: SITE_CONFIG.tagline,
        summary: SITE_CONFIG.bio,
        accent: '#B84326',
        tint: '#FAECE8',
        badge: `${projects.length} Projects · ${CATEGORIES.length} Domains`,
      },
    },
    ...CATEGORIES.map((cat) => ({
      params: { slug: `category/${cat.slug}` },
      props: {
        kicker: `DOMAIN DIRECTORY  ·  ${SITE_CONFIG.domain.toUpperCase()}`,
        title: `${cat.label} AI Projects`,
        summary: cat.shortDescription,
        accent: cat.accentLight,
        tint: cat.tintLight,
        badge: cat.label,
      },
    })),
    ...projects.map((p) => {
      const cat = getCategoryBySlug(p.data.category);
      return {
        params: { slug: `projects/${p.data.slug}` },
        props: {
          kicker: `${(cat?.label ?? p.data.category).toUpperCase()}  ·  ${p.data.type.toUpperCase()}`,
          title: p.data.title,
          summary: p.data.summary,
          accent: cat?.accentLight ?? '#B84326',
          tint: cat?.tintLight ?? '#FAECE8',
          badge: `Status: ${p.data.status.toUpperCase()}`,
        },
      };
    }),
  ];

  return paths;
};

function textToPath(
  font: Font,
  text: string,
  x: number,
  y: number,
  fontSize: number,
  fill: string
): string {
  const p = font.getPath(text, x, y, fontSize);
  return `<path d="${p.toPathData(2)}" fill="${fill}" />`;
}

function wrapText(text: string, maxCharsPerLine: number, maxLines: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxCharsPerLine && current) {
      lines.push(current);
      if (lines.length === maxLines - 1) {
        current = word;
      } else {
        current = word;
      }
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);

  if (lines.length > maxLines) {
    const clipped = lines.slice(0, maxLines);
    const last = clipped[maxLines - 1] ?? '';
    clipped[maxLines - 1] =
      last.length > maxCharsPerLine - 1
        ? `${last.slice(0, maxCharsPerLine - 2)}…`
        : `${last}…`;
    return clipped;
  }

  return lines;
}

export const GET: APIRoute = async ({ props }) => {
  const { kicker, title, summary, accent, tint, badge } = props as OgCardProps;

  const titleLines = wrapText(title, 34, 2);
  const summaryLines = wrapText(summary, 74, 3);

  const titleSvg = titleLines
    .map((line, i) => textToPath(serifFont, line, 84, 244 + i * 62, 48, '#1C1917'))
    .join('\n');

  const summaryStartY = 244 + titleLines.length * 62 + 16;
  const summarySvg = summaryLines
    .map((line, i) =>
      textToPath(sansFont, line, 84, summaryStartY + i * 34, 22, '#57504A')
    )
    .join('\n');

  const clippedKicker = kicker.slice(0, 52);
  const kickerPillWidth = Math.ceil(sansFont.getAdvanceWidth(clippedKicker, 16)) + 48;
  const badgeX = badge ? 1116 - Math.ceil(sansFont.getAdvanceWidth(badge, 18)) : 860;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="#FAF7F2"/>
    <rect x="32" y="32" width="1136" height="566" rx="20" fill="#FFFFFF" stroke="#E4DDD2" stroke-width="2"/>
    <rect x="32" y="32" width="12" height="566" rx="6" fill="${accent}"/>

    <!-- Top Kicker Pill -->
    <rect x="84" y="88" width="${kickerPillWidth}" height="40" rx="20" fill="${tint}" stroke="${accent}" stroke-width="1.5"/>
    ${textToPath(sansFont, clippedKicker, 108, 114, 16, accent)}

    <!-- Emblem Ornament Top-Right -->
    <g transform="translate(1056, 114)">
      <circle cx="0" cy="0" r="42" fill="none" stroke="#E4DDD2" stroke-width="1.5" stroke-dasharray="4 4"/>
      <rect x="-22" y="-22" width="44" height="44" rx="6" transform="rotate(45)" fill="#FAF7F2" stroke="#1C1917" stroke-width="2"/>
      <circle cx="0" cy="0" r="12" fill="${tint}" stroke="${accent}" stroke-width="2"/>
    </g>

    <!-- Main Headline & Summary -->
    ${titleSvg}
    ${summarySvg}

    <!-- Bottom Rule & Footer -->
    <line x1="84" y1="512" x2="1116" y2="512" stroke="#E4DDD2" stroke-width="2"/>
    ${textToPath(serifFont, SITE_CONFIG.name, 84, 556, 24, '#1C1917')}
    ${textToPath(sansFont, SITE_CONFIG.domain, 245, 555, 20, '#696159')}
    ${badge ? textToPath(sansFont, badge, badgeX, 555, 18, accent) : ''}
  </svg>`;

  const pngBuffer = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();

  return new Response(new Uint8Array(pngBuffer), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
