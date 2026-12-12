import type { APIRoute } from 'astro';
import { getAllPosts } from '~/lib/posts';
import { allRoutePaths } from '~/lib/routes';
import { HUB } from '~/lib/taxonomy';

export const GET: APIRoute = () => {
  const posts = new Map(getAllPosts().map((p) => [p.slug, p]));
  const entry = (path: string, freq: string, priority: number, lastmod?: string) =>
    `<url>\n<loc>${HUB.url}${path}</loc>\n${lastmod ? `<lastmod>${lastmod}</lastmod>\n` : ''}<changefreq>${freq}</changefreq>\n<priority>${priority}</priority>\n</url>`;
  const urls = [entry('', 'weekly', 1)];
  for (const path of allRoutePaths().filter((p) => !p.includes('page'))) {
    const post = path.length === 1 && path[0] ? posts.get(path[0]) : undefined;
    urls.push(
      post
        ? entry(`${path.join('/')}/`, 'monthly', post.type === 'pillar' ? 0.9 : 0.7, post.updated)
        : entry(`${path.join('/')}/`, 'weekly', 0.6),
    );
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
