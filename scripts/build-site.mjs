#!/usr/bin/env node
// Builds the website's blog from Markdown, with no dependencies and no build step on the host.
//
//   node scripts/build-site.mjs           write the pages
//   node scripts/build-site.mjs --check   fail if a written page is out of date (CI runs this)
//
// Reads site/posts/*.md (front matter, then Markdown) and site/posts/_llms.md, and writes:
//   site/blog/<slug>.html   each post, with Article, breadcrumb and FAQ structured data
//   site/blog/<slug>.md     the same post as plain Markdown, for AI tools
//   site/blog/index.html    the list of posts
//   site/feed.xml           an Atom feed with each post in full
//   site/sitemap.xml        every page, with the date it last changed
//   site/llms.txt           a map of the site for AI tools (https://llmstxt.org)
//   site/llms-full.txt      the same, with every post in full
// Files under site/posts/ are sources and aren't deployed (site/.vercelignore).

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', 'site');
const ORIGIN = 'https://playbackux.com';
const AUTHOR = { name: 'James Vickers', url: 'https://manual-focus.co.uk' };
const CHECK = process.argv.includes('--check');

// ---------- Markdown ----------

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function slugify(s) {
  return s
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/&[a-z]+;/g, '')
    .replace(/[`*_]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function inline(text) {
  const codes = [];
  let s = text.replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(c) - 1}\u0000`);
  s = esc(s);
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, src) => `<img src="${src}" alt="${alt}" loading="lazy" />`);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, href) => `<a href="${href}">${t}</a>`);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[Number(i)])}</code>`);
}

const tableCells = (line) => line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());

// Returns { html, headings: [{ level, text, id }] }.
export function markdown(src) {
  const lines = src.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  const headings = [];
  const used = new Set();
  let i = 0;
  const isBlockStart = (l) => /^(#{2,4} |```|> |[-*] |\d+\. |\||<|---\s*$)/.test(l);

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    const h = line.match(/^(#{2,4}) (.+)$/);
    if (h) {
      const level = h[1].length;
      const text = h[2].trim();
      let id = slugify(text);
      while (used.has(id)) id += '-2';
      used.add(id);
      headings.push({ level, text, id });
      out.push(`<h${level} id="${id}">${inline(text)}</h${level}>`);
      i++;
      continue;
    }

    if (line.startsWith('```')) {
      const lang = line.slice(3).trim();
      const body = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) body.push(lines[i++]);
      i++;
      const label = { bash: 'Terminal', tsx: 'TypeScript (React)', ts: 'TypeScript', html: 'HTML', sql: 'SQL', json: 'JSON', js: 'JavaScript', text: 'Text' }[lang] || lang || 'Code';
      out.push(`<div class="code-block"><div class="code-head"><span>${esc(label)}</span></div><pre tabindex="0"><code>${esc(body.join('\n'))}</code></pre></div>`);
      continue;
    }

    if (/^---\s*$/.test(line)) { out.push('<hr />'); i++; continue; }

    if (line.startsWith('> ')) {
      const body = [];
      while (i < lines.length && lines[i].startsWith('>')) body.push(lines[i++].replace(/^> ?/, ''));
      out.push(`<blockquote>${markdown(body.join('\n')).html}</blockquote>`);
      continue;
    }

    if (/^[-*] /.test(line) || /^\d+\. /.test(line)) {
      const ordered = /^\d+\. /.test(line);
      const items = [];
      while (i < lines.length && (ordered ? /^\d+\. / : /^[-*] /).test(lines[i])) {
        let item = lines[i++].replace(ordered ? /^\d+\. / : /^[-*] /, '');
        while (i < lines.length && /^ {2,}\S/.test(lines[i])) item += ' ' + lines[i++].trim();
        items.push(`<li>${inline(item)}</li>`);
      }
      out.push(`<${ordered ? 'ol' : 'ul'}>${items.join('')}</${ordered ? 'ol' : 'ul'}>`);
      continue;
    }

    if (line.startsWith('|')) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith('|')) rows.push(lines[i++]);
      const head = tableCells(rows[0]);
      const body = rows.slice(2).map(tableCells);
      out.push(
        `<div class="table-wrap" tabindex="0"><table><thead><tr>${head.map((c) => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead>` +
          `<tbody>${body.map((r) => `<tr>${r.map((c, n) => (n === 0 ? `<th scope="row">${inline(c)}</th>` : `<td>${inline(c)}</td>`)).join('')}</tr>`).join('')}</tbody></table></div>`,
      );
      continue;
    }

    if (line.startsWith('<')) {
      const body = [];
      while (i < lines.length && lines[i].trim()) body.push(lines[i++]);
      out.push(body.join('\n'));
      continue;
    }

    const para = [line.trim()];
    i++;
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) para.push(lines[i++].trim());
    out.push(`<p>${inline(para.join(' '))}</p>`);
  }
  return { html: out.join('\n'), headings };
}

const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

// ---------- Posts ----------

function frontMatter(raw, file) {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) throw new Error(`${file}: no front matter`);
  const data = {};
  for (const l of m[1].split('\n')) {
    const kv = l.match(/^(\w+):\s*(.*)$/);
    if (kv) data[kv[1]] = kv[2].trim();
  }
  for (const k of ['title', 'description', 'date', 'summary']) if (!data[k]) throw new Error(`${file}: front matter needs ${k}`);
  if (data.seo_title && data.seo_title.length > 60) throw new Error(`${file}: seo_title is ${data.seo_title.length} characters; keep it to 60`);
  if (data.description.length > 165) throw new Error(`${file}: description is ${data.description.length} characters; keep it to 165`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date)) throw new Error(`${file}: date must be YYYY-MM-DD`);
  return { data, body: raw.slice(m[0].length) };
}

// The questions section: an h2 called "Questions" (or "FAQ"), each h3 a question.
function faqs(html) {
  const sec = html.match(/<h2 id="[^"]*">(?:Questions|FAQ|Frequently asked questions)[^<]*<\/h2>([\s\S]*?)(?=<h2 |$)/i);
  if (!sec) return [];
  return [...sec[1].matchAll(/<h3 id="[^"]*">([\s\S]*?)<\/h3>([\s\S]*?)(?=<h3 |$)/g)].map(([, q, a]) => ({ q: plain(q), a: plain(a) }));
}

const longDate = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const jsonLd = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

function loadPosts() {
  const dir = join(ROOT, 'posts');
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    .map((f) => {
      const raw = readFileSync(join(dir, f), 'utf8');
      const { data, body } = frontMatter(raw, f);
      const slug = f.replace(/\.md$/, '');
      const { html, headings } = markdown(body);
      const words = plain(html).split(' ').length;
      return {
        ...data,
        slug,
        body: body.trim(),
        html,
        headings,
        faqs: faqs(html),
        updated: data.updated || data.date,
        minutes: Math.max(1, Math.round(words / 230)),
        url: `${ORIGIN}/blog/${slug}`,
        image: data.image ? `${ORIGIN}${data.image}` : `${ORIGIN}/img/og.png`,
        keywords: data.keywords ? data.keywords.split(',').map((k) => k.trim()) : [],
        related: data.related ? data.related.split(',').map((k) => k.trim()) : [],
      };
    })
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.title.localeCompare(b.title)));
}

// ---------- Page parts ----------

const head = ({ title, description, url, type = 'website', image = `${ORIGIN}/img/og.png`, extra = '' }) => `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${url}" />
  <meta name="theme-color" content="#ffd43b" />
  <meta name="color-scheme" content="light" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />

  <meta property="og:type" content="${type}" />
  <meta property="og:site_name" content="Playback" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${image}" />
  <meta property="og:image:width" content="1280" />
  <meta property="og:image:height" content="640" />
  <meta name="twitter:card" content="summary_large_image" />
${extra}
  <link rel="alternate" type="application/atom+xml" href="/feed.xml" title="The Playback blog" />
  <link rel="icon" href="/img/favicon.png" type="image/png" />
  <link rel="apple-touch-icon" href="/img/apple-touch-icon.png" />
  <link rel="preload" href="/fonts/young-serif-400.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="preload" href="/fonts/inter-variable.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="stylesheet" href="/styles.css" />
  <script src="/main.js" defer></script>
</head>`;

const header = `<body>
  <a class="skip" href="#main">Skip to the content</a>

  <header class="top">
    <div class="wrap top-inner">
      <a class="brand" href="/" aria-label="Playback home">
        <img src="/img/mascot.png" alt="" width="34" height="43" />
        <span>Playback</span>
      </a>
      <nav aria-label="Main">
        <ul>
          <li class="nav-extra"><a href="/#features">Features</a></li>
          <li class="nav-extra"><a href="/#install">Install</a></li>
          <li><a href="/blog">Blog</a></li>
          <li><a class="btn btn-small" href="https://github.com/Scylark/playback">GitHub</a></li>
        </ul>
      </nav>
    </div>
  </header>
`;

const footer = `
  <footer class="foot">
    <div class="wrap foot-inner">
      <p>Playback is free and MIT-licensed, maintained by <a href="https://manual-focus.co.uk">James Vickers</a>.</p>
      <ul class="foot-links">
        <li><a href="/blog">Blog</a></li>
        <li><a href="https://github.com/Scylark/playback">GitHub</a></li>
        <li><a href="https://playback-dashboard-demo.vercel.app">Live demo</a></li>
        <li><a href="/feed.xml">Feed</a></li>
        <li><a href="https://github.com/Scylark/playback/blob/main/LICENSE">Licence</a></li>
      </ul>
      <p class="small">The popcorn mascot is licensed stock art and isn't covered by the MIT licence. This site sets no cookies and loads nothing from anywhere else.</p>
    </div>
  </footer>
</body>
</html>
`;

// The popcorn mascot on stage, as on the home page: in layers so main.js and the stylesheet can make him
// moonwalk on and pop popcorn when he's clicked.
const stage = `
        <div class="spot">
          <div class="stage" data-stage>
            <img class="m-shadow" src="/img/mascot-shadow.png" alt="" width="420" height="527" />
            <div class="dancer">
              <img src="/img/mascot-edge.png" alt="" width="420" height="527" />
              <img class="m-shin-r" src="/img/mascot-shin-r.png" alt="" width="420" height="527" />
              <img class="m-foot-r" src="/img/mascot-foot-r.png" alt="" width="420" height="527" />
              <img class="m-shin-l" src="/img/mascot-shin-l.png" alt="" width="420" height="527" />
              <img class="m-foot-l" src="/img/mascot-foot-l.png" alt="" width="420" height="527" />
              <img class="m-body" src="/img/mascot-body.png" alt="" width="420" height="527" />
            </div>
          </div>
        </div>`;

// The film strip under the header. Decoration on the blog, so it's hidden from screen readers and snippets.
const REEL = ['Session replay', 'Tap heatmaps', 'Journeys', 'Funnels', 'Retention', 'Custom events', 'AI-ready summaries', 'Web, iOS and Android', 'Your own Supabase', 'MIT licence'];
const reel = (indent) => {
  const list = `${indent}    <ul class="reel-list">\n${REEL.map((r) => `${indent}      <li>${r}</li>`).join('\n')}\n${indent}    </ul>`;
  return `${indent}<div class="reel" aria-hidden="true" data-nosnippet>\n${indent}  <div class="reel-track">\n${list}\n${list}\n${indent}  </div>\n${indent}</div>`;
};

// The closing call to action, an admit-one ticket like the home page's.
const ticket = `    <section class="cta" aria-labelledby="cta-title">
      <div class="wrap">
        <div class="ticket">
          <img class="ticket-mascot" src="/img/mascot.png" alt="" width="420" height="527" loading="lazy" />
          <div class="ticket-main">
            <h2 id="cta-title">Try Playback on your own data</h2>
            <p>Free and MIT-licensed. Replays, heatmaps and funnels for websites and React Native apps, stored in your own Supabase.</p>
            <div class="actions">
              <a class="btn" href="https://playback-dashboard-demo.vercel.app">Open the live demo</a>
              <a class="btn btn-secondary" href="https://github.com/Scylark/playback">Get it on GitHub</a>
            </div>
          </div>
          <div class="ticket-stub" aria-hidden="true">
            <span class="stub-big">Admit one</span>
            <span class="stub-small">No sign-up</span>
          </div>
        </div>
      </div>
    </section>`;

const publisher = { '@type': 'Organization', name: 'Playback', url: `${ORIGIN}/`, logo: { '@type': 'ImageObject', url: `${ORIGIN}/img/apple-touch-icon.png` } };
const person = { '@type': 'Person', name: AUTHOR.name, url: AUTHOR.url };

function postPage(p, all) {
  const toc = p.headings.filter((h) => h.level === 2);
  const related = [...p.related.map((s) => all.find((x) => x.slug === s)).filter(Boolean), ...all.filter((x) => x.slug !== p.slug && !p.related.includes(x.slug))].slice(0, 3);
  const graph = [
    {
      '@type': 'BlogPosting',
      '@id': `${p.url}#article`,
      headline: p.title,
      description: p.description,
      abstract: p.summary,
      url: p.url,
      mainEntityOfPage: p.url,
      datePublished: p.date,
      dateModified: p.updated,
      inLanguage: 'en-GB',
      image: p.image,
      author: person,
      publisher,
      keywords: p.keywords.join(', ') || undefined,
      wordCount: plain(p.html).split(' ').length,
      isPartOf: { '@type': 'Blog', name: 'The Playback blog', url: `${ORIGIN}/blog` },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Playback', item: `${ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${ORIGIN}/blog` },
        { '@type': 'ListItem', position: 3, name: p.title, item: p.url },
      ],
    },
  ];
  if (p.faqs.length) {
    graph.push({ '@type': 'FAQPage', mainEntity: p.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
  }
  const extra = [
    `  <meta property="article:published_time" content="${p.date}" />`,
    `  <meta property="article:modified_time" content="${p.updated}" />`,
    `  <meta property="article:author" content="${AUTHOR.url}" />`,
    `  <link rel="alternate" type="text/markdown" href="/blog/${p.slug}.md" title="This post as Markdown" />`,
    '  ' + jsonLd({ '@context': 'https://schema.org', '@graph': graph }),
  ].join('\n');

  const dates = p.updated !== p.date
    ? `Published <time datetime="${p.date}">${longDate(p.date)}</time> · Updated <time datetime="${p.updated}">${longDate(p.updated)}</time>`
    : `<time datetime="${p.date}">${longDate(p.date)}</time>`;

  return `${head({ title: p.seo_title || `${p.title} · Playback`, description: p.description, url: p.url, type: 'article', image: p.image, extra })}
${header}
  <main id="main">
    <article class="post">
      <header class="post-head">
        <div class="wrap narrow post-head-inner">
          <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Playback</a> <span aria-hidden="true">/</span> <a href="/blog">Blog</a></nav>
          <h1>${inline(p.title)}</h1>
          <p class="byline">By <a href="${AUTHOR.url}" rel="author">${AUTHOR.name}</a>, who maintains Playback · ${dates} · ${p.minutes} min read</p>${stage.replace(/\n {8}/g, '\n          ')}
        </div>
      </header>
${reel('      ')}
      <div class="wrap narrow post-body">
        <aside class="answer" aria-label="Short answer">
          <p class="answer-label">Short answer</p>
          <p>${inline(p.summary)}</p>
        </aside>
${toc.length > 2 ? `        <nav class="toc" aria-label="In this post">
          <p class="toc-label">In this post</p>
          <ol>${toc.map((h) => `<li><a href="#${h.id}">${inline(h.text)}</a></li>`).join('')}</ol>
        </nav>
` : ''}        <div class="prose">
${p.html}
        </div>
        <aside class="author-box" aria-label="About the author">
          <img src="/img/mascot.png" alt="" width="56" height="70" loading="lazy" />
          <p><strong>${AUTHOR.name}</strong> builds and maintains <a href="/">Playback</a>, free and open-source session replay that runs in your own Supabase. Corrections are welcome as <a href="https://github.com/Scylark/playback/issues">GitHub issues</a>.</p>
        </aside>
${related.length ? `        <nav class="related" aria-label="More from the blog">
          <h2>Read next</h2>
          <ul>${related.map((r) => `<li><a href="/blog/${r.slug}">${inline(r.title)}</a><span>${esc(r.description)}</span></li>`).join('')}</ul>
        </nav>
` : ''}      </div>
    </article>

${ticket}
  </main>
${footer}`;
}

function indexPage(posts) {
  const url = `${ORIGIN}/blog`;
  const graph = [
    {
      '@type': 'Blog',
      '@id': `${url}#blog`,
      name: 'The Playback blog',
      url,
      description: 'Guides to session replay, heatmaps and product analytics for websites and React Native apps, from the people who build Playback.',
      publisher,
      blogPost: posts.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: p.url, datePublished: p.date, dateModified: p.updated, author: person })),
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Playback', item: `${ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: url },
      ],
    },
  ];
  return `${head({
    title: 'Blog: session replay, heatmaps and analytics guides · Playback',
    description: 'Plain guides to session replay, heatmaps and product analytics for websites and React Native apps: how they work, what they cost and how to keep them private.',
    url,
    extra: '  ' + jsonLd({ '@context': 'https://schema.org', '@graph': graph }),
  })}
${header}
  <main id="main">
    <header class="post-head">
      <div class="wrap narrow post-head-inner">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Playback</a></nav>
        <h1>The Playback <mark>blog</mark></h1>
        <p class="byline">Guides to session replay, heatmaps and product analytics for websites and React Native apps: how they work, what they cost and how to keep them private.</p>${stage}
      </div>
    </header>
${reel('    ')}
    <div class="wrap narrow">
      <ul class="post-list">
${posts.map((p) => `        <li>
          <h2><a href="/blog/${p.slug}">${inline(p.title)}</a></h2>
          <p>${esc(p.description)}</p>
          <p class="meta"><time datetime="${p.updated}">${p.updated !== p.date ? 'Updated ' : ''}${longDate(p.updated)}</time> · ${p.minutes} min read</p>
        </li>`).join('\n')}
      </ul>
    </div>

${ticket}
  </main>
${footer}`;
}

function postMarkdown(p) {
  return `# ${p.title}\n\n> ${p.summary}\n\nBy ${AUTHOR.name} (${AUTHOR.url}), who maintains Playback. Published ${p.date}, updated ${p.updated}.\nCanonical: ${p.url}\n\n${p.body}\n`;
}

function atom(posts) {
  const updated = posts.reduce((m, p) => (p.updated > m ? p.updated : m), '1970-01-01');
  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>The Playback blog</title>
  <subtitle>Guides to session replay, heatmaps and product analytics for websites and React Native apps.</subtitle>
  <link href="${ORIGIN}/feed.xml" rel="self" />
  <link href="${ORIGIN}/blog" />
  <id>${ORIGIN}/blog</id>
  <updated>${updated}T12:00:00Z</updated>
  <author><name>${AUTHOR.name}</name><uri>${AUTHOR.url}</uri></author>
${posts.map((p) => `  <entry>
    <title>${esc(p.title)}</title>
    <link href="${p.url}" />
    <id>${p.url}</id>
    <published>${p.date}T12:00:00Z</published>
    <updated>${p.updated}T12:00:00Z</updated>
    <summary>${esc(p.summary)}</summary>
    <content type="html">${esc(p.html)}</content>
  </entry>`).join('\n')}
</feed>
`;
}

function sitemap(posts, homeUpdated) {
  const urls = [
    { loc: `${ORIGIN}/`, lastmod: homeUpdated },
    { loc: `${ORIGIN}/blog`, lastmod: posts.reduce((m, p) => (p.updated > m ? p.updated : m), homeUpdated) },
    ...posts.map((p) => ({ loc: p.url, lastmod: p.updated })),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n')}
</urlset>
`;
}

// site/posts/_llms.md: the site's description for AI tools. "{{posts}}" becomes the list of posts.
function llms(posts, full) {
  const intro = readFileSync(join(ROOT, 'posts', '_llms.md'), 'utf8').trim();
  const list = posts.map((p) => `- [${p.title}](${ORIGIN}/blog/${p.slug}.md): ${p.description}`).join('\n');
  let s = intro.replace('{{posts}}', list) + '\n';
  if (full) s += posts.map((p) => `\n\n---\n\n${postMarkdown(p)}`).join('');
  return s;
}

// The home page is written by hand; only its structured data, between the build-site markers, comes from
// here. The FAQ in it is read from the page's own <details>, so the two can't drift apart.
function homePage(posts) {
  const path = join(ROOT, 'index.html');
  const html = readFileSync(path, 'utf8');
  const version = JSON.parse(readFileSync(join(ROOT, '..', 'package.json'), 'utf8')).version;
  const faq = [...html.matchAll(/<details>\s*<summary>([\s\S]*?)<\/summary>\s*([\s\S]*?)<\/details>/g)].map(([, q, a]) => ({ q: plain(q), a: plain(a) }));
  const description = plain(html.match(/<meta name="description" content="([^"]*)"/)[1]);
  const graph = [
    { '@type': 'WebSite', '@id': `${ORIGIN}/#website`, name: 'Playback', url: `${ORIGIN}/`, inLanguage: 'en-GB', publisher: { '@id': `${ORIGIN}/#org` } },
    { ...publisher, '@id': `${ORIGIN}/#org`, founder: person, sameAs: ['https://github.com/Scylark/playback'] },
    {
      '@type': 'SoftwareApplication',
      '@id': `${ORIGIN}/#software`,
      name: 'Playback',
      description,
      url: `${ORIGIN}/`,
      applicationCategory: 'DeveloperApplication',
      applicationSubCategory: 'Session replay and product analytics',
      operatingSystem: 'Web, iOS, Android',
      softwareVersion: version,
      license: 'https://opensource.org/license/mit',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'GBP' },
      author: person,
      publisher: { '@id': `${ORIGIN}/#org` },
      downloadUrl: 'https://github.com/Scylark/playback',
      screenshot: `${ORIGIN}/img/replay.webp`,
      featureList: ['Session replay for websites and React Native apps', 'Tap and click heatmaps', 'User journeys and screen exit rates', 'Trends, funnels, retention and breakdowns', 'Custom events', 'AI-ready session summaries', 'Data stored in your own Supabase project'],
    },
    { '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  ];
  const block = `  <!-- build-site: structured data, written by scripts/build-site.mjs -->\n  ${jsonLd({ '@context': 'https://schema.org', '@graph': graph })}\n  <!-- /build-site -->`;
  const next = html.replace(/  <!-- build-site:[^\n]*-->[\s\S]*?<!-- \/build-site -->/, block);
  if (next === html && !html.includes(block)) throw new Error('index.html: no build-site markers');
  return next;
}

// ---------- Write ----------

const posts = loadPosts();
for (const p of posts) {
  for (const s of p.related) if (!posts.some((x) => x.slug === s)) throw new Error(`${p.slug}: related post "${s}" doesn't exist`);
  for (const [, href] of p.body.matchAll(/\]\((\/[^)#\s]*)/g)) {
    const path = href.replace(/\/$/, '');
    const ok = path === '' || path === '/blog' || posts.some((x) => `/blog/${x.slug}` === path) || existsSync(join(ROOT, path)) || existsSync(join(ROOT, `${path}.html`));
    if (!ok) throw new Error(`${p.slug}: link to ${href} goes nowhere`);
  }
}

const HOME_UPDATED = '2026-12-14';
const files = {
  'index.html': homePage(posts),
  'blog/index.html': indexPage(posts),
  'feed.xml': atom(posts),
  'sitemap.xml': sitemap(posts, HOME_UPDATED),
  'llms.txt': llms(posts, false),
  'llms-full.txt': llms(posts, true),
};
for (const p of posts) {
  files[`blog/${p.slug}.html`] = postPage(p, posts);
  files[`blog/${p.slug}.md`] = postMarkdown(p);
}

const expected = new Set(Object.keys(files).filter((f) => f.startsWith('blog/')));
const stale = existsSync(join(ROOT, 'blog')) ? readdirSync(join(ROOT, 'blog')).map((f) => `blog/${f}`).filter((f) => !expected.has(f)) : [];

let drift = 0;
for (const [rel, content] of Object.entries(files)) {
  const path = join(ROOT, rel);
  const current = existsSync(path) ? readFileSync(path, 'utf8') : null;
  if (current === content) continue;
  if (CHECK) { console.error(`out of date: site/${rel}`); drift++; continue; }
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
  console.log(`wrote site/${rel}`);
}
for (const f of stale) {
  console.error(`no post makes site/${f}: delete it`);
  drift++;
}
if (drift) {
  if (CHECK) console.error('Run: node scripts/build-site.mjs');
  process.exit(1);
}
if (CHECK) console.log(`site is up to date (${posts.length} posts)`);
