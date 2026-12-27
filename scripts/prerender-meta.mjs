import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = 'https://abdullah-humeid-recitations.vercel.app';
const DIST_DIR = path.resolve('dist');
const BASE_HTML_PATH = path.join(DIST_DIR, 'index.html');

const ROUTES = [
  {
    route: 'surahs',
    url: `${SITE_URL}/surahs`,
    title: 'All 114 Surahs — Sheikh Abdullah Humeid Quran Recitations',
    description:
      'Browse and search all 114 Surahs recited by Sheikh Abdullah Humeid with Arabic and English names, Makki and Madani filters, durations, and clear notes for partial recitations.',
  },
  {
    route: 'juz',
    url: `${SITE_URL}/juz`,
    title: 'Browse 30 Juz — Sheikh Abdullah Humeid Quran Recitations',
    description:
      'Listen sequentially through all 30 Juz of the Quran recited by Sheikh Abdullah Humeid. Every Juz groups its Surahs in order with Arabic and English names.',
  },
  {
    route: 'about',
    url: `${SITE_URL}/about`,
    title: 'About — Abdullah Humeid Quran Recitations',
    description:
      'Learn about this independent, unofficial listening space for Sheikh Abdullah Humeid Quran recitations, keyboard shortcuts, and how to share feedback.',
  },
];

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function replaceMetaContent(html, attr, key, content) {
  const re = new RegExp(`(<meta[^>]*${attr}="${key}"[^>]*content=")([^"]*)("[^>]*>)`, 'i');
  return html.replace(re, `$1${escapeHtml(content)}$3`);
}

if (!fs.existsSync(BASE_HTML_PATH)) {
  console.error('dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const baseHtml = fs.readFileSync(BASE_HTML_PATH, 'utf8');

for (const item of ROUTES) {
  let html = baseHtml;
  html = html.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(item.title)}</title>`);
  html = replaceMetaContent(html, 'name', 'description', item.description);
  html = html.replace(
    /(<link[^>]*rel="canonical"[^>]*href=")([^"]*)("[^>]*>)/i,
    `$1${item.url}$3`
  );
  html = replaceMetaContent(html, 'property', 'og:title', item.title);
  html = replaceMetaContent(html, 'property', 'og:description', item.description);
  html = replaceMetaContent(html, 'property', 'og:url', item.url);
  html = replaceMetaContent(html, 'name', 'twitter:title', item.title);
  html = replaceMetaContent(html, 'name', 'twitter:description', item.description);

  // Update WebPage JSON-LD URL, name, and description for this static route
  html = html.replace(
    /("@id":\s*"https:\/\/abdullah-humeid-recitations\.vercel\.app\/#webpage",\s*"url":\s*")[^"]+(",\s*"name":\s*")[^"]+(",\s*"description":\s*")[^"]+(")/,
    `"@id": "${item.url}#webpage",\n          "url": "${item.url}",\n          "name": "${item.title}",\n          "description": "${item.description}"`
  );

  const outDir = path.join(DIST_DIR, item.route);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
  console.log(`Generated ${path.relative(process.cwd(), path.join(outDir, 'index.html'))}`);
}
