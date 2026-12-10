import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import type { FaqItem } from '@chirag127/seo';
import type { TOCItemType } from 'fumadocs-core/toc';
import GithubSlugger from 'github-slugger';
import matter from 'gray-matter';
import { extractPostGlossary, type GlossaryEntry, mergeGlossary } from './glossary';
import { getCategory, getSubcategory, HUB } from './taxonomy';

export type PostType = 'pillar' | 'supporting';

export interface PostFrontmatter {
  readonly title: string;
  readonly description: string;
  readonly slug: string;
  readonly hub: string;
  readonly category: string;
  readonly subcategory: string;
  readonly tags: readonly string[];
  readonly type: PostType;
  readonly tldr: string;
  readonly author: string;
  readonly published: string;
  readonly updated: string;
  readonly lastChecked: string;
  readonly ymyl: boolean;
  readonly sensitive: boolean;
  readonly sources: readonly string[];
}

export interface PostSummary extends PostFrontmatter {
  readonly filePath: string;
  readonly wordCount: number;
  readonly readingMinutes: number;
}

export interface PostRecord extends PostSummary {
  readonly body: string;
  readonly toc: readonly TOCItemType[];
  readonly faqs: readonly FaqItem[];
  readonly glossary: readonly GlossaryEntry[];
  readonly postGlossary: readonly GlossaryEntry[];
  readonly related: readonly PostSummary[];
}

export const POSTS_PER_PAGE = 12;

const CONTENT_DIR = resolve(process.cwd(), 'content');

function normalizeDate(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === 'string') return value.trim().slice(0, 10);
  return '2026-12-11';
}

function asString(value: unknown, field: string, file: string): string {
  if (typeof value === 'string' && value.trim().length > 0) return value.trim();
  throw new Error(`Invalid frontmatter "${field}" in ${file}`);
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .map((s) => s.trim());
}

function walkMdx(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkMdx(full));
    } else if (entry.name.endsWith('.mdx') || entry.name.endsWith('.md')) {
      files.push(full);
    }
  }
  return files.sort();
}

export function countProseWords(markdown: string): number {
  const cleaned = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<Chart[\s\S]*?\/>/g, ' ')
    .replace(/<ToolLink[\s\S]*?\/>/g, ' ')
    .replace(/<\/?[A-Z][A-Za-z0-9]*[^>]*>/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#*_`>|~]/g, ' ');
  const tokens = cleaned.trim().split(/\s+/).filter(Boolean);
  return tokens.length;
}

export function stripInlineMarkdown(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\\([\\`*_{}[\]()#+\-.!])/g, '$1')
    .trim();
}

/** Extracts h2/h3 headings with GitHub-slugger IDs (matching our rehype heading-id plugin). */
export function extractToc(markdown: string): TOCItemType[] {
  const slugger = new GithubSlugger();
  const toc: TOCItemType[] = [];
  let inFence = false;

  for (const rawLine of markdown.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.startsWith('```')) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!match) continue;
    const hashes = match[1];
    const rawTitle = match[2];
    if (!hashes || !rawTitle) continue;
    const title = stripInlineMarkdown(rawTitle);
    const id = slugger.slug(title);
    toc.push({
      title,
      url: `#${id}`,
      depth: hashes.length,
    });
  }

  return toc;
}

/**
 * Extracts FAQ items from a "## Questions people ask" / "## Frequently asked questions" / "## FAQ" section.
 * Only questions and answers that visibly appear on the page are returned for FAQPage JSON-LD.
 */
export function extractFaqs(markdown: string): FaqItem[] {
  const sectionMatch = /^##\s+(?:Questions people ask|Frequently asked questions|FAQ)\s*$/im.exec(markdown);
  if (!sectionMatch) return [];

  const after = markdown.slice(sectionMatch.index + sectionMatch[0].length);
  const nextH2 = /^##\s+/m.exec(after);
  const section = nextH2 ? after.slice(0, nextH2.index) : after;

  const faqs: FaqItem[] = [];
  const parts = section.split(/^###\s+/m).slice(1);
  for (const part of parts) {
    const lines = part.split(/\r?\n/);
    const question = stripInlineMarkdown(lines[0] ?? '');
    const answerLines = lines
      .slice(1)
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && !l.startsWith('```') && !l.startsWith('<'));
    const answer = stripInlineMarkdown(answerLines.join(' '));
    if (question && answer) {
      faqs.push({ question, answer });
    }
  }

  return faqs;
}

export function computeRelatedPosts(
  target: PostSummary,
  candidates: readonly PostSummary[],
  limit = 4,
): PostSummary[] {
  const tagSet = new Set(target.tags.map((t) => t.toLowerCase()));
  const scored = candidates
    .filter((candidate) => candidate.slug !== target.slug)
    .map((candidate) => {
      let score = 0;
      if (candidate.subcategory === target.subcategory) score += 5;
      if (candidate.category === target.category) score += 3;
      for (const tag of candidate.tags) {
        if (tagSet.has(tag.toLowerCase())) score += 2;
      }
      if (
        target.type === 'supporting' &&
        candidate.type === 'pillar' &&
        candidate.category === target.category
      ) {
        score += 3;
      }
      if (
        target.type === 'pillar' &&
        candidate.type === 'supporting' &&
        candidate.category === target.category
      ) {
        score += 2;
      }
      return { candidate, score };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.candidate.updated !== a.candidate.updated) {
        return b.candidate.updated.localeCompare(a.candidate.updated);
      }
      return a.candidate.slug.localeCompare(b.candidate.slug);
    });

  return scored.slice(0, limit).map((item) => item.candidate);
}

export interface PaginatedResult<T> {
  readonly items: readonly T[];
  readonly page: number;
  readonly totalPages: number;
  readonly totalItems: number;
}

export function paginate<T>(items: readonly T[], page: number, perPage = POSTS_PER_PAGE): PaginatedResult<T> {
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / perPage));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * perPage;
  return {
    items: items.slice(start, start + perPage),
    page: safePage,
    totalPages,
    totalItems,
  };
}

function toSummary(record: Omit<PostRecord, 'related'>): PostSummary {
  return {
    title: record.title,
    description: record.description,
    slug: record.slug,
    hub: record.hub,
    category: record.category,
    subcategory: record.subcategory,
    tags: record.tags,
    type: record.type,
    tldr: record.tldr,
    author: record.author,
    published: record.published,
    updated: record.updated,
    lastChecked: record.lastChecked,
    ymyl: record.ymyl,
    sensitive: record.sensitive,
    sources: record.sources,
    filePath: record.filePath,
    wordCount: record.wordCount,
    readingMinutes: record.readingMinutes,
  };
}

let cachedPosts: PostRecord[] | null = null;

export function clearPostsCache(): void {
  cachedPosts = null;
}

export function getAllPosts(): readonly PostRecord[] {
  if (cachedPosts) return cachedPosts;

  const files = walkMdx(CONTENT_DIR);
  const rawRecords: Omit<PostRecord, 'related'>[] = [];
  const seenSlugs = new Set<string>();

  for (const fullPath of files) {
    const rel = relative(CONTENT_DIR, fullPath).replaceAll('\\', '/');
    const source = readFileSync(fullPath, 'utf8');
    const parsed = matter(source);
    const data = parsed.data as Record<string, unknown>;

    const slug = asString(data.slug, 'slug', rel);
    if (seenSlugs.has(slug)) {
      throw new Error(`Duplicate post slug "${slug}" in ${rel}`);
    }
    seenSlugs.add(slug);

    const category = asString(data.category, 'category', rel);
    const subcategory = asString(data.subcategory, 'subcategory', rel);
    if (!getCategory(category)) {
      throw new Error(`Unknown category "${category}" in ${rel}`);
    }
    if (!getSubcategory(category, subcategory)) {
      throw new Error(`Unknown subcategory "${category}/${subcategory}" in ${rel}`);
    }

    const rawType = asString(data.type, 'type', rel);
    const type: PostType = rawType === 'pillar' ? 'pillar' : 'supporting';
    const body = parsed.content.trim();
    const wordCount = countProseWords(body);
    const readingMinutes = Math.max(1, Math.round(wordCount / 220));
    const postGlossary = extractPostGlossary(body);

    rawRecords.push({
      title: asString(data.title, 'title', rel),
      description: asString(data.description, 'description', rel),
      slug,
      hub: typeof data.hub === 'string' ? data.hub : HUB.slug,
      category,
      subcategory,
      tags: asStringArray(data.tags),
      type,
      tldr: asString(data.tldr, 'tldr', rel),
      author: typeof data.author === 'string' && data.author.trim() ? data.author.trim() : 'Chirag Singhal',
      published: normalizeDate(data.published),
      updated: normalizeDate(data.updated),
      lastChecked: normalizeDate(data.lastChecked ?? data.updated),
      ymyl: Boolean(data.ymyl),
      sensitive: Boolean(data.sensitive),
      sources: asStringArray(data.sources),
      filePath: rel,
      wordCount,
      readingMinutes,
      body,
      toc: extractToc(body),
      faqs: extractFaqs(body),
      postGlossary,
      glossary: mergeGlossary(postGlossary),
    });
  }

  // Pillars first within the same updated date, then newest updated, then alphabetical slug.
  rawRecords.sort((a, b) => {
    if (b.updated !== a.updated) return b.updated.localeCompare(a.updated);
    if (a.type !== b.type) return a.type === 'pillar' ? -1 : 1;
    return a.slug.localeCompare(b.slug);
  });

  const summaries = rawRecords.map(toSummary);
  cachedPosts = rawRecords.map((record, index) => ({
    ...record,
    related: computeRelatedPosts(summaries[index] as PostSummary, summaries, 4),
  }));

  return cachedPosts;
}

export function getPostBySlug(slug: string): PostRecord | undefined {
  return getAllPosts().find((post) => post.slug === slug);
}

export function getKnownSlugs(): Set<string> {
  return new Set(getAllPosts().map((post) => post.slug));
}

export function getPostsByCategory(categorySlug: string): PostRecord[] {
  return getAllPosts()
    .filter((post) => post.category === categorySlug)
    .sort((a, b) => {
      if (a.type !== b.type) return a.type === 'pillar' ? -1 : 1;
      if (b.updated !== a.updated) return b.updated.localeCompare(a.updated);
      return a.slug.localeCompare(b.slug);
    });
}

export function getPostsBySubcategory(categorySlug: string, subSlug: string): PostRecord[] {
  return getPostsByCategory(categorySlug).filter((post) => post.subcategory === subSlug);
}

export function getCategoryCounts(): Map<string, number> {
  const counts = new Map<string, number>();
  for (const post of getAllPosts()) {
    counts.set(post.category, (counts.get(post.category) ?? 0) + 1);
  }
  return counts;
}

export function getSubcategoryCounts(): Map<string, number> {
  const counts = new Map<string, number>();
  for (const post of getAllPosts()) {
    const key = `${post.category}/${post.subcategory}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}
