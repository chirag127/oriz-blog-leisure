// Build-time rehype plugins: heading IDs plus a table of contents, and glossary popovers.
// Everything here runs during `next build`; the browser gets plain HTML and CSS.
import type { TOCItemType } from 'fumadocs-core/toc';
import GithubSlugger from 'github-slugger';
import type { GlossaryEntry } from './glossary';

/** The subset of hast and MDX JSX nodes these plugins touch. */
export interface HNode {
  type: string;
  value?: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HNode[];
}

export function hastText(node: HNode): string {
  if (node.type === 'text') return node.value ?? '';
  return (node.children ?? []).map(hastText).join('');
}

/** Gives every heading a GitHub-style ID and collects h2/h3 into `toc`. */
export function rehypeHeadings(toc: TOCItemType[]) {
  return () => (tree: HNode) => {
    const slugger = new GithubSlugger();
    const walk = (node: HNode): void => {
      for (const child of node.children ?? []) {
        if (child.type !== 'element') {
          if (child.children) walk(child);
          continue;
        }
        const level = /^h([1-6])$/.exec(child.tagName ?? '');
        if (level) {
          const depth = Number(level[1]);
          const title = hastText(child).replace(/\s+/g, ' ').trim();
          const id = slugger.slug(title);
          child.properties = { ...child.properties, id };
          if (depth === 2 || depth === 3) toc.push({ title, url: `#${id}`, depth });
          continue;
        }
        walk(child);
      }
    };
    walk(tree);
  };
}

const SKIP_TAGS = new Set([
  'a',
  'code',
  'pre',
  'kbd',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'table',
  'figure',
  'figcaption',
  'svg',
  'button',
  'script',
  'style',
]);
const BLOCK_TAGS = new Set(['p', 'li']);

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Acronyms (OTT, DTH, FIDE) match case-sensitively; words and phrases match in any case. */
export function glossaryRegExp(term: string): RegExp {
  const acronym = /^[A-Z0-9][A-Z0-9&./+-]*$/.test(term);
  return new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(term)}(?![\\p{L}\\p{N}])`, acronym ? 'u' : 'iu');
}

function termId(term: string, index: number): string {
  const slug = term
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `term-${slug || 'x'}-${index}`;
}

function termNode(label: string, entry: GlossaryEntry, id: string): HNode {
  return {
    type: 'element',
    tagName: 'span',
    properties: { className: ['oz-term'], tabIndex: 0, ariaDescribedBy: id, dataGlossaryTerm: entry.term },
    children: [
      { type: 'text', value: label },
      {
        type: 'element',
        tagName: 'span',
        properties: { id, role: 'tooltip', className: ['oz-term-pop'], dataPagefindIgnore: 'all' },
        children: [
          {
            type: 'element',
            tagName: 'strong',
            properties: {},
            children: [{ type: 'text', value: entry.term }],
          },
          { type: 'text', value: `: ${entry.definition}` },
        ],
      },
    ],
  };
}

/**
 * Marks the first use of each glossary term in body paragraphs and list items with a CSS popover
 * (hover or keyboard focus shows the definition). Headings, links, code and tables are left alone.
 */
export function rehypeGlossary(entries: readonly GlossaryEntry[], maxTerms = 30) {
  return () => (tree: HNode) => {
    const pending = entries.map((entry) => ({ entry, re: glossaryRegExp(entry.term) }));
    let marked = 0;

    const split = (text: string): HNode[] | null => {
      const out: HNode[] = [];
      let rest = text;
      let changed = false;
      while (rest.length > 0 && marked < maxTerms && pending.length > 0) {
        let best: { index: number; length: number; slot: number } | null = null;
        for (let slot = 0; slot < pending.length; slot++) {
          const match = pending[slot]?.re.exec(rest);
          if (match && (best === null || match.index < best.index)) {
            best = { index: match.index, length: match[0].length, slot };
          }
        }
        if (!best) break;
        const [found] = pending.splice(best.slot, 1);
        if (!found) break;
        if (best.index > 0) out.push({ type: 'text', value: rest.slice(0, best.index) });
        out.push(
          termNode(
            rest.slice(best.index, best.index + best.length),
            found.entry,
            termId(found.entry.term, marked),
          ),
        );
        rest = rest.slice(best.index + best.length);
        marked += 1;
        changed = true;
      }
      if (!changed) return null;
      if (rest) out.push({ type: 'text', value: rest });
      return out;
    };

    const walk = (node: HNode, inBlock: boolean): void => {
      const children = node.children;
      if (!children) return;
      for (let i = 0; i < children.length; i++) {
        const child = children[i];
        if (!child) continue;
        if (child.type === 'text') {
          if (!inBlock || marked >= maxTerms) continue;
          const parts = split(child.value ?? '');
          if (parts) {
            children.splice(i, 1, ...parts);
            i += parts.length - 1;
          }
          continue;
        }
        if (child.type === 'element') {
          if (SKIP_TAGS.has(child.tagName ?? '')) continue;
          walk(child, inBlock || BLOCK_TAGS.has(child.tagName ?? ''));
          continue;
        }
        if (child.children) walk(child, inBlock);
      }
    };

    walk(tree, false);
  };
}
