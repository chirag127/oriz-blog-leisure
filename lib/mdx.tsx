// Compiles post MDX at build time (server only). No MDX runtime ships to the browser.
import { evaluate } from '@mdx-js/mdx';
import { remarkMdxMermaid } from 'fumadocs-core/mdx-plugins/remark-mdx-mermaid';
import type { TOCItemType } from 'fumadocs-core/toc';
import type { MDXContent } from 'mdx/types';
import * as runtime from 'react/jsx-runtime';
import remarkGfm from 'remark-gfm';
import type { GlossaryEntry } from './glossary';
import { rehypeGlossary, rehypeHeadings } from './rehype';

export interface CompiledMdx {
  readonly Content: MDXContent;
  readonly toc: TOCItemType[];
}

export async function compilePostMdx(
  source: string,
  glossary: readonly GlossaryEntry[],
): Promise<CompiledMdx> {
  const toc: TOCItemType[] = [];
  const mod = await evaluate(source, {
    Fragment: runtime.Fragment,
    jsx: runtime.jsx,
    jsxs: runtime.jsxs,
    development: false,
    remarkPlugins: [remarkGfm, remarkMdxMermaid],
    rehypePlugins: [rehypeHeadings(toc), rehypeGlossary(glossary)],
  });
  return { Content: mod.default, toc };
}
