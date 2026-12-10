import { createLlmsTxtHandler } from '@chirag127/seo';
import { getAllPosts } from '@/lib/posts';
import { CATEGORIES, HUB } from '@/lib/taxonomy';

export const dynamic = 'force-static';

const posts = getAllPosts();

export const GET = createLlmsTxtHandler({
  name: HUB.name,
  tagline: HUB.tagline,
  siteUrl: HUB.url,
  intro: [
    'Evergreen, India-first guides. No sponsored posts and no affiliate links. Each post lists its sources.',
  ],
  sections: CATEGORIES.map((category) => ({
    heading: category.name,
    entries: posts
      .filter((post) => post.category === category.slug)
      .map((post) => ({ label: post.title, href: `${post.slug}/`, summary: post.tldr })),
  })),
});
