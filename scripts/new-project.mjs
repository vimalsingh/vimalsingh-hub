#!/usr/bin/env node
/**
 * Zero-dependency CLI helper to scaffold a new project MDX file.
 *
 * Interactive usage:
 *   npm run new:project
 *
 * Non-interactive flag usage:
 *   npm run new:project -- --title "Trip Weaver" --category everyday-life --type agent --status building --visibility public
 */

import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

const VALID_CATEGORIES = [
  'riyaaz',
  'tech',
  'finance',
  'health',
  'fitness',
  'spirituality',
  'learning',
  'everyday-life',
  'creative',
];

const VALID_TYPES = ['agent', 'app', 'tool', 'experiment', 'dataset', 'write-up'];
const VALID_STATUSES = ['idea', 'building', 'beta', 'live', 'paused', 'archived'];

const DEFAULT_DISCLAIMER_BY_CATEGORY = {
  riyaaz: 'health',
  tech: 'none',
  finance: 'finance',
  health: 'health',
  fitness: 'health',
  spirituality: 'spiritual',
  learning: 'none',
  'everyday-life': 'none',
  creative: 'none',
};

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        out[key] = next;
        i += 1;
      } else {
        out[key] = 'true';
      }
    }
  }
  return out;
}

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const nonInteractive = Boolean(args.title);

  let title = args.title || '';
  let slug = args.slug || '';
  let summary = args.summary || '';
  let category = args.category || 'tech';
  let type = args.type || 'agent';
  let status = args.status || 'building';
  let visibility = args.visibility || 'draft';

  if (!nonInteractive) {
    const rl = readline.createInterface({ input, output });
    try {
      title = (await rl.question('Project title: ')).trim();
      if (!title) {
        console.error('Aborted: project title is required.');
        process.exit(1);
      }
      const suggestedSlug = slugify(title);
      const slugAns = (await rl.question(`Slug [${suggestedSlug}]: `)).trim();
      slug = slugAns || suggestedSlug;

      summary = (await rl.question('Short summary (20–160 chars): ')).trim();

      const catAns = (
        await rl.question(`Category (${VALID_CATEGORIES.join(' | ')}) [tech]: `)
      ).trim();
      if (catAns) category = catAns;

      const typeAns = (
        await rl.question(`Type (${VALID_TYPES.join(' | ')}) [agent]: `)
      ).trim();
      if (typeAns) type = typeAns;

      const statusAns = (
        await rl.question(`Status (${VALID_STATUSES.join(' | ')}) [building]: `)
      ).trim();
      if (statusAns) status = statusAns;

      const visAns = (await rl.question('Visibility (draft | public) [draft]: ')).trim();
      if (visAns) visibility = visAns;
    } finally {
      rl.close();
    }
  }

  if (!slug) slug = slugify(title);
  if (!summary || summary.length < 20) {
    summary = `${title} — a focused ${type} in the ${category} domain designed to make everyday decisions clearer and faster.`;
  }
  if (summary.length > 160) {
    summary = `${summary.slice(0, 157)}...`;
  }

  if (!VALID_CATEGORIES.includes(category)) {
    console.error(
      `Invalid category "${category}". Valid: ${VALID_CATEGORIES.join(', ')}`
    );
    process.exit(1);
  }
  if (!VALID_TYPES.includes(type)) {
    console.error(`Invalid type "${type}". Valid: ${VALID_TYPES.join(', ')}`);
    process.exit(1);
  }
  if (!VALID_STATUSES.includes(status)) {
    console.error(`Invalid status "${status}". Valid: ${VALID_STATUSES.join(', ')}`);
    process.exit(1);
  }

  const today = new Date().toISOString().slice(0, 10);
  const disclaimerLevel = DEFAULT_DISCLAIMER_BY_CATEGORY[category] || 'none';
  const targetDir = path.resolve(process.cwd(), 'src/content/projects');
  const targetPath = path.join(targetDir, `${slug}.mdx`);

  if (fs.existsSync(targetPath)) {
    console.error(`File already exists: ${targetPath}`);
    process.exit(1);
  }

  const coverMap = {
    riyaaz: 'cover-riyaaz.png',
    tech: 'cover-tech.png',
    finance: 'cover-finance.png',
    health: 'cover-health.png',
    fitness: 'cover-fitness.png',
    spirituality: 'cover-spirituality.png',
    learning: 'cover-learning.png',
    'everyday-life': 'cover-everyday-life.png',
    creative: 'cover-creative.png',
  };
  const coverFile = coverMap[category] || 'placeholder-cover.png';

  const fileContent = `---
title: ${JSON.stringify(title)}
slug: ${JSON.stringify(slug)}
summary: ${JSON.stringify(summary)}
category: ${JSON.stringify(category)}
type: ${JSON.stringify(type)}
status: ${JSON.stringify(status)}
tags:
  - ${JSON.stringify(category)}
  - ${JSON.stringify(type)}
startedDate: ${today}
updatedDate: ${today}
featured: false
isSample: false
cover:
  src: "../../assets/covers/${coverFile}"
  alt: ${JSON.stringify(`Editorial cover illustration for ${title} in the ${category} category.`)}
gallery: []
links: {}
techStack:
  - "TypeScript"
  - "Cloudflare Workers"
capabilities:
  - "Structured problem framing and input intake"
  - "Clear step-by-step synthesis with citations"
  - "Human-reviewed action checklist"
agentInfo:
  model: "Provider-agnostic (OpenAI-compatible / Local Ollama)"
  runsOn: "Cloudflare Workers"
  tools:
    - "Structured JSON schema"
  humanInTheLoop: "Always presents draft recommendations for human review before any action."
  costToUse: "free"
disclaimerLevel: ${JSON.stringify(disclaimerLevel)}
visibility: ${JSON.stringify(visibility)}
---

## Why I built it

Describe the everyday problem or workflow friction behind **${title}**, and what success looks like for the person using it.

## What it can do

Outline a concrete session from start to finish so readers understand the scope before opening the external app.

## How it works

- **Inputs:** Plain-text context provided directly by the user.
- **Model & architecture:** Talks through an OpenAI-compatible interface so models can be swapped freely without lock-in.
- **Guardrails:** Keeps a human in the loop at every decision boundary.

## What I learned

Capture key takeaways as this project evolves from prototype to daily driver.
`;

  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(targetPath, fileContent, 'utf8');
  console.log(`Created new project at: src/content/projects/${slug}.mdx`);
  console.log(
    visibility === 'draft'
      ? 'Tip: Run `npm run dev:drafts` to preview draft projects locally, or set `visibility: "public"` when ready.'
      : 'Project is set to `visibility: "public"` and will appear in builds immediately.'
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
