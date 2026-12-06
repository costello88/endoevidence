// Fetch PubMed abstracts via NCBI E-utilities (<=3 req/s, no API key).
// Usage: node eval/fetch_pubmed.mjs --pmids 1,2,3 --out file.json
//        node eval/fetch_pubmed.mjs --query "..." --max 20 --out file.json
import { writeFileSync } from 'node:fs';
const arg = (k) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : null; };
const BASE = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (url) => { await sleep(400); const r = await fetch(url); if (!r.ok) throw new Error(r.status + ' ' + url); return r.text(); };
const decode = (s) => s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

let pmids = arg('pmids')?.split(',').map((s) => s.trim()).filter(Boolean);
if (!pmids) {
  const j = JSON.parse(await get(`${BASE}esearch.fcgi?db=pubmed&retmode=json&retmax=${arg('max') || 20}&sort=relevance&term=${encodeURIComponent(arg('query'))}`));
  pmids = j.esearchresult.idlist;
}
const out = [];
for (let i = 0; i < pmids.length; i += 50) {
  const xml = await get(`${BASE}efetch.fcgi?db=pubmed&retmode=xml&id=${pmids.slice(i, i + 50).join(',')}`);
  for (const art of xml.split('<PubmedArticle>').slice(1)) {
    const pmid = art.match(/<PMID[^>]*>(\d+)<\/PMID>/)[1];
    const title = decode(art.match(/<ArticleTitle[^>]*>([\s\S]*?)<\/ArticleTitle>/)?.[1] || '');
    const year = +(art.match(/<PubDate>[\s\S]*?<Year>(\d{4})<\/Year>/)?.[1] || art.match(/<MedlineDate>(\d{4})/)?.[1]) || null;
    const abstract = [...art.matchAll(/<AbstractText([^>]*)>([\s\S]*?)<\/AbstractText>/g)]
      .map((m) => { const l = m[1].match(/Label="([^"]+)"/)?.[1]; return (l ? l + ': ' : '') + decode(m[2]); }).join(' ');
    const types = [...art.matchAll(/<PublicationType[^>]*>([^<]+)</g)].map((m) => m[1]);
    out.push({ pmid, title, year, abstract, pubtypes: types });
  }
}
writeFileSync(arg('out'), JSON.stringify(out, null, 2));
console.log(`wrote ${out.length} records to ${arg('out')}`);
