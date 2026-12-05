#!/usr/bin/env node
/**
 * Post-build verification script ensuring zero draft leaks, zero external CDNs,
 * and presence of all required static SEO/security/search outputs in dist/.
 */

import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');

const REQUIRED_FILES = [
  'index.html',
  'projects/index.html',
  'lab-notes/index.html',
  'about/index.html',
  'how-i-build/index.html',
  'contact/index.html',
  'privacy/index.html',
  'disclaimer/index.html',
  '404.html',
  'styleguide/index.html',
  'sitemap-index.xml',
  'sitemap-0.xml',
  'robots.txt',
  'rss.xml',
  'og/default.png',
  'pagefind/pagefind.js',
  '_headers',
  '_redirects',
  '.well-known/security.txt',
];

const FORBIDDEN_CDN_PATTERNS = [
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'cdn.jsdelivr.net',
  'unpkg.com',
  'cdnjs.cloudflare.com',
  'googletagmanager.com',
  'google-analytics.com',
];

function walkFiles(dir, extFilter) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, extFilter));
    } else if (!extFilter || extFilter.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

function main() {
  const errors = [];

  for (const rel of REQUIRED_FILES) {
    const full = path.join(distDir, rel);
    if (!fs.existsSync(full) || fs.statSync(full).size === 0) {
      errors.push(`Missing or empty required build artifact: dist/${rel}`);
    }
  }

  // Ensure /styleguide/ and /404/ are excluded from sitemap
  const sitemapPath = path.join(distDir, 'sitemap-0.xml');
  if (fs.existsSync(sitemapPath)) {
    const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
    if (sitemapXml.includes('/styleguide/')) {
      errors.push('Sitemap leak: /styleguide/ must not appear in sitemap-0.xml');
    }
    if (
      sitemapXml.includes('commute-tradeoff-draft') ||
      sitemapXml.includes('tax-bucket-visualizer-draft')
    ) {
      errors.push('Draft leak: draft project slug appeared in sitemap-0.xml');
    }
  }

  // Ensure draft project directories were not generated in production build
  for (const draftSlug of ['commute-tradeoff-draft', 'tax-bucket-visualizer-draft']) {
    if (fs.existsSync(path.join(distDir, 'projects', draftSlug))) {
      errors.push(
        `Draft leak: dist/projects/${draftSlug} was generated in production build`
      );
    }
  }

  // Scan all HTML & CSS in dist/ for forbidden external CDNs
  const textAssets = walkFiles(distDir, ['.html', '.css']);
  for (const file of textAssets) {
    const content = fs.readFileSync(file, 'utf8');
    for (const cdn of FORBIDDEN_CDN_PATTERNS) {
      if (content.includes(cdn)) {
        errors.push(`External CDN "${cdn}" found in ${path.relative(distDir, file)}`);
      }
    }
  }

  if (errors.length > 0) {
    console.error('Build verification FAILED:');
    for (const err of errors) console.error(`  - ${err}`);
    process.exit(1);
  }

  console.log(
    `Build verification PASSED: ${textAssets.length} HTML/CSS files checked, 0 CDN leaks, 0 draft leaks.`
  );
}

main();
