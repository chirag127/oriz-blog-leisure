import { HUB } from './taxonomy';

/** The 16 oriz.in blog hubs. A `/blog/<hub>/...` link points at a sibling hub Worker. */
export const HUB_SLUGS: readonly string[] = [
  'invest',
  'tax',
  'banking',
  'careers',
  'business',
  'tech',
  'ai',
  'gov',
  'learn',
  'health',
  'family',
  'home',
  'food',
  'travel',
  'style',
  'leisure',
];

export interface ResolvedHref {
  readonly href: string;
  /** True when the link leaves oriz.in. */
  readonly external: boolean;
}

function splitSuffix(href: string): { path: string; suffix: string } {
  const index = href.search(/[?#]/);
  return index === -1
    ? { path: href, suffix: '' }
    : { path: href.slice(0, index), suffix: href.slice(index) };
}

/**
 * Maps a link written in post content to the URL it should have on this hub.
 *
 * - `/blog/<slug>/` for a post in this hub becomes `/blog/leisure/<slug>/` (flat post URL under this Worker).
 * - `/blog/leisure/...` stays as written.
 * - Any other root path (`/blog/tax/`, `/money/inflation/`) becomes an absolute `https://oriz.in` URL, so it
 *   still works on the workers.dev preview, where only this hub is served.
 * - Full URLs, hashes and relative links are left alone.
 */
export function resolveContentHref(href: string, knownSlugs: ReadonlySet<string>): ResolvedHref {
  const trimmed = href.trim();
  if (trimmed === '' || trimmed.startsWith('#') || /^(?:mailto|tel):/i.test(trimmed)) {
    return { href: trimmed, external: false };
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed) || trimmed.startsWith('//')) {
    const external = !/^https?:\/\/(?:www\.)?oriz\.in(?:[/?#]|$)/i.test(trimmed);
    return { href: trimmed, external };
  }
  if (!trimmed.startsWith('/')) {
    return { href: trimmed, external: false };
  }

  const { path, suffix } = splitSuffix(trimmed);
  if (path === HUB.basePath || path.startsWith(`${HUB.basePath}/`)) {
    return { href: trimmed, external: false };
  }

  const blog = /^\/blog\/([^/]+)\/?$/.exec(path);
  if (blog?.[1] && knownSlugs.has(blog[1]) && !HUB_SLUGS.includes(blog[1])) {
    return { href: `${HUB.basePath}/${blog[1]}/${suffix}`, external: false };
  }
  return { href: `${HUB.origin}${path}${suffix}`, external: false };
}

/**
 * Returns `/blog/<slug>/` links in post bodies that are neither a sibling hub nor a post in this hub.
 * These would 404 until the target post exists, so the build prints them.
 */
export function findUnresolvedPostLinks(markdown: string, knownSlugs: ReadonlySet<string>): string[] {
  const missing = new Set<string>();
  for (const match of markdown.matchAll(/\]\((\/blog\/[^)\s]+)\)/g)) {
    const href = match[1];
    if (!href) continue;
    const blog = /^\/blog\/([^/?#]+)\/?(?:[?#].*)?$/.exec(href);
    const segment = blog?.[1];
    if (segment && !knownSlugs.has(segment) && !HUB_SLUGS.includes(segment)) missing.add(href);
  }
  return [...missing].sort();
}
