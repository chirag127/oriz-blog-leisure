import type { APIRoute } from 'astro';
import { getAllPosts } from '~/lib/posts';
import { CATEGORIES, HUB } from '~/lib/taxonomy';

export const GET: APIRoute = () => {
  const posts = getAllPosts();
  const lines = [
    `# ${HUB.name}`,
    '',
    `> ${HUB.tagline}`,
    '',
    'Evergreen, India-first guides. No sponsored posts and no affiliate links. Each post lists its sources.',
  ];
  for (const category of CATEGORIES) {
    const entries = posts.filter((p) => p.category === category.slug);
    if (entries.length === 0) continue;
    lines.push('', `## ${category.name}`, '');
    for (const p of entries) lines.push(`- [${p.title}](${HUB.url}${p.slug}/): ${p.tldr}`);
  }
  return new Response(`${lines.join('\n')}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
