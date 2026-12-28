// Run from the site directory with the full public URL, including a trailing slash for directories.
import { readFileSync, writeFileSync } from 'node:fs';

const page = new URL(process.argv[2]);
if (!['http:', 'https:'].includes(page.protocol) || page.username || page.password || page.search || page.hash) {
  throw new Error('Use the public HTTP or HTTPS page URL without credentials, query or fragment.');
}
if (!page.pathname.endsWith('/') && !page.pathname.endsWith('.html')) page.pathname += '/';
const escape = value => value.href.replaceAll('&', '&amp;');
const url = escape(page);
const image = escape(new URL('og-image.png', page));
const block = /<!-- public URLs -->[\s\S]*?<!-- end public URLs -->/;
const html = readFileSync('index.html', 'utf8').replace(
  /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/,
  (_, start, data, end) => {
    const program = JSON.parse(data);
    program.url = page.href;
    program.image = new URL("og-image.png", page).href;
    return start + '\n' + JSON.stringify(program, null, 2) + '\n' + end;
  }
);
if (!block.test(html)) throw new Error('Missing public URL markers in index.html');
writeFileSync('index.html', html.replace(block, () => `<!-- public URLs -->
<link rel="canonical" href="${url}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta name="twitter:image" content="${image}">
<!-- end public URLs -->`));
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${url}</loc></url>
</urlset>
`);
const robots = readFileSync('robots.txt', 'utf8').replace(/^Sitemap: .*$/gm, '').trimEnd();
writeFileSync('robots.txt', robots + '\nSitemap: ' + escape(new URL('sitemap.xml', page)) + '\n');
