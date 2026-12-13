#!/usr/bin/env node
/**
 * Generates crisp, editorial self-hosted cover illustrations (1280x800 PNG),
 * sample UI gallery previews, and public/apple-touch-icon.png (180x180 PNG)
 * using opentype.js (MIT) + sharp (Apache-2.0). Zero external CDNs or AI APIs.
 */

import fs from 'node:fs';
import path from 'node:path';
import opentype from 'opentype.js';
import sharp from 'sharp';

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

function textPath(font, text, x, y, size, fill) {
  const p = font.getPath(text, x, y, size);
  return `<path d="${p.toPathData(2)}" fill="${fill}" />`;
}

const covers = [
  {
    file: 'cover-riyaaz.png',
    domain: 'RIYAAZ · HINDUSTANI VOCAL PRACTICE',
    title: 'Daily Sur & Taal Studio',
    subtitle: 'Tanpura · Tabla · Live pitch ladder · Offline PWA',
    accent: '#8C1D2C',
    tint: '#FBECEF',
    motif: 'wave',
  },
  {
    file: 'cover-tech.png',
    domain: 'TECH · ARCHITECTURE & DEV AGENTS',
    title: 'Systems & Code Companions',
    subtitle: 'Structured synthesis · Tool-use · Local-first workflows',
    accent: '#214E82',
    tint: '#E6EFF9',
    motif: 'grid',
  },
  {
    file: 'cover-finance.png',
    domain: 'FINANCE · CLARITY & CASH FLOW',
    title: 'Calm Personal Ledgers',
    subtitle: 'Recurring expense audits · Plain-English trade-off models',
    accent: '#1A6142',
    tint: '#E5F3EC',
    motif: 'bars',
  },
  {
    file: 'cover-health.png',
    domain: 'HEALTH · BIOMARKER & VISIT PREP',
    title: 'Prepared Patient Studio',
    subtitle: 'Lab literacy · Clinician question checklists · Human-first',
    accent: '#145E66',
    tint: '#E4F3F5',
    motif: 'wave',
  },
  {
    file: 'cover-fitness.png',
    domain: 'FITNESS · ADAPTIVE LONGEVITY',
    title: 'Movement & Recovery Loops',
    subtitle: 'Schedule-aware blocks · Joint mobility · Progressive load',
    accent: '#9E4514',
    tint: '#F9ECE4',
    motif: 'rings',
  },
  {
    file: 'cover-spirituality.png',
    domain: 'SPIRITUALITY · CONTEMPLATIVE STUDY',
    title: 'Quiet Inquiry & Wisdom Texts',
    subtitle: 'Cross-tradition passages · Unhurried evening reflection',
    accent: '#85500E',
    tint: '#F8EFE0',
    motif: 'compass',
  },
  {
    file: 'cover-learning.png',
    domain: 'LEARNING · SOCRATIC SYNTHESIS',
    title: 'First-Principles Study Desk',
    subtitle: 'Active recall · Concept maps · Dialogue over passive summaries',
    accent: '#433F8A',
    tint: '#ECEAF8',
    motif: 'nodes',
  },
  {
    file: 'cover-everyday-life.png',
    domain: 'EVERYDAY LIFE · CALM LOGISTICS',
    title: 'Thoughtful Weekly Planning',
    subtitle: 'Itineraries · Household cadence · Frictionless decisions',
    accent: '#445C20',
    tint: '#EEF4E5',
    motif: 'horizon',
  },
  {
    file: 'cover-creative.png',
    domain: 'CREATIVE · EDITORIAL STUDIO',
    title: 'Narrative & Craft Instruments',
    subtitle: 'Structural outlines · Voice preservation · Storyboards',
    accent: '#822E55',
    tint: '#F7E9F0',
    motif: 'archs',
  },
  {
    file: 'cover-trip-weaver.png',
    domain: 'FLAGSHIP AGENT · EVERYDAY LIFE',
    title: 'Wayfinder Itinerary Studio',
    subtitle: 'Paced multi-day travel routes with transit buffers & local context',
    accent: '#445C20',
    tint: '#EEF4E5',
    motif: 'compass',
  },
  {
    file: 'cover-ledger-lens.png',
    domain: 'FLAGSHIP AGENT · PERSONAL FINANCE',
    title: 'Runway & Cash-Flow Lens',
    subtitle: 'Browser-local CSV audit · Subscription drift · Scenario sliders',
    accent: '#1A6142',
    tint: '#E5F3EC',
    motif: 'bars',
  },
  {
    file: 'cover-lab-brief.png',
    domain: 'FLAGSHIP AGENT · HEALTH LITERACY',
    title: 'Clinician Visit Prep Brief',
    subtitle: 'Turns lab panels & symptom timelines into 5 clear doctor questions',
    accent: '#145E66',
    tint: '#E4F3F5',
    motif: 'wave',
  },
  {
    file: 'placeholder-cover.png',
    domain: 'VIMAL SINGH · AI PROJECT HUB',
    title: 'Work in Progress',
    subtitle: 'Independent agentic tool · Built for practical everyday clarity',
    accent: '#B84326',
    tint: '#FAECE8',
    motif: 'compass',
  },
];

function renderMotif(motif, accent, tint) {
  switch (motif) {
    case 'bars':
      return `
        <g transform="translate(820, 170)">
          <rect x="0" y="0" width="360" height="420" rx="18" fill="#FFFFFF" stroke="#E4DDD2" stroke-width="2"/>
          <rect x="44" y="250" width="46" height="120" rx="6" fill="${tint}" stroke="${accent}" stroke-width="2"/>
          <rect x="116" y="190" width="46" height="180" rx="6" fill="${tint}" stroke="${accent}" stroke-width="2"/>
          <rect x="188" y="130" width="46" height="240" rx="6" fill="${accent}" opacity="0.88"/>
          <rect x="260" y="84" width="46" height="286" rx="6" fill="${tint}" stroke="${accent}" stroke-width="2"/>
          <line x1="32" y1="370" x2="328" y2="370" stroke="#1C1917" stroke-width="2"/>
        </g>`;
    case 'wave':
      return `
        <g transform="translate(820, 170)">
          <rect x="0" y="0" width="360" height="420" rx="18" fill="#FFFFFF" stroke="#E4DDD2" stroke-width="2"/>
          <circle cx="180" cy="210" r="126" fill="${tint}" stroke="${accent}" stroke-width="2"/>
          <path d="M55 215 H125 L152 148 L188 278 L218 182 L242 215 H305" fill="none" stroke="${accent}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
        </g>`;
    case 'rings':
      return `
        <g transform="translate(820, 170)">
          <rect x="0" y="0" width="360" height="420" rx="18" fill="#FFFFFF" stroke="#E4DDD2" stroke-width="2"/>
          <circle cx="180" cy="210" r="132" fill="none" stroke="${tint}" stroke-width="20"/>
          <circle cx="180" cy="210" r="132" fill="none" stroke="${accent}" stroke-width="6" stroke-dasharray="560 300" stroke-linecap="round"/>
          <circle cx="180" cy="210" r="88" fill="${tint}" stroke="${accent}" stroke-width="2.5"/>
          <circle cx="180" cy="210" r="36" fill="${accent}"/>
        </g>`;
    case 'nodes':
      return `
        <g transform="translate(820, 170)">
          <rect x="0" y="0" width="360" height="420" rx="18" fill="#FFFFFF" stroke="#E4DDD2" stroke-width="2"/>
          <line x1="90" y1="110" x2="265" y2="145" stroke="${accent}" stroke-width="2.5"/>
          <line x1="90" y1="110" x2="145" y2="295" stroke="${accent}" stroke-width="2.5"/>
          <line x1="265" y1="145" x2="145" y2="295" stroke="${accent}" stroke-width="2.5"/>
          <line x1="265" y1="145" x2="275" y2="315" stroke="#C9BFAF" stroke-width="2"/>
          <circle cx="90" cy="110" r="28" fill="${tint}" stroke="${accent}" stroke-width="3"/>
          <circle cx="265" cy="145" r="34" fill="${accent}"/>
          <circle cx="145" cy="295" r="30" fill="${tint}" stroke="${accent}" stroke-width="3"/>
          <circle cx="275" cy="315" r="20" fill="#FAF7F2" stroke="#57504A" stroke-width="2"/>
        </g>`;
    case 'horizon':
      return `
        <g transform="translate(820, 170)">
          <rect x="0" y="0" width="360" height="420" rx="18" fill="#FFFFFF" stroke="#E4DDD2" stroke-width="2"/>
          <circle cx="180" cy="175" r="76" fill="${tint}" stroke="${accent}" stroke-width="3"/>
          <path d="M36 270 Q120 225 180 265 T324 255 L324 372 L36 372 Z" fill="${tint}" stroke="${accent}" stroke-width="2.5"/>
          <line x1="56" y1="322" x2="304" y2="322" stroke="${accent}" stroke-width="2" stroke-dasharray="6 6"/>
        </g>`;
    case 'archs':
      return `
        <g transform="translate(820, 170)">
          <rect x="0" y="0" width="360" height="420" rx="18" fill="#FFFFFF" stroke="#E4DDD2" stroke-width="2"/>
          <path d="M76 350 V185 A104 104 0 0 1 284 185 V350 Z" fill="${tint}" stroke="${accent}" stroke-width="3"/>
          <path d="M118 350 V195 A62 62 0 0 1 242 195 V350 Z" fill="#FFFFFF" stroke="${accent}" stroke-width="2"/>
          <circle cx="180" cy="188" r="18" fill="${accent}"/>
        </g>`;
    case 'grid':
      return `
        <g transform="translate(820, 170)">
          <rect x="0" y="0" width="360" height="420" rx="18" fill="#FFFFFF" stroke="#E4DDD2" stroke-width="2"/>
          <rect x="40" y="48" width="280" height="76" rx="10" fill="${tint}" stroke="${accent}" stroke-width="2.5"/>
          <rect x="40" y="152" width="130" height="104" rx="10" fill="#FAF7F2" stroke="#C9BFAF" stroke-width="2"/>
          <rect x="190" y="152" width="130" height="104" rx="10" fill="${tint}" stroke="${accent}" stroke-width="2"/>
          <rect x="40" y="284" width="280" height="84" rx="10" fill="#1C1917"/>
          <circle cx="72" cy="326" r="8" fill="#E87B5A"/>
          <circle cx="100" cy="326" r="8" fill="#FAF7F2" opacity="0.5"/>
        </g>`;
    default:
      return `
        <g transform="translate(820, 170)">
          <rect x="0" y="0" width="360" height="420" rx="18" fill="#FFFFFF" stroke="#E4DDD2" stroke-width="2"/>
          <circle cx="180" cy="210" r="134" fill="none" stroke="#C9BFAF" stroke-width="2" stroke-dasharray="5 6"/>
          <circle cx="180" cy="210" r="96" fill="${tint}" stroke="${accent}" stroke-width="2.5"/>
          <rect x="134" y="164" width="92" height="92" rx="12" transform="rotate(45 180 210)" fill="#FFFFFF" stroke="#1C1917" stroke-width="2.5"/>
          <circle cx="180" cy="210" r="24" fill="${accent}"/>
        </g>`;
  }
}

function buildCoverSvg({ domain, title, subtitle, accent, tint, motif }) {
  // Split title cleanly across 2 lines if > 20 chars
  const words = title.split(' ');
  const lines = [];
  let current = '';
  for (const w of words) {
    if ((current + ' ' + w).trim().length > 20 && current) {
      lines.push(current);
      current = w;
    } else {
      current = (current + ' ' + w).trim();
    }
  }
  if (current) lines.push(current);

  const titlePaths = lines
    .map((line, i) => textPath(serifFont, line, 88, 330 + i * 74, 58, '#1C1917'))
    .join('\n');

  const subtitleY = 330 + lines.length * 74 + 26;
  const pillWidth = Math.ceil(sansFont.getAdvanceWidth(domain, 17)) + 48;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800" viewBox="0 0 1280 800">
    <rect width="1280" height="800" fill="#FAF7F2"/>
    <rect x="36" y="36" width="1208" height="728" rx="22" fill="#FAF7F2" stroke="#E4DDD2" stroke-width="2"/>
    <rect x="36" y="36" width="12" height="728" rx="6" fill="${accent}"/>

    <!-- Top badge pill -->
    <rect x="88" y="112" width="${pillWidth}" height="42" rx="21" fill="${tint}" stroke="${accent}" stroke-width="1.5"/>
    ${textPath(sansFont, domain, 112, 139, 17, accent)}

    <!-- Editorial Title -->
    ${titlePaths}

    <!-- Subtitle -->
    ${textPath(sansFont, subtitle, 88, subtitleY, 22, '#57504A')}

    <!-- Bottom Studio Footer -->
    <line x1="88" y1="668" x2="740" y2="668" stroke="#E4DDD2" stroke-width="2"/>
    ${textPath(sansFont, 'vimalsingh.com  ·  Personal AI Project Hub', 88, 706, 18, '#696159')}

    <!-- Right-side Architectural Motif -->
    ${renderMotif(motif, accent, tint)}
  </svg>`;
}

function buildGallerySvg(stepTitle, stepBody, accent) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800" viewBox="0 0 1280 800">
    <rect width="1280" height="800" fill="#F3EEE6"/>
    <rect x="64" y="56" width="1152" height="688" rx="18" fill="#FFFFFF" stroke="#C9BFAF" stroke-width="2"/>
    <rect x="64" y="56" width="1152" height="54" rx="18" fill="#FAF7F2" stroke="#E4DDD2" stroke-width="2"/>
    <circle cx="102" cy="83" r="7" fill="#B84326"/>
    <circle cx="126" cy="83" r="7" fill="#C9BFAF"/>
    <circle cx="150" cy="83" r="7" fill="#C9BFAF"/>
    ${textPath(sansFont, 'AGENT INTERFACE PREVIEW  ·  HUMAN-IN-THE-LOOP CHECKPOINT', 190, 89, 15, '#57504A')}

    <rect x="116" y="158" width="660" height="520" rx="12" fill="#FAF7F2" stroke="#E4DDD2" stroke-width="2"/>
    ${textPath(serifFont, stepTitle, 152, 228, 38, '#1C1917')}
    ${textPath(sansFont, stepBody, 152, 282, 20, '#57504A')}

    <rect x="152" y="328" width="588" height="92" rx="10" fill="#FFFFFF" stroke="${accent}" stroke-width="2"/>
    ${textPath(sansFont, '1. Constraint check passed  ·  Transit buffer >= 35m', 178, 382, 19, '#1C1917')}

    <rect x="152" y="442" width="588" height="92" rx="10" fill="#FFFFFF" stroke="#E4DDD2" stroke-width="2"/>
    ${textPath(sansFont, '2. Human review required before exporting calendar ICS', 178, 496, 19, '#57504A')}

    <rect x="812" y="158" width="352" height="520" rx="12" fill="#FAF7F2" stroke="#E4DDD2" stroke-width="2"/>
    ${textPath(sansFont, 'GUARDRAILS ACTIVE', 844, 210, 16, accent)}
    ${textPath(sansFont, '• Zero server PII retention', 844, 260, 18, '#1C1917')}
    ${textPath(sansFont, '• OpenAI-compatible adapter', 844, 304, 18, '#1C1917')}
    ${textPath(sansFont, '• Daily budget cap: $2.00', 844, 348, 18, '#1C1917')}
    <rect x="844" y="592" width="288" height="52" rx="8" fill="${accent}"/>
    ${textPath(sansFont, 'Approve & Export Draft', 886, 625, 19, '#FFFFFF')}
  </svg>`;
}

async function main() {
  const outDir = path.join(root, 'src/assets/covers');
  fs.mkdirSync(outDir, { recursive: true });

  for (const item of covers) {
    const svg = buildCoverSvg(item);
    await sharp(Buffer.from(svg))
      .png({ compressionLevel: 9 })
      .toFile(path.join(outDir, item.file));
  }

  const g1 = buildGallerySvg(
    'Structured Itinerary Draft',
    'Day-by-day pacing with neighborhood walking clusters & rest blocks.',
    '#445C20'
  );
  await sharp(Buffer.from(g1))
    .png({ compressionLevel: 9 })
    .toFile(path.join(outDir, 'gallery-preview-1.png'));

  const g2 = buildGallerySvg(
    'Transparent Assumptions Log',
    'Every model assumption is listed so you can edit or override before export.',
    '#B84326'
  );
  await sharp(Buffer.from(g2))
    .png({ compressionLevel: 9 })
    .toFile(path.join(outDir, 'gallery-preview-2.png'));

  // Generate 180x180 apple-touch-icon.png
  const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 64 64" fill="none">
    <rect width="64" height="64" rx="14" fill="#FAF7F2"/>
    <rect x="14" y="14" width="36" height="36" rx="6" transform="rotate(45 32 32)" fill="#FFFFFF" stroke="#1C1917" stroke-width="2.5"/>
    <circle cx="32" cy="32" r="11" fill="#FAECE8" stroke="#B84326" stroke-width="2.5"/>
    <path d="M27.5 27.5L32 37.5L36.5 27.5" stroke="#B84326" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
  await sharp(Buffer.from(iconSvg))
    .resize(180, 180)
    .png({ compressionLevel: 9 })
    .toFile(path.join(root, 'public/apple-touch-icon.png'));

  console.log(`Generated ${covers.length + 2} cover/gallery PNGs + apple-touch-icon.png`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
