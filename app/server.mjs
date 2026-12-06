#!/usr/bin/env node
// Serves the evidence table. Usage: node app/server.mjs [--port 3000]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { arg } from './fetch.mjs';

const APP = dirname(fileURLToPath(import.meta.url));
// Fixed allow-list of routes: no user-supplied paths ever reach the filesystem.
const ROUTES = {
  '/': [join(APP, 'public', 'index.html'), 'text/html; charset=utf-8'],
  '/about.html': [join(APP, 'public', 'about.html'), 'text/html; charset=utf-8'],
  '/api/records': [join(APP, 'data', 'records.json'), 'application/json; charset=utf-8'],
};
const port = +arg('port', process.env.PORT ?? '3000');

createServer(async (req, res) => {
  const route = ROUTES[new URL(req.url, 'http://x').pathname];
  if (!route) return res.writeHead(404).end('Not found');
  try {
    res.writeHead(200, { 'Content-Type': route[1], 'Cache-Control': 'no-store' }).end(await readFile(route[0]));
  } catch {
    res.writeHead(500).end('Missing file. Run the extract step first (see app/README.md).');
  }
}).listen(port, '127.0.0.1', () => console.log(`EndoEvidence: http://localhost:${port}`));
