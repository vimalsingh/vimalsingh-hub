#!/usr/bin/env node
/**
 * Zero-dependency CLI helper to scaffold a new dated Lab Note MDX file.
 *
 * Interactive usage:
 *   npm run new:note
 *
 * Non-interactive usage:
 *   npm run new:note -- --title "Added rate-limit circuit breaker" --project trip-weaver --category everyday-life --kind iteration
 */

import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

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
  const today = new Date().toISOString().slice(0, 10);

  let title = args.title || '';
  let summary = args.summary || '';
  let projectSlug = args.project || '';
  let category = args.category || '';
  let kind = args.kind || 'iteration';
  let visibility = args.visibility || 'public';

  if (!nonInteractive) {
    const rl = readline.createInterface({ input, output });
    try {
      title = (await rl.question('Lab note title: ')).trim();
      if (!title) {
        console.error('Aborted: title is required.');
        process.exit(1);
      }
      summary = (await rl.question('Short summary (max 220 chars): ')).trim();
      projectSlug = (
        await rl.question('Related project slug (optional, press Enter to skip): ')
      ).trim();
      category = (await rl.question('Category slug (optional, e.g. tech): ')).trim();
      const kindAns = (
        await rl.question(
          'Kind (launch | milestone | iteration | architecture | note) [iteration]: '
        )
      ).trim();
      if (kindAns) kind = kindAns;
    } finally {
      rl.close();
    }
  }

  if (!summary || summary.length < 15) {
    summary = `Update note on ${title} — documenting architecture decisions and practical lessons from testing.`;
  }

  const slug = args.slug || `${today}-${slugify(title)}`;
  const targetDir = path.resolve(process.cwd(), 'src/content/lab-notes');
  const targetPath = path.join(targetDir, `${slug}.mdx`);

  if (fs.existsSync(targetPath)) {
    console.error(`File already exists: ${targetPath}`);
    process.exit(1);
  }

  const lines = [
    '---',
    `title: ${JSON.stringify(title)}`,
    `slug: ${JSON.stringify(slug)}`,
    `date: ${today}`,
    `summary: ${JSON.stringify(summary.slice(0, 220))}`,
    ...(projectSlug ? [`projectSlug: ${JSON.stringify(projectSlug)}`] : []),
    ...(category ? [`category: ${JSON.stringify(category)}`] : []),
    `kind: ${JSON.stringify(kind)}`,
    'tags:',
    '  - "lab-note"',
    'isSample: false',
    `visibility: ${JSON.stringify(visibility)}`,
    '---',
    '',
    `Notes from working on **${title}**:`,
    '',
    '- **What changed:** Describe the concrete update or experiment.',
    '- **Why it mattered:** Note the UX, accuracy, or cost improvement.',
    '- **Next step:** Capture any follow-up item.',
    '',
  ];

  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(targetPath, lines.join('\n'), 'utf8');
  console.log(`Created new lab note at: src/content/lab-notes/${slug}.mdx`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
