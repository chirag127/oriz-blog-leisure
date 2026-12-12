// Compiles post MDX to static HTML at build time. No MDX runtime ships to the browser.
import { evaluate } from '@mdx-js/mdx';
import { createElement } from 'react';
import * as runtime from 'react/jsx-runtime';
import { renderToStaticMarkup } from 'react-dom/server';
import remarkGfm from 'remark-gfm';
import type { GlossaryEntry } from './glossary';
import { MDX_COMPONENTS } from './mdx-components';
import { rehypeGlossary, rehypeHeadings } from './rehype';
import type { TocItem } from './types';

export interface CompiledMdx {
  readonly html: string;
  readonly toc: TocItem[];
}

interface MdNode {
  type: string;
  lang?: string | null;
  value?: string;
  name?: string;
  attributes?: unknown[];
  children?: MdNode[];
}

/** Turns ```mermaid fences into `<Mermaid chart="..." />`, which renders the source and draws it in the browser. */
export function remarkMermaid() {
  return (tree: MdNode) => {
    const walk = (node: MdNode): void => {
      for (const child of node.children ?? []) {
        if (child.type === 'code' && child.lang === 'mermaid') {
          const chart = child.value ?? '';
          child.type = 'mdxJsxFlowElement';
          child.name = 'Mermaid';
          child.attributes = [{ type: 'mdxJsxAttribute', name: 'chart', value: chart }];
          child.children = [];
          child.lang = undefined;
          child.value = undefined;
        } else if (child.children) {
          walk(child);
        }
      }
    };
    walk(tree);
  };
}

export async function compilePostMdx(
  source: string,
  glossary: readonly GlossaryEntry[],
): Promise<CompiledMdx> {
  const toc: TocItem[] = [];
  const mod = await evaluate(source, {
    Fragment: runtime.Fragment,
    jsx: runtime.jsx,
    jsxs: runtime.jsxs,
    development: false,
    remarkPlugins: [remarkGfm, remarkMermaid],
    rehypePlugins: [rehypeHeadings(toc), rehypeGlossary(glossary)],
  });
  const html = renderToStaticMarkup(createElement(mod.default, { components: MDX_COMPONENTS }));
  return { html, toc };
}
