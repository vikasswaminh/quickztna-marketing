import { existsSync, readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';

// Sitemap lastmod: the date in the page's own frontmatter (updatedAt, else publishedAt).
// Pages that are not Markdown carry no lastmod.
function lastmod(url) {
  const path = new URL(url).pathname.replace(/\/$/, '');
  const file = [`src/content${path}.md`, `src/content${path}/index.md`].find((f) => existsSync(f));
  if (!file) return undefined;
  const text = readFileSync(file, 'utf8');
  const date = /^updatedAt: *(\S+)/m.exec(text) ?? /^publishedAt: *(\S+)/m.exec(text);
  return date ? new Date(date[1]).toISOString() : undefined;
}

export default defineConfig({
  site: 'https://www.quickztna.com',
  trailingSlash: 'always',
  integrations: [
    tailwind({ applyBaseStyles: false }),
    sitemap({
      filter: (page) => !page.includes('/og/'),
      serialize: (item) => ({ ...item, lastmod: lastmod(item.url) }),
    }),
  ],
});
