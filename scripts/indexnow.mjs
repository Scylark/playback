#!/usr/bin/env node
// Tells Bing, Yandex and the other IndexNow search engines that the website's pages changed, so they
// crawl them soon instead of whenever they next visit. Run it after a production deploy:
//
//   node scripts/indexnow.mjs            every page in site/sitemap.xml
//   node scripts/indexnow.mjs /blog/x    just these paths
//
// The key is public by design: IndexNow checks it by fetching https://playbackux.com/<key>.txt.
// No account is needed. See https://www.indexnow.org/documentation.

import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ORIGIN = 'https://playbackux.com';
const KEY = '58b7456da904620c38c3ea4f00c66ec4';
const site = join(dirname(fileURLToPath(import.meta.url)), '..', 'site');

const args = process.argv.slice(2);
const urls = args.length
  ? args.map((p) => new URL(p, ORIGIN).href)
  : [...readFileSync(join(site, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

const keyFile = await fetch(`${ORIGIN}/${KEY}.txt`).then((r) => (r.ok ? r.text() : ''));
if (keyFile.trim() !== KEY) {
  console.error(`${ORIGIN}/${KEY}.txt isn't live yet. Deploy to production first.`);
  process.exit(1);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(ORIGIN).host, key: KEY, keyLocation: `${ORIGIN}/${KEY}.txt`, urlList: urls }),
});
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urls.length} address${urls.length === 1 ? '' : 'es'}`);
if (!res.ok && res.status !== 202) process.exit(1);
