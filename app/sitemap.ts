import { buildSitemap } from '@chirag127/seo';
import type { MetadataRoute } from 'next';
import { getAllPosts } from '@/lib/posts';
import { allRoutePaths } from '@/lib/routes';
import { HUB } from '@/lib/taxonomy';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = new Map(getAllPosts().map((post) => [post.slug, post]));
  const pages = allRoutePaths()
    .filter((path) => !path.includes('page'))
    .map((path) => {
      const post = path.length === 1 && path[0] ? posts.get(path[0]) : undefined;
      return {
        path: `${path.join('/')}/`,
        lastModified: post?.updated,
        changeFrequency: post ? ('monthly' as const) : ('weekly' as const),
        priority: post ? (post.type === 'pillar' ? 0.9 : 0.7) : 0.6,
      };
    });
  return buildSitemap([{ path: '', priority: 1, changeFrequency: 'weekly' }, ...pages], { baseUrl: HUB.url });
}
