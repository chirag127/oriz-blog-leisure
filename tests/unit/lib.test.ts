import { describe, expect, it } from 'vitest';
import { extractPostGlossary, mergeGlossary } from '@/lib/glossary';
import { findUnresolvedPostLinks, resolveContentHref } from '@/lib/links';
import {
  computeRelatedPosts,
  extractFaqs,
  extractToc,
  getAllPosts,
  type PostSummary,
  paginate,
} from '@/lib/posts';
import { type HNode, rehypeGlossary, rehypeHeadings } from '@/lib/rehype';
import { allRoutePaths, resolveRoute } from '@/lib/routes';
import { CATEGORIES, getSubcategory } from '@/lib/taxonomy';

const known = new Set(['chess-in-india-guide', 'ott-streaming-india-guide']);

describe('resolveContentHref', () => {
  it('maps a flat post link in this hub under the base path', () => {
    expect(resolveContentHref('/blog/chess-in-india-guide/', known).href).toBe(
      '/blog/leisure/chess-in-india-guide/',
    );
  });
  it('keeps hash fragments on post links', () => {
    expect(resolveContentHref('/blog/chess-in-india-guide/#titles', known).href).toBe(
      '/blog/leisure/chess-in-india-guide/#titles',
    );
  });
  it('sends sibling hubs and other oriz.in paths to the absolute origin', () => {
    expect(resolveContentHref('/blog/tax/', known).href).toBe('https://oriz.in/blog/tax/');
    expect(resolveContentHref('/money/inflation/', known).href).toBe('https://oriz.in/money/inflation/');
  });
  it('marks third-party links external and oriz.in links internal', () => {
    expect(resolveContentHref('https://www.fide.com/', known).external).toBe(true);
    expect(resolveContentHref('https://oriz.in/tools/', known).external).toBe(false);
  });
  it('lists unresolved post links but not sibling hubs', () => {
    const md = '[a](/blog/missing-post/) [b](/blog/tax/) [c](/blog/chess-in-india-guide/)';
    expect(findUnresolvedPostLinks(md, known)).toEqual(['/blog/missing-post/']);
  });
});

describe('content extraction', () => {
  const md = [
    '## In short',
    'text',
    '## Words you will see on this page',
    '| Term | What it means |',
    '| --- | --- |',
    '| **OTT** | Over the top video. |',
    '## Questions people ask',
    '### Is a 4K plan worth it?',
    'Only on a large **4K TV**.',
    '```mermaid',
    '## not a heading',
    '```',
    '## Sources',
  ].join('\n');

  it('builds a TOC that skips code fences', () => {
    const toc = extractToc(md);
    expect(toc.map((t) => t.url)).toEqual([
      '#in-short',
      '#words-you-will-see-on-this-page',
      '#questions-people-ask',
      '#is-a-4k-plan-worth-it',
      '#sources',
    ]);
    expect(toc[3]?.depth).toBe(3);
  });
  it('extracts visible FAQs as plain text', () => {
    expect(extractFaqs(md)).toEqual([
      { question: 'Is a 4K plan worth it?', answer: 'Only on a large 4K TV.' },
    ]);
  });
  it('reads a post glossary table and lets it override defaults', () => {
    const entries = extractPostGlossary(md);
    expect(entries).toEqual([{ term: 'OTT', definition: 'Over the top video.' }]);
    expect(mergeGlossary(entries).find((e) => e.term === 'OTT')?.definition).toBe('Over the top video.');
  });
});

describe('rehype plugins', () => {
  it('adds heading ids and collects the TOC', () => {
    const toc: { url: string; depth: number }[] = [];
    const tree: HNode = {
      type: 'root',
      children: [
        { type: 'element', tagName: 'h2', properties: {}, children: [{ type: 'text', value: 'In short' }] },
      ],
    };
    rehypeHeadings(toc as never)()(tree);
    expect(tree.children?.[0]?.properties?.id).toBe('in-short');
    expect(toc).toEqual([{ title: 'In short', url: '#in-short', depth: 2 }]);
  });
  it('marks only the first use of a term, never inside links', () => {
    const tree: HNode = {
      type: 'root',
      children: [
        {
          type: 'element',
          tagName: 'p',
          children: [
            { type: 'element', tagName: 'a', children: [{ type: 'text', value: 'OTT link' }] },
            { type: 'text', value: 'OTT plans and more OTT.' },
          ],
        },
      ],
    };
    rehypeGlossary([{ term: 'OTT', definition: 'Over the top.' }])()(tree);
    const p = tree.children?.[0];
    expect(p?.children?.[0]?.tagName).toBe('a');
    expect(p?.children?.[1]?.tagName).toBe('span');
    expect(p?.children?.[2]).toEqual({ type: 'text', value: ' plans and more OTT.' });
  });
  it('does not match acronyms inside other words', () => {
    const tree: HNode = {
      type: 'root',
      children: [{ type: 'element', tagName: 'p', children: [{ type: 'text', value: 'BOTTLE' }] }],
    };
    rehypeGlossary([{ term: 'OTT', definition: 'x' }])()(tree);
    expect(tree.children?.[0]?.children).toEqual([{ type: 'text', value: 'BOTTLE' }]);
  });
});

describe('related posts and pagination', () => {
  const base = { tags: [], updated: '2026-12-11', type: 'supporting' } as unknown as PostSummary;
  const make = (slug: string, category: string, subcategory: string, extra: Partial<PostSummary> = {}) =>
    ({ ...base, slug, category, subcategory, ...extra }) as PostSummary;

  it('prefers the same subcategory, then the pillar of the category', () => {
    const target = make('a', 'music', 'learning-instruments');
    const related = computeRelatedPosts(target, [
      target,
      make('other', 'crafts', 'pottery-and-clay'),
      make('pillar', 'music', 'music-theory', { type: 'pillar' }),
      make('same-sub', 'music', 'learning-instruments'),
    ]);
    expect(related.map((p) => p.slug)).toEqual(['same-sub', 'pillar', 'other']);
  });
  it('clamps pages', () => {
    const result = paginate([1, 2, 3, 4, 5], 9, 2);
    expect(result.page).toBe(3);
    expect(result.items).toEqual([5]);
    expect(result.totalPages).toBe(3);
  });
});

describe('real content', () => {
  const posts = getAllPosts();

  it('loads posts with valid taxonomy and unique slugs', () => {
    expect(posts.length).toBeGreaterThan(0);
    expect(new Set(posts.map((p) => p.slug)).size).toBe(posts.length);
    for (const post of posts) expect(getSubcategory(post.category, post.subcategory)).toBeDefined();
  });
  it('keeps the sensitive suicide post flagged so ads stay off', () => {
    const post = posts.find((p) => p.slug === 'suicide-in-films-and-series-watch-safely');
    expect(post?.sensitive).toBe(true);
  });
  it('resolves every generated route and rejects unknown ones', () => {
    for (const path of allRoutePaths()) expect(resolveRoute(path)).not.toBeNull();
    expect(resolveRoute(['no-such-post'])).toBeNull();
    expect(resolveRoute(['music', 'page', '1'])).toBeNull();
    expect(resolveRoute([CATEGORIES[0]?.slug ?? '', 'not-a-sub'])).toBeNull();
  });
  it('post slugs never collide with category slugs or "page"', () => {
    const reserved = new Set([...CATEGORIES.map((c) => c.slug), 'page']);
    for (const post of posts) expect(reserved.has(post.slug)).toBe(false);
  });
});
