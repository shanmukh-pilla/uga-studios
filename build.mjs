// npm run build: writes the finished site to docs/, the folder GitHub Pages serves.
import { build } from 'esbuild';
import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import * as P from './src/pages.mjs';
import { films } from './src/films.mjs';
import * as cfg from './site.config.mjs';

const OUT = process.env.OUT || 'docs', PREVIEW = !!process.env.PREVIEW, stamp = Date.now().toString(36);
await rm(OUT, { recursive: true, force: true }); await mkdir(OUT, { recursive: true });
await Promise.all([cp('src/img', OUT + '/img', { recursive: true }), cp('src/fonts', OUT + '/fonts', { recursive: true }), cp('src/style.css', OUT + '/style.css')]);
await build({ entryPoints: ['src/site.js'], bundle: true, minify: true, format: 'esm', target: 'es2021', outfile: OUT + '/site.js', legalComments: 'linked' });
const icon = P.mark.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"').replace('currentColor', '#fff').replace('var(--blue)', '#2f6bff').replace(' aria-hidden="true">', '><rect x="-20" y="-20" width="136" height="138" fill="#000"/>').replace('viewBox="0 0 96 98"', 'viewBox="-20 -20 136 138"');
await writeFile(OUT + '/icon.svg', icon);

const about = 'Uga Studios is a studio for film, design and creative technology. Watch our short films and see the tools we are building for filmmakers.';
const pages = [
  ['', 'Uga Studios: films, and the tools to make them', about, P.home, 'k-rest'],
  ...films.map((f) => [`films/${f.slug}/`, `${f.title} | Uga Films`, f.line, (r) => P.film(f, r), f.still]),
  ['studio/', 'Studio | Uga Studios', 'Films, branding, marketing, animation, generative AI and creative websites.', P.studio, 'd-wheel'],
  ['technology/', 'Technology | Uga Studios', 'Software that carries a film from first note to final post.', P.technology, 'r-pen'],
  ['enterprise/', 'Enterprise | Uga Studios', 'A film, design and content studio for companies, every month.', P.enterprise, 'k-reel'],
];
const page = (path, title, desc, body, still) => {
  const r = path === '404' ? '/' : '../'.repeat(path.split('/').length - 1), fix = (h) => (PREVIEW ? h.replace(/href="([^"#:]*\/)(#[^"]*)?"/g, (m, a, b) => `href="${a}index.html${b || ''}"`) : h);
  return fix(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title><meta name="description" content="${desc}">${PREVIEW ? `<meta name="claude:search" content="${desc}">` : ''}<meta name="viewport" content="width=device-width,initial-scale=1">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:image" content="${cfg.url}/img/${still}.webp"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image"><link rel="canonical" href="${cfg.url}/${path}">
<meta name="theme-color" content="#000000"><link rel="icon" href="${r}icon.svg" type="image/svg+xml"><link rel="preload" href="${r}fonts/host-grotesk.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${r}style.css?${stamp}"></head>
<body data-root="${r}"${PREVIEW ? ' data-preview' : ''}><a class="skip" href="#main">Skip to content</a><canvas id="world" aria-hidden="true"></canvas>
<header><div class="bar"><a class="logo" href="${r || './'}">${P.mark}Uga Studios</a><button id="burger" aria-label="Menu" aria-expanded="false"><i></i><i></i></button><nav aria-label="Main">${P.nav.map(([t, h]) => `<a href="${h[0] === '#' && !path ? h : (r || './') + h}"${path === h ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<a class="btn" href="${/^films|404/.test(path) ? r + '#contact' : '#contact'}">Contact</a></nav></div></header>
<main id="main">${body(r)}</main>${P.footer(r)}<script type="module" src="${r}site.js?${stamp}"></script></body></html>`);
};
for (const [path, ...rest] of pages) { await mkdir(join(OUT, path), { recursive: true }); await writeFile(join(OUT, path, 'index.html'), page(path, ...rest)); }
await writeFile(OUT + '/404.html', page('404', 'Page not found | Uga Studios', about, P.lost, 'k-sky'));
await writeFile(OUT + '/.nojekyll', ''); if (cfg.domain) await writeFile(OUT + '/CNAME', cfg.domain + '\n');
await writeFile(OUT + '/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${cfg.url}/sitemap.xml\n`);
await writeFile(OUT + '/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(([p]) => `<url><loc>${cfg.url}/${p}</loc></url>`).join('')}</urlset>`);
console.log(`${pages.length} pages in ${OUT}/`);

if (process.argv.includes('--serve')) {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' };
  http.createServer(async (q, a) => { let p = normalize(decodeURIComponent(q.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html'; try { const b = await readFile(join(OUT, p)); a.writeHead(200, { 'content-type': types[extname(p)] || 'text/plain' }).end(b); } catch { a.writeHead(404, { 'content-type': 'text/html' }).end(await readFile(OUT + '/404.html')); } }).listen(4321, () => console.log('http://localhost:4321'));
}
