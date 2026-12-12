// Server-side MDX component map. Everything renders to static HTML; the browser only enhances Mermaid.
import type { MDXComponents } from 'mdx/types';
import type { AnchorHTMLAttributes, ReactNode, TableHTMLAttributes } from 'react';
import { resolveContentHref } from './links';
import { getKnownSlugs } from './posts';
import { HUB } from './taxonomy';

type CalloutKind = 'note' | 'info' | 'tip' | 'warning' | 'warn' | 'error' | 'success' | 'idea';

const CALLOUT_CLASS: Record<CalloutKind, string> = {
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
    <aside className={`callout callout-${CALLOUT_CLASS[type] ?? 'info'}`}>
      {title && <p className="callout-title">{title}</p>}
      {children}
    </aside>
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
    <a href={toolHref(app, tool)} className="tool-link">
      <span>
        <span className="tool-link-kicker">Free Oriz tool</span>
        {label}
      </span>
      <span aria-hidden="true">→</span>
    </a>
  );
}

interface ChartRow {
  readonly label: string;
  readonly value: number;
}

function formatValue(value: number): string {
  return value.toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

/** Data chart: CSS bars plus a data table, all in the static HTML (no JavaScript, screen reader friendly). */
export function Chart({
  title,
  data,
  x = 'label',
  y = 'value',
  source,
}: {
  readonly type?: 'bar' | 'line';
  readonly orientation?: 'vertical' | 'horizontal';
  readonly title: string;
  readonly data: readonly Record<string, string | number>[];
  readonly x?: string;
  readonly y?: string;
  readonly source?: string;
}) {
  const rows: ChartRow[] = data.map((d) => ({ label: String(d[x] ?? ''), value: Number(d[y] ?? 0) }));
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <figure className="chart-fig">
      <figcaption className="chart-title">{title}</figcaption>
      <ul className="chart-bars" aria-hidden="true">
        {rows.map((row) => (
          <li key={row.label}>
            <span className="chart-label" title={row.label}>
              {row.label}
            </span>
            <span className="chart-track">
              <span className="chart-bar" style={{ width: `${Math.max(2, (row.value / max) * 100)}%` }} />
              <span className="chart-value">{formatValue(row.value)}</span>
            </span>
          </li>
        ))}
      </ul>
      <details className="chart-data">
        <summary>Show the data as a table</summary>
        <table>
          <thead>
            <tr>
              <th>{x === 'label' ? 'Item' : x}</th>
              <th>{y === 'value' ? 'Value' : y}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label}>
                <td>{row.label}</td>
                <td>{formatValue(row.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      {source && <p className="chart-source">Source: {source}</p>}
    </figure>
  );
}

/** Mermaid diagram. The HTML holds the source; a small browser script draws the SVG when it scrolls into view. */
export function Mermaid({ chart }: { readonly chart: string }) {
  return (
    <figure className="mermaid-fig" aria-label="Diagram" data-mermaid={chart}>
      <div className="mermaid-svg" hidden />
      <pre className="mermaid-src">{chart}</pre>
    </figure>
  );
}

function Table(props: TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="table-wrap">
      <table {...props} />
    </div>
  );
}

let knownSlugs: Set<string> | null = null;

function Anchor({ href = '', children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  knownSlugs ??= getKnownSlugs();
  const resolved = resolveContentHref(href, knownSlugs);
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

export const MDX_COMPONENTS: MDXComponents = {
  a: Anchor,
  table: Table,
  Callout,
  Chart,
  Mermaid,
  ToolLink,
};
