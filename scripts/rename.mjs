#!/usr/bin/env node
// rename:keep-file
// Rename the product in this repository: code, docs, package names and built files, keeping
// everything set up under the old name working. See docs/rename-plan.md for what changes and why.
//
//   node scripts/rename.mjs <Name> [options]
//
//   <Name>                 The new name as people write it, e.g. Tapepack. Also the browser global and
//                          the start of identifiers (TapepackProvider), so letters and digits only,
//                          starting with a capital.
//   --slug <slug>          Lower-case form: data-<slug>-private, ?<slug>=on, <slug>-consent,
//                          <slug>.min.js, <slug>.track(). Default: the name in lower case.
//   --package <name>       npm name of the web script. Default: the slug. Check it is free on npm.
//   --rn-package <name>    npm name of the React Native SDK. Default: @<slug>/react-native (needs
//                          the npm organisation).
//   --repo <owner/name>    The GitHub repository once renamed. Default: the links keep pointing at
//                          the current repository, which GitHub redirects after a rename.
//   --demo-host <host>     The public demo's host once its Vercel project is renamed. Default: kept.
//   --home-url <url>       Where the researcher panel's help button points. Default: the repository.
//   --release <x.y.z>      The release the new name ships in (2.0.0): bump the web script's version,
//                          build dist/, and point every copy of the script tag at tag v<x.y.z> with
//                          its new hash. Needed, because the docs' script tags use the new attribute
//                          names, which only the new release reads.
//   --no-release           Rename without a release (for trying the script out): the script tags
//                          then point at the old release, which doesn't read the new attributes.
//   --rn-release <x.y.z>   Also bump the React Native SDK's version.
//   --no-build             Don't rebuild dist/ (it then still has the old file names).
//   --dir <path>           The checkout to rename. Default: the one this script is in.
//   --force                Run on a checkout with uncommitted changes.
//   --dry-run              Say what would change, write nothing.
//
// What stays as it is: the database's recap_* tables and functions (and the migration files), the
// LICENSE files, the artwork in assets/, the Product Hunt and recap-ux.com links, links to earlier
// releases, files marked `rename:keep-file`, and text between `rename:keep-start` and
// `rename:keep-end` (or <!-- rename:keep --> … <!-- /rename:keep --> inside a line). Text between
// `rename:drop-start` and `rename:drop-end` (or <!-- rename:drop --> … <!-- /rename:drop -->) only
// makes sense under the old name and is removed. A `<!-- rename:note -->` line becomes a short note
// saying what the product was called and what still works, and `<!-- rename:upgrade -->` (README)
// the release notes for upgrading to the renamed release.

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// --- Arguments ---

const argv = process.argv.slice(2);
function option(name) {
  const i = argv.indexOf(`--${name}`);
  if (i === -1) return undefined;
  const v = argv[i + 1];
  if (!v || v.startsWith('--')) fail(`--${name} needs a value`);
  argv.splice(i, 2);
  return v;
}
function flag(name) {
  const i = argv.indexOf(`--${name}`);
  if (i === -1) return false;
  argv.splice(i, 1);
  return true;
}
function fail(message) {
  console.error(`rename: ${message}`);
  process.exit(1);
}

const opts = {
  slug: option('slug'),
  pkg: option('package'),
  rnPkg: option('rn-package'),
  repo: option('repo'),
  demoHost: option('demo-host'),
  homeUrl: option('home-url'),
  release: option('release'),
  rnRelease: option('rn-release'),
  dir: option('dir'),
  noBuild: flag('no-build'),
  noRelease: flag('no-release'),
  force: flag('force'),
  dryRun: flag('dry-run'),
};
if (flag('help') || argv.length !== 1) {
  console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(2, 39).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(argv.length === 1 ? 0 : 1);
}

const ROOT = resolve(opts.dir ?? join(dirname(fileURLToPath(import.meta.url)), '..'));
const NAME = argv[0];
if (!/^[A-Z][A-Za-z0-9]*$/.test(NAME)) fail(`"${NAME}" must be letters and digits, starting with a capital`);
const SLUG = opts.slug ?? NAME.toLowerCase();
if (!/^[a-z][a-z0-9]*$/.test(SLUG)) fail(`slug "${SLUG}" must be lower-case letters and digits`);
const UPPER = NAME.toUpperCase();
const PKG = opts.pkg ?? SLUG;
const RN_PKG = opts.rnPkg ?? `@${SLUG}/react-native`;
for (const p of [PKG, RN_PKG]) if (!/^(@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/.test(p)) fail(`"${p}" is not a valid npm name`);
if (opts.repo && !/^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/.test(opts.repo)) fail('--repo must look like owner/name');
for (const v of [opts.release, opts.rnRelease]) if (v && !/^\d+\.\d+\.\d+$/.test(v)) fail(`"${v}" must be a version like 2.0.0`);
if (!opts.release && !opts.noRelease) fail('say which release the new name ships in: --release 2.0.0 (or --no-release to try the script out)');
if (opts.release && opts.noBuild) fail('--release builds dist/ to hash the new script, so it can\'t go with --no-build');

// --- The current names ---

const file = (p) => join(ROOT, p);
const read = (p) => readFileSync(file(p), 'utf8');
const BRAND_FILE = 'src/brand.ts';
const RN_BRAND_FILE = 'sdk-react-native/src/brand.ts';
const brandSrc = read(BRAND_FILE);
const brandValue = (key) => brandSrc.match(new RegExp(`\\n  ${key}: '([^']*)'`))?.[1] ?? fail(`can't read ${key} from ${BRAND_FILE}`);
const OLD = {
  name: brandValue('name'),
  global: brandValue('global'),
  slug: brandValue('slug'),
  pkg: brandValue('package'),
  homeUrl: brandValue('homeUrl'),
  rnPkg: JSON.parse(read('sdk-react-native/package.json')).name,
};
OLD.upper = OLD.name.toUpperCase();
if (OLD.name === NAME && OLD.slug === SLUG) fail(`the product is already called ${NAME}`);
const OLD_REPO = (JSON.parse(read('package.json')).repository?.url ?? '').match(/github\.com\/([^/]+\/[^/.]+)/)?.[1];
if (!OLD_REPO) fail("can't read the GitHub repository from package.json");
const REPO = opts.repo ?? OLD_REPO;
const HOME_URL = opts.homeUrl ?? `https://github.com/${REPO}#readme`;
const OLD_VERSION = JSON.parse(read('package.json')).version;

/** The database's own prefix. Never renamed: every install's tables and functions use it. */
const DB = 'recap';

if (!opts.force && !opts.dryRun) {
  const dirty = execFileSync('git', ['status', '--porcelain'], { cwd: ROOT, encoding: 'utf8' }).trim();
  if (dirty) fail('the checkout has uncommitted changes, so the rename would be hard to review (--force to go ahead)');
}

console.log(`Renaming ${OLD.name} to ${NAME} in ${ROOT}`);
console.log(`  slug ${OLD.slug} → ${SLUG}, packages ${OLD.pkg} → ${PKG} and ${OLD.rnPkg} → ${RN_PKG}`);
console.log(`  repository ${REPO === OLD_REPO ? `${REPO} (kept)` : `${OLD_REPO} → ${REPO}`}`);

// --- Which files ---

const SKIP = [
  /(^|\/)LICENSE$/,
  /^supabase\/migrations\//, // applied SQL: tables and functions keep their names
  /^supabase\/tests\//,
  /^supabase\/setup\.sql$/, // rebuilt from the migrations below
  /^dist\//, // rebuilt
  /^assets\//, // artwork shows the old name: new artwork is a separate job
  /^docs\/images\//,
  /\.(png|jpe?g|gif|webp|ico|woff2?|ttf|otf|mp4|mov|pdf|zip)$/i,
];
const LOCKFILE = /(^|\/)package-lock\.json$/;

const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8' })
  .split('\0')
  .filter(Boolean)
  .filter((p) => existsSync(file(p)));

function isText(buf) {
  return !buf.subarray(0, 8000).includes(0);
}

// --- The replacement rules ---

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const [OLD_OWNER, OLD_REPO_NAME] = OLD_REPO.split('/');
const [NEW_OWNER, NEW_REPO_NAME] = REPO.split('/');

/**
 * Text that stays as it is, or becomes something other than the plain rename. Tried before the
 * name itself, in this order; each match is replaced with what `to` returns.
 */
const RULES = [
  // Links to a released script are history: a page pinned to it keeps loading exactly that file. The
  // current release's links move to the new one with --release (see below).
  {
    re: new RegExp(`cdn\\.jsdelivr\\.net/gh/${esc(OLD_REPO)}@v(\\d+\\.\\d+\\.\\d+)/dist/[A-Za-z0-9.-]+`, 'g'),
    to: (m, v) => (opts.release && v === OLD_VERSION ? `cdn.jsdelivr.net/gh/${REPO}@v${opts.release}/dist/${m.split('/dist/')[1].replace(OLD.slug, SLUG)}` : m),
  },
  {
    re: new RegExp(`${esc(OLD_REPO)}#v(\\d+\\.\\d+\\.\\d+)`, 'g'),
    to: (m, v) => (opts.release && v === OLD_VERSION ? `${REPO}#v${opts.release}` : m),
  },
  // The repository, plain, regex-escaped (Owner\/name) or URL-encoded (Owner%2Fname).
  {
    re: new RegExp(`${esc(OLD_OWNER)}(/|\\\\/|%2F)${esc(OLD_REPO_NAME)}(?![A-Za-z0-9_-])`, 'g'),
    to: (m, sep) => `${NEW_OWNER}${sep}${NEW_REPO_NAME}`,
  },
  // The public demo's host, until its Vercel project is renamed.
  { re: /recap-dashboard-demo\.vercel\.app/g, to: (m) => opts.demoHost ?? m },
  // A Vercel project's name: `vercel link --project recap-demo`. Renamed in Vercel, not here.
  { re: /\brecap-demo\b(?![.-])/g, to: (m) => m },
  // Artwork, which keeps its file names until it is redrawn: assets/recap-logo-full.png.
  { re: /assets\/recap[A-Za-z0-9._-]*/g, to: (m) => m },
  // Other people's names and places: Google's reCAPTCHA, Tony's recap-ux.com, the Product Hunt listing.
  { re: /recaptcha/g, to: (m) => m },
  { re: /(?:www\.)?recap-ux\.com/g, to: (m) => m },
  { re: /recap-10\b/g, to: (m) => m },
  // The browser's local copy of sessions (IndexedDB). Kept, so nobody's saved sessions are lost.
  { re: /recap-sessions(?![A-Za-z0-9-])/g, to: (m) => m },
  // The database: recap_ingest, public.recap_members, 20261127025000_recap_dom.sql, 'recap\_%'.
  { re: new RegExp(`\\b\\d{14}_${DB}[A-Za-z0-9_]*\\.sql`, 'g'), to: (m) => m },
  { re: new RegExp(`[A-Za-z0-9_]*${DB}(?:\\\\*_)[A-Za-z0-9_]*`, 'g'), to: (m) => m },
  // The packages.
  { re: new RegExp(esc(OLD.rnPkg), 'g'), to: () => RN_PKG },
  { re: new RegExp(`(?<![A-Za-z0-9@_-])${esc(OLD.pkg)}(?![A-Za-z0-9-])`, 'g'), to: () => PKG },
  // The name itself.
  { re: new RegExp(`\\b${esc(OLD.name)} UX\\b`, 'g'), to: () => NAME },
  { re: new RegExp(esc(OLD.upper), 'g'), to: () => UPPER },
  { re: new RegExp(esc(OLD.name), 'g'), to: () => NAME },
  { re: new RegExp(esc(OLD.slug), 'g'), to: () => SLUG },
];
// All the rules as one expression, each in its own group, so the text is scanned once and nothing
// is renamed twice. `start` is a rule's group number; `count` how many groups it has inside.
const ANY = new RegExp(RULES.map((r) => `(${r.re.source})`).join('|'), 'g');
{
  let g = 1;
  for (const r of RULES) {
    r.start = g;
    r.count = new RegExp(`${r.re.source}|`).exec('').length - 1;
    g += 1 + r.count;
  }
}

/** Rename plain text. */
function renameText(text) {
  return text.replace(ANY, (...args) => {
    const groups = args.slice(1, -2);
    const rule = RULES.find((r) => groups[r.start - 1] !== undefined);
    return rule ? rule.to(groups[rule.start - 1], ...groups.slice(rule.start, rule.start + rule.count)) : args[0];
  });
}

/** Rename an identifier (RecapProvider → TapepackProvider), for the alias exports. */
function renameIdentifier(id) {
  return id.replaceAll(OLD.upper, UPPER).replaceAll(OLD.name, NAME).replaceAll(OLD.slug, SLUG);
}

// --- Keep, drop and note markers ---

const KEEP_START = /rename:keep-start/;
const KEEP_END = /rename:keep-end/;
const DROP_START = /rename:drop-start/;
const DROP_END = /rename:drop-end/;
const INLINE = /<!-- rename:(keep|drop) -->([\s\S]*?)<!-- \/rename:\1 -->/g;
const NOTE = /^<!-- rename:note -->$/;
const UPGRADE = /^<!-- rename:upgrade -->$/;

function noteFor() {
  const since = opts.release ? ` until ${opts.release}` : '';
  return [
    '<!-- rename:keep-start -->',
    `> **${NAME} was called ${OLD.name}${since}.** Sites and apps set up under the old name keep working: the`,
    `> \`${OLD.global}\` global, the \`data-${OLD.slug}-private\` and \`data-${OLD.slug}-mask\` markers, the \`?${OLD.slug}=\` switch and`,
    `> what browsers and apps saved under the old name (an opt-out above all) are still read. The database keeps its`,
    `> \`${DB}_\` table names. See [docs/rename-plan.md](./docs/rename-plan.md).`,
    '<!-- rename:keep-end -->',
  ].join('\n');
}

function upgradeNotes() {
  const tag = opts.release ? `v${opts.release}` : 'v<next>';
  const install = `github:${REPO}#${tag}`;
  return [
    '<!-- rename:keep-start -->',
    `### Upgrading to ${opts.release ?? 'the renamed release'}: ${OLD.name} is now ${NAME}`,
    '',
    `Update the tag's address, version and \`integrity\` hash (above): the files are now \`${SLUG}.min.js\` and`,
    `\`${SLUG}-rrweb.min.js\`. Self-hosted, copy **both** from the release. A copy kept as \`${OLD.slug}.min.js\` looks for`,
    `\`${OLD.slug}-rrweb.min.js\` next to it, so either keep both old file names or use both new ones.`,
    '',
    `- Nothing else has to change. The \`${OLD.global}\` global (and \`${OLD.global}.${OLD.global}\`), the \`data-${OLD.slug}\` attribute, the`,
    `  \`data-${OLD.slug}-private\` and \`data-${OLD.slug}-mask\` markers, \`class="${OLD.slug}-private"\`, \`?${OLD.slug}=on\` and what browsers saved`,
    `  under the old names (the session, the anonymous id and above all an opt-out) all still work. Use the new names`,
    '  in new code.',
    `- With a bundler the package is now \`${PKG}\`: \`npm install ${install}\`, then`,
    `  \`import ${NAME} from '${PKG}'\`. To keep \`import ${OLD.global} from '${OLD.pkg}'\` for now, install it under the old name:`,
    `  \`npm install ${OLD.pkg}@${install}\`. The old export names are still there.`,
    `- React Native: the package is now \`${RN_PKG}\`, with \`${NAME}Provider\`, \`${SLUG}.track()\` and so on. The old`,
    `  names are still exported, and the queue, install id and opt-out saved under the old name carry over. To keep`,
    `  importing from \`${OLD.rnPkg}\`, keep that as the dependency's name:`,
    `  \`npm install ${OLD.rnPkg}@file:./vendor/${OLD.slug}-react-native\` (or wherever the SDK's copy is).`,
    `- Shopify: paste the new checkout pixel from the dashboard's Install page. The old one still honours opt-outs,`,
    '  but its checkout steps show as a separate session.',
    `- The database is unchanged: its \`${DB}_\` tables and functions keep their names, and there is no SQL to run.`,
    '<!-- rename:keep-end -->',
    '',
  ].join('\n');
}

/** Apply the rename to a whole file's text, leaving marked parts alone. */
function renameFile(text) {
  const out = [];
  let mode = 'rename';
  for (const line of text.split('\n')) {
    if (mode === 'keep') {
      out.push(line);
      if (KEEP_END.test(line)) mode = 'rename';
      continue;
    }
    if (mode === 'drop') {
      if (DROP_END.test(line)) mode = 'rename';
      continue;
    }
    if (KEEP_START.test(line)) {
      out.push(line);
      if (!KEEP_END.test(line)) mode = 'keep';
      continue;
    }
    if (DROP_START.test(line)) {
      if (!DROP_END.test(line)) mode = 'drop';
      continue;
    }
    if (NOTE.test(line.trim())) {
      out.push(noteFor());
      continue;
    }
    if (UPGRADE.test(line.trim())) {
      out.push(upgradeNotes());
      continue;
    }
    // Inline markers: keep or drop part of a line.
    let rest = '';
    let last = 0;
    for (const m of line.matchAll(INLINE)) {
      rest += renameText(line.slice(last, m.index));
      if (m[1] === 'keep') rest += m[2];
      last = m.index + m[0].length;
    }
    out.push(rest + renameText(line.slice(last)));
  }
  if (mode !== 'rename') throw new Error(`a rename:${mode}-start has no matching end`);
  return out.join('\n');
}

// --- Old export names stay as aliases ---

const require = createRequire(join(ROOT, 'package.json'));
let ts;
try {
  ts = require('typescript');
} catch {
  fail('typescript is needed to read the public exports: run npm install first');
}

/** The packages' public entry points. Their old export names are kept as aliases. */
const ENTRIES = ['src/index.ts', 'src/react.tsx', 'sdk-react-native/src/index.ts'];

function resolveModule(from, spec) {
  const base = join(dirname(file(from)), spec.replace(/\.js$/, ''));
  for (const ext of ['.ts', '.tsx', '/index.ts']) if (existsSync(base + ext)) return relative(ROOT, base + ext);
  return null;
}

/**
 * What a module exports: [{ name, local, type, from }]. `local` is the name inside the module (or in
 * `from`, for a re-export); `type` is true for type-only exports.
 */
function exportsOf(path, seen = new Set()) {
  if (seen.has(path)) return [];
  seen.add(path);
  const src = ts.createSourceFile(path, read(path), ts.ScriptTarget.Latest, true);
  const out = [];
  const exported = (node) => ts.getCombinedModifierFlags(node) & ts.ModifierFlags.Export && !(ts.getCombinedModifierFlags(node) & ts.ModifierFlags.Default);
  for (const node of src.statements) {
    if (ts.isExportDeclaration(node)) {
      const from = node.moduleSpecifier?.text;
      if (node.exportClause && ts.isNamedExports(node.exportClause)) {
        for (const el of node.exportClause.elements) {
          out.push({ name: el.name.text, local: (el.propertyName ?? el.name).text, type: node.isTypeOnly || el.isTypeOnly, from });
        }
      } else if (!node.exportClause && from) {
        const target = resolveModule(path, from);
        if (!target) continue;
        for (const e of exportsOf(target, seen)) out.push({ name: e.name, local: e.name, type: node.isTypeOnly || e.type, from });
      }
    } else if ((ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node) || ts.isEnumDeclaration(node)) && node.name && exported(node)) {
      out.push({ name: node.name.text, local: node.name.text, type: false });
    } else if ((ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) && exported(node)) {
      out.push({ name: node.name.text, local: node.name.text, type: true });
    } else if (ts.isVariableStatement(node) && exported(node)) {
      for (const d of node.declarationList.declarations) if (ts.isIdentifier(d.name)) out.push({ name: d.name.text, local: d.name.text, type: false });
    }
  }
  return out;
}

const NAMED = new RegExp(`${esc(OLD.name)}|${esc(OLD.slug)}|${esc(OLD.upper)}`);

/** The alias block for one entry point, from its exports read before the rename. */
function aliasBlock(entry, before) {
  const byFrom = new Map();
  for (const e of before) {
    if (!NAMED.test(e.name) || renameIdentifier(e.name) === e.name) continue;
    const key = `${e.type ? 'type' : 'value'}|${e.from ?? ''}`;
    if (!byFrom.has(key)) byFrom.set(key, []);
    byFrom.get(key).push(`${renameIdentifier(e.local)} as ${e.name}`);
  }
  if (byFrom.size === 0) return null;
  const lines = [
    '',
    '// rename:keep-start',
    `// The names from before the rename to ${NAME}, so code written for ${OLD.name} keeps working.`,
    '// Deprecated: use the new names. They can go in a later major release.',
  ];
  for (const [key, names] of byFrom) {
    const [kind, from] = key.split('|');
    lines.push(`export ${kind === 'type' ? 'type ' : ''}{ ${names.join(', ')} }${from ? ` from '${from}'` : ''};`);
  }
  lines.push('// rename:keep-end', '');
  return lines.join('\n');
}

const exportsBefore = new Map(ENTRIES.filter((e) => existsSync(file(e))).map((e) => [e, exportsOf(e)]));

// --- The brand files ---

function quoteList(list) {
  return `[${list.map((s) => `'${s}'`).join(', ')}]`;
}
function prependLegacy(text, key, value) {
  return text.replace(new RegExp(`(\\n  ${key}: )\\[([^\\]]*)\\]`), (m, head, body) => {
    const items = [...body.matchAll(/'([^']*)'/g)].map((x) => x[1]);
    return `${head}${quoteList([value, ...items.filter((v) => v !== value)])}`;
  });
}
function setValue(text, key, value) {
  const re = new RegExp(`(\\n  ${key}: )'[^']*'`);
  if (!re.test(text)) fail(`can't find ${key} in a brand file`);
  return text.replace(re, `$1'${value}'`);
}

/** In a brand file, the comments are renamed like any text; the values are set below. */
function renameComments(text) {
  return text
    .split('\n')
    .map((line) => (/^\s*(\/\/|\/\*\*?|\*)/.test(line) && !/rename:keep-file/.test(line) ? renameText(line) : line))
    .join('\n');
}

function renameBrand(text) {
  let t = renameComments(text);
  t = setValue(t, 'name', NAME);
  t = setValue(t, 'global', NAME);
  t = setValue(t, 'slug', SLUG);
  t = setValue(t, 'package', PKG);
  t = setValue(t, 'homeUrl', HOME_URL);
  if (OLD.global !== NAME) t = prependLegacy(t, 'globals', OLD.global);
  if (OLD.slug !== SLUG) t = prependLegacy(t, 'slugs', OLD.slug);
  if (OLD.pkg !== PKG) t = prependLegacy(t, 'packages', OLD.pkg);
  return t;
}

function renameRnBrand(text) {
  let t = setValue(renameComments(text), 'name', NAME);
  t = setValue(t, 'slug', SLUG);
  if (OLD.slug !== SLUG) t = prependLegacy(t, 'slugs', OLD.slug);
  return t;
}

// --- Lock files: only the package names ---

function renameLockfile(text, names) {
  let t = text;
  for (const [from, to] of names) {
    t = t.replace(new RegExp(`(["/])${esc(from)}(?=["/])`, 'g'), (m, before) => `${before}${to}`);
  }
  return t;
}

// --- Go ---

const changes = new Map(); // path → new text
const keepFile = (text) => /rename:keep-file/.test(text.split('\n').slice(0, 5).join('\n'));
const packageNames = []; // [old, new] for the lock files

for (const p of tracked) {
  if (SKIP.some((re) => re.test(p))) continue;
  const buf = readFileSync(file(p));
  if (!isText(buf)) continue;
  const text = buf.toString('utf8');
  if (LOCKFILE.test(p)) continue; // after the package.json files
  let next;
  if (p === BRAND_FILE) next = renameBrand(text);
  else if (p === RN_BRAND_FILE) next = renameRnBrand(text);
  else if (keepFile(text)) continue;
  else next = renameFile(text);
  if (/(^|\/)package\.json$/.test(p)) {
    const before = JSON.parse(text);
    const after = JSON.parse(next);
    if (before.name !== after.name) packageNames.push([before.name, after.name]);
    if (opts.release && p === 'package.json') after.version = opts.release;
    if (opts.rnRelease && p === 'sdk-react-native/package.json') after.version = opts.rnRelease;
    next = `${JSON.stringify(after, null, 2)}\n`;
  }
  if (next !== text) changes.set(p, next);
}

packageNames.sort((a, b) => b[0].length - a[0].length);
for (const p of tracked.filter((p) => LOCKFILE.test(p))) {
  const text = read(p);
  let next = renameLockfile(text, packageNames);
  if (opts.release && p === 'package-lock.json') {
    const lock = JSON.parse(next);
    lock.version = opts.release;
    if (lock.packages?.['']) lock.packages[''].version = opts.release;
    next = `${JSON.stringify(lock, null, 2)}\n`;
  }
  if (opts.rnRelease && p === 'sdk-react-native/package-lock.json') {
    const lock = JSON.parse(next);
    lock.version = opts.rnRelease;
    if (lock.packages?.['']) lock.packages[''].version = opts.rnRelease;
    next = `${JSON.stringify(lock, null, 2)}\n`;
  }
  if (next !== text) changes.set(p, next);
}

// The React Native SDK reports its version with every batch.
if (opts.rnRelease) {
  const p = 'sdk-react-native/src/core.ts';
  const text = changes.get(p) ?? read(p);
  changes.set(p, text.replace(/export const SDK_VERSION = '[^']*';/, `export const SDK_VERSION = '${opts.rnRelease}';`));
}

// Old export names as aliases, at the end of each public entry point.
for (const [entry, before] of exportsBefore) {
  const block = aliasBlock(entry, before);
  if (!block) continue;
  const text = changes.get(entry) ?? read(entry);
  changes.set(entry, text.replace(/\n*$/, '\n') + block);
}

console.log(`\n${changes.size} files to change:`);
for (const p of [...changes.keys()].sort()) console.log(`  ${p}`);

if (opts.dryRun) {
  console.log('\nDry run: nothing written.');
  process.exit(0);
}

for (const [p, text] of changes) writeFileSync(file(p), text);

// The database setup in one file, rebuilt from the (unchanged) migrations with the renamed header.
const run = (cmd, args, cwd = ROOT) => execFileSync(cmd, args, { cwd, stdio: 'inherit' });
if (existsSync(file('scripts/build-setup-sql.mjs'))) run('node', ['scripts/build-setup-sql.mjs']);

// Built files: the old names go, and the build makes the new ones.
if (!opts.noBuild) {
  for (const f of readdirSync(file('dist'))) {
    if (f.startsWith(`${OLD.slug}.`) || f.startsWith(`${OLD.slug}-`)) rmSync(file(join('dist', f)));
  }
  run('npm', ['run', 'build']);
}

// The current release's script tag: with --release, every copy points at the new tag, with the new
// file's hash. jsDelivr serves the committed dist/ file at that tag, so its hash is this one.
if (opts.release && !opts.noBuild) {
  const built = file(`dist/${SLUG}.min.js`);
  const integrity = `sha384-${createHash('sha384').update(readFileSync(built)).digest('base64')}`;
  const installPath = 'dashboard/src/lib/install.ts';
  const install = read(installPath);
  const oldIntegrity = install.match(/integrity: '(sha384-[^']+)'/)?.[1];
  if (!oldIntegrity) fail(`can't find the integrity in ${installPath}`);
  let touched = 0;
  for (const p of tracked) {
    if (SKIP.some((re) => re.test(p)) || LOCKFILE.test(p) || !existsSync(file(p))) continue;
    const buf = readFileSync(file(p));
    if (!isText(buf)) continue;
    const text = buf.toString('utf8');
    if (keepFile(text) || !text.includes(oldIntegrity)) continue;
    writeFileSync(file(p), text.replaceAll(oldIntegrity, integrity));
    touched++;
  }
  writeFileSync(file(installPath), read(installPath).replace(/version: '[^']*'/, `version: '${opts.release}'`));
  console.log(`\nThe script tag now points at v${opts.release} (${integrity}) in ${touched} files.`);
}

console.log(`
Done. Next:
  1. Review: git diff --stat, then git diff. Look for prose that reads wrongly with the new name.
  2. Check: npm test && npm run typecheck && npm run build
            (cd dashboard && npm test && npm run build)
            (cd sdk-react-native && npm test && npm run typecheck)
  3. The steps only the owner can do are in docs/rename-plan.md ("Steps that need James").`);
