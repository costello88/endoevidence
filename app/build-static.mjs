#!/usr/bin/env node
// Writes a server-less copy of the app to docs/ (GitHub Pages from /docs). Usage: node app/build-static.mjs
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = dirname(fileURLToPath(import.meta.url));
const DOCS = join(APP, '..', 'docs');
mkdirSync(DOCS, { recursive: true });
copyFileSync(join(APP, 'public', 'index.html'), join(DOCS, 'index.html'));
copyFileSync(join(APP, 'data', 'records.json'), join(DOCS, 'records.json'));
const about = join(APP, 'public', 'about.html');
if (existsSync(about)) copyFileSync(about, join(DOCS, 'about.html'));
console.log(`Wrote docs/index.html, docs/records.json${existsSync(about) ? ', docs/about.html' : ' (no app/public/about.html yet, skipped)'}`);
