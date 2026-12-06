#!/usr/bin/env node
// Search PubMed (NCBI E-utilities, no API key) and save abstracts.
// Usage: node app/fetch.mjs --query "..." --max 60 --out app/data/abstracts.json
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const EUTILS = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils';
export const DEFAULT_QUERY =
  'endometriosis[Title] AND (biomarker*[Title/Abstract] OR non-invasive[Title/Abstract] OR noninvasive[Title/Abstract])' +
  ' AND diagnos*[Title/Abstract] AND sensitivity[Title/Abstract] AND specificity[Title/Abstract]' +
  ' AND hasabstract NOT review[Publication Type]';

// NCBI allows 3 requests/second without a key; we stay at <= 2.5/s and retry on 429/5xx.
let last = 0;
async function ncbi(path, params) {
  const url = `${EUTILS}/${path}?${new URLSearchParams({ ...params, tool: 'endoevidence' })}`;
  for (let attempt = 0; ; attempt++) {
    const wait = last + 400 - Date.now();
    if (wait > 0) await new Promise(r => setTimeout(r, wait));
    last = Date.now();
    const res = await fetch(url);
    if (res.ok) return res.text();
    if (attempt >= 3 || (res.status !== 429 && res.status < 500)) throw new Error(`NCBI ${path} HTTP ${res.status}`);
    await new Promise(r => setTimeout(r, 2000 * (attempt + 1)));
  }
}

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const clean = s => s
  .replace(/<[^>]+>/g, '') // inline markup: <i>, <sup>, ...
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&(amp|lt|gt|quot|apos);/g, (_, n) => ENT[n])
  .replace(/\s+/g, ' ').trim();

// shortcut: regex XML parsing, fine for PubMed's stable efetch format; swap in a real parser if fields are added.
export function parseArticles(xml) {
  return xml.split('<PubmedArticle>').slice(1).map(a => {
    const cit = a.split('</MedlineCitation>')[0];
    const parts = [...cit.matchAll(/<AbstractText([^>]*)>([\s\S]*?)<\/AbstractText>/g)].map(m => {
      const label = /Label="([^"]+)"/.exec(m[1])?.[1];
      return (label ? `${label}: ` : '') + clean(m[2]);
    });
    const pub = /<PubDate>([\s\S]*?)<\/PubDate>/.exec(cit)?.[1] ?? '';
    const year = /\b(19|20)\d{2}\b/.exec(pub)?.[0];
    return {
      pmid: /<PMID[^>]*>(\d+)<\/PMID>/.exec(cit)?.[1] ?? '',
      title: clean(/<ArticleTitle>([\s\S]*?)<\/ArticleTitle>/.exec(cit)?.[1] ?? ''),
      year: year ? +year : null,
      abstract: parts.join(' '),
    };
  }).filter(a => a.pmid);
}

export async function fetchByPmids(pmids) {
  const out = [];
  for (let i = 0; i < pmids.length; i += 100) {
    const xml = await ncbi('efetch.fcgi', { db: 'pubmed', id: pmids.slice(i, i + 100).join(','), retmode: 'xml' });
    out.push(...parseArticles(xml));
  }
  return out;
}

export async function searchPmids(query, max) {
  const json = JSON.parse(await ncbi('esearch.fcgi', { db: 'pubmed', term: query, retmax: String(max), retmode: 'json', sort: 'relevance' }));
  if (json.esearchresult?.ERROR) throw new Error(`esearch: ${json.esearchresult.ERROR}`);
  return { ids: json.esearchresult.idlist, total: +json.esearchresult.count };
}

export function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const query = arg('query', DEFAULT_QUERY);
  const max = +arg('max', '60');
  const out = resolve(arg('out', 'app/data/abstracts.json'));
  const { ids, total } = await searchPmids(query, max);
  const articles = (await fetchByPmids(ids)).filter(a => a.abstract);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify(articles, null, 2));
  console.log(`PubMed matches: ${total}; requested ${max}; saved ${articles.length} with abstracts -> ${out}`);
}
