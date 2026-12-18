// Tiny static site builder — no dependencies.
// Each file in src/pages/ starts with a settings block:
//   <!--
//   title: Page title
//   nav: key of the nav item to highlight
//   header: overlay | solid
//   description: text for search engines
//   status: hidden (optional: keeps the file but does not publish the page)
//   -->
// The page body is wrapped in src/partials/layout.html and written to dist/.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync, cpSync } from 'node:fs';
import { join } from 'node:path';

const NAV = [
  { key: 'home', label: 'Home', href: '/' },
  { key: 'about', label: 'About Us', href: '/purpose' },
  { key: 'connect', label: 'Connect', href: '/connect' },
  { key: 'services', label: 'Services', href: '/services' },
  { key: 'program', label: 'Founder Program', href: '/founder-program' },
  { key: 'consulting', label: 'Consulting', href: '/consulting' },
  { key: 'events', label: 'Events', href: '/events' },
];

const read = (p) => readFileSync(p, 'utf8');
const layout = read('src/partials/layout.html');
const header = read('src/partials/header.html');
const footer = read('src/partials/footer.html');

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });
cpSync('public', 'dist', { recursive: true });

for (const file of readdirSync('src/pages').filter((f) => f.endsWith('.html'))) {
  const raw = read(join('src/pages', file));
  const m = raw.match(/^\s*<!--([\s\S]*?)-->/);
  const meta = {};
  if (m) for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  if (meta.status === 'hidden') { console.log('hidden', file); continue; }
  const body = m ? raw.slice(m[0].length) : raw;
  const nav = NAV.map((n) =>
    `<li><a href="${n.href}"${n.key === meta.nav ? ' class="is-active" aria-current="page"' : ''}>${n.label}</a></li>`
  ).join('\n          ');
  const slug = file.replace(/\.html$/, '');
  const html = layout
    .replaceAll('{{title}}', meta.title || 'SIN.')
    .replaceAll('{{description}}', meta.description || '')
    .replaceAll('{{path}}', slug === 'index' ? '' : slug)
    .replaceAll('{{headerMode}}', meta.header || 'solid')
    .replace('{{header}}', header.replace('{{nav}}', nav))
    .replace('{{footer}}', footer)
    .replace('{{content}}', body);
  writeFileSync(join('dist', file), html);
  console.log('built', file);
}
