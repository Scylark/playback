import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PLAYBACK_WEB, agentPrompt, cleanAppId, hostsValue, keyProblem, scriptTag, siteHosts, skipValue } from '../src/lib/install';

const base = { appId: 'My Shop!', site: 'https://www.example.com/shop', subdomains: false, skip: 'account, /admin', record: true, canvas: false, consent: false };

describe('install page helpers', () => {
  it('hands out the same script and hash as the README', () => {
    // Run from dashboard/ (npm test) or from the repo root (the root vitest picks these up too).
    const path = [join(process.cwd(), '..', 'README.md'), join(process.cwd(), 'README.md')].find(
      (p) => existsSync(p) && readFileSync(p, 'utf8').includes('playback.min.js'),
    );
    expect(path).toBeDefined();
    const readme = readFileSync(path!, 'utf8');
    expect(readme).toContain(`src="${PLAYBACK_WEB.src}"`);
    expect(readme).toContain(`integrity="${PLAYBACK_WEB.integrity}"`);
    expect(PLAYBACK_WEB.src).toContain(`@v${PLAYBACK_WEB.version}/`);
    // Every copy of the script tag names this release, and bundler installs come from npm.
    const agents = readFileSync(join(path!, '..', 'AGENTS.md'), 'utf8');
    for (const doc of [readme, agents]) {
      for (const [, v] of doc.matchAll(/Scylark\/playback[@#]v(\d+\.\d+\.\d+)/g)) expect(v).toBe(PLAYBACK_WEB.version);
      expect(doc).toContain('npm install playback-ux');
      expect(doc).not.toContain('npm install github:');
    }
    // The npm package is the release the script tag points at.
    const pkg = JSON.parse(readFileSync(join(path!, '..', 'package.json'), 'utf8'));
    expect(pkg.name).toBe('playback-ux');
    expect(pkg.version).toBe(PLAYBACK_WEB.version);
    // The website (site/) shows the same tag.
    const site = readFileSync(join(path!, '..', 'site', 'index.html'), 'utf8');
    expect(site).toContain(`src="${PLAYBACK_WEB.src}"`);
    expect(site).toContain(`integrity="${PLAYBACK_WEB.integrity}"`);
    // So do the blog's sources and the pages and AI-tool files written from them.
    const siteDir = join(path!, '..', 'site');
    const pages = ['index.html', 'llms.txt', 'llms-full.txt'];
    for (const dir of ['blog', 'posts']) if (existsSync(join(siteDir, dir))) for (const f of readdirSync(join(siteDir, dir))) if (/\.(html|md)$/.test(f)) pages.push(join(dir, f));
    for (const f of pages) {
      if (!existsSync(join(siteDir, f))) continue;
      const text = readFileSync(join(siteDir, f), 'utf8');
      for (const [, v] of text.matchAll(/Scylark\/playback[@#]v(\d+\.\d+\.\d+)/g)) expect(v, f).toBe(PLAYBACK_WEB.version);
      for (const [, v] of text.matchAll(/integrity="(sha384-[^"]+)"/g)) expect(v, f).toBe(PLAYBACK_WEB.integrity);
    }
  });

  it('cleans names and addresses', () => {
    expect(cleanAppId('My Shop!')).toBe('my-shop');
    expect(siteHosts('https://www.example.com/shop, shop.example.org:8080 , example.com')).toEqual(['example.com', 'shop.example.org']);
    expect(hostsValue('example.com', false)).toBe('example.com,www.example.com');
    expect(hostsValue('example.com', true)).toBe('example.com,*.example.com');
    expect(hostsValue('', false)).toBe('');
    expect(skipValue('account, /admin\n/orders')).toBe('/account,/admin,/orders');
  });

  it('builds a working script tag', () => {
    const tag = scriptTag(base, 'https://abc.supabase.co', 'sb_publishable_x');
    expect(tag).toContain('data-app-id="my-shop"');
    expect(tag).toContain('data-supabase-url="https://abc.supabase.co"');
    expect(tag).toContain('data-supabase-key="sb_publishable_x"');
    expect(tag).toContain('data-hosts="example.com,www.example.com"');
    expect(tag).toContain('data-exclude-paths="/account,/admin"');
    expect(tag).toContain('data-recordings="true"');
    expect(tag).not.toContain('data-record-canvas');
    expect(tag).not.toContain('data-require-consent');
    expect(tag.startsWith('<script defer data-playback')).toBe(true);
    expect(tag.endsWith('></script>')).toBe(true);
    const all = scriptTag({ ...base, canvas: true, consent: true, record: true }, 'u', 'k');
    expect(all).toContain('data-record-canvas="true"');
    expect(all).toContain('data-require-consent="true"');
    expect(scriptTag({ ...base, record: false, canvas: true }, 'u', 'k')).not.toMatch(/data-record/);
  });

  it("on a Shopify store, follows the store's cookie banner instead of waiting for optIn()", () => {
    const shop = scriptTag({ ...base, shopify: true, consent: true }, 'u', 'k');
    expect(shop).toContain('data-shopify-consent="true"');
    expect(shop).not.toContain('data-require-consent');
    expect(scriptTag(base, 'u', 'k')).not.toContain('data-shopify-consent');
  });

  it('lists pages to count but not record, only when recording', () => {
    expect(scriptTag({ ...base, noRecord: 'player, /watch\n' }, 'u', 'k')).toContain('data-record-exclude-paths="/player,/watch"');
    expect(scriptTag({ ...base, noRecord: ' ' }, 'u', 'k')).not.toContain('data-record-exclude-paths');
    expect(scriptTag({ ...base, record: false, noRecord: '/player' }, 'u', 'k')).not.toContain('data-record-exclude-paths');
  });

  it('escapes attribute values', () => {
    expect(scriptTag({ ...base, skip: '/a"b' }, 'u', 'k')).toContain('data-exclude-paths="/a&quot;b"');
  });

  it('refuses to hand out a secret key', () => {
    expect(keyProblem('sb_secret_abc')).toBe('secret');
    const jwt = (role: string) => `x.${btoa(JSON.stringify({ role })).replace(/=+$/, '')}.y`;
    expect(keyProblem(jwt('service_role'))).toBe('service_role');
    expect(keyProblem(jwt('anon'))).toBeNull();
    expect(keyProblem('sb_publishable_abc')).toBeNull();
    expect(keyProblem('')).toBeNull();
  });

  it('writes agent prompts with the values filled in', () => {
    const web = agentPrompt('web', 'Shop', 'https://abc.supabase.co', 'sb_publishable_x', 'example.com');
    expect(web).toContain('App id: shop');
    expect(web).toContain('Production hostnames: example.com,www.example.com');
    expect(web).toContain('https://abc.supabase.co');
    const app = agentPrompt('app', '', 'u', 'k');
    expect(app).toContain('App id: my-app');
    expect(app).toContain('AGENTS.md');
  });
});
