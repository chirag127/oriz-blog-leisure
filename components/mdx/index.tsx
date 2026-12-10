// Server-side MDX component map for posts.
import { Callout as FdCallout } from 'fumadocs-ui/components/callout';
import type { MDXComponents } from 'mdx/types';
import Link from 'next/link';
import type { AnchorHTMLAttributes, HTMLAttributes, ReactNode, TableHTMLAttributes } from 'react';
import { resolveContentHref } from '@/lib/links';
import { getKnownSlugs } from '@/lib/posts';
import { HUB } from '@/lib/taxonomy';
import { Chart } from './Chart';
import { Mermaid } from './Mermaid';

type CalloutKind = 'note' | 'info' | 'tip' | 'warning' | 'warn' | 'error' | 'success' | 'idea';

const CALLOUT_TYPES: Record<CalloutKind, 'info' | 'warning' | 'error' | 'success' | 'idea'> = {
  note: 'info',
  info: 'info',
  tip: 'idea',
  idea: 'idea',
  warning: 'warning',
  warn: 'warning',
  error: 'error',
  success: 'success',
};

export function Callout({
  type = 'note',
  title,
  children,
}: {
  readonly type?: CalloutKind;
  readonly title?: string;
  readonly children?: ReactNode;
}) {
  return (
    <FdCallout type={CALLOUT_TYPES[type] ?? 'info'} title={title}>
      {children}
    </FdCallout>
  );
}

/** Tool paths on oriz.in for `<ToolLink app tool />`. Unknown pairs fall back to `/<app>/<tool>/`. */
const TOOL_PATHS: Record<string, string> = {
  'money/inflation': '/money/inflation/',
  'cards/compare': '/cards/compare/',
  'design/contrast': '/design/contrast/',
  'images/compress': '/images/compress/',
};

export function toolHref(app: string, tool: string): string {
  return `${HUB.origin}${TOOL_PATHS[`${app}/${tool}`] ?? `/${app}/${tool}/`}`;
}

export function ToolLink({
  app,
  tool,
  label,
}: {
  readonly app: string;
  readonly tool: string;
  readonly label: string;
}) {
  return (
    <a
      href={toolHref(app, tool)}
      className="not-prose my-4 flex items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 text-sm font-medium text-card-foreground transition-colors hover:border-foreground/30 hover:bg-accent"
    >
      <span>
        <span className="block text-xs font-normal text-muted-foreground">Free Oriz tool</span>
        {label}
      </span>
      <span aria-hidden="true">→</span>
    </a>
  );
}

function Table(props: TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="my-6 w-full overflow-x-auto">
      <table {...props} />
    </div>
  );
}

function Anchor({ href = '', children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const resolved = resolveContentHref(href, getKnownSlugs());
  if (resolved.href.startsWith(`${HUB.basePath}/`)) {
    return (
      <Link href={resolved.href.slice(HUB.basePath.length)} {...rest}>
        {children}
      </Link>
    );
  }
  if (resolved.external) {
    return (
      <a href={resolved.href} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
      </a>
    );
  }
  return (
    <a href={resolved.href} {...rest}>
      {children}
    </a>
  );
}

function Heading2({ id, children, ...rest }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h2 id={id} className="scroll-mt-6" {...rest}>
      {children}
    </h2>
  );
}

function Heading3({ id, children, ...rest }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 id={id} className="scroll-mt-6" {...rest}>
      {children}
    </h3>
  );
}

function Heading4({ id, children, ...rest }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h4 id={id} className="scroll-mt-6" {...rest}>
      {children}
    </h4>
  );
}

export const MDX_COMPONENTS: MDXComponents = {
  a: Anchor,
  table: Table,
  h2: Heading2,
  h3: Heading3,
  h4: Heading4,
  Callout,
  Chart,
  Mermaid,
  ToolLink,
};
