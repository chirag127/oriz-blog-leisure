'use client';

import { lazy, Suspense, useEffect, useRef, useState } from 'react';

export interface ChartDatum {
  readonly [key: string]: string | number;
}

export interface ChartProps {
  readonly type?: 'bar' | 'line';
  readonly orientation?: 'vertical' | 'horizontal';
  readonly title: string;
  readonly data: readonly ChartDatum[];
  readonly x?: string;
  readonly y?: string;
  readonly source?: string;
}

// Recharts loads only when the chart scrolls near the viewport, so it never counts toward first-load JS.
const ChartCanvas = lazy(() => import('./ChartCanvas'));

function formatValue(value: number): string {
  return value.toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

/**
 * Data chart for posts. The static HTML holds CSS bars and a data table (works without JavaScript and
 * for screen readers); Recharts replaces the CSS bars in the browser when the chart comes into view.
 */
export function Chart({
  type = 'bar',
  orientation = 'vertical',
  title,
  data,
  x = 'label',
  y = 'value',
  source,
}: ChartProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof IntersectionObserver !== 'function') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '300px 0px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const rows = data.map((d) => ({ label: String(d[x] ?? ''), value: Number(d[y] ?? 0) }));
  const max = Math.max(1, ...rows.map((r) => r.value));
  const height = orientation === 'horizontal' ? Math.max(220, rows.length * 34 + 40) : 300;

  return (
    <figure className="not-prose my-6 rounded-xl border bg-card p-4 text-card-foreground">
      <figcaption className="mb-3 text-sm font-semibold">{title}</figcaption>
      <div ref={ref} style={{ minHeight: height }}>
        {visible ? (
          <Suspense fallback={<CssBars rows={rows} max={max} />}>
            <ChartCanvas type={type} orientation={orientation} rows={rows} height={height} />
          </Suspense>
        ) : (
          <CssBars rows={rows} max={max} />
        )}
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
          Show the data as a table
        </summary>
        <table className="mt-2 w-full text-left text-sm">
          <thead>
            <tr className="border-b">
              <th className="py-1 pr-4 font-medium">{x === 'label' ? 'Item' : x}</th>
              <th className="py-1 font-medium">{y === 'value' ? 'Value' : y}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-b last:border-0">
                <td className="py-1 pr-4">{row.label}</td>
                <td className="py-1 tabular-nums">{formatValue(row.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      {source && <p className="mt-2 text-xs text-muted-foreground">Source: {source}</p>}
    </figure>
  );
}

function CssBars({
  rows,
  max,
}: {
  readonly rows: readonly { label: string; value: number }[];
  readonly max: number;
}) {
  return (
    <ul className="flex flex-col gap-2" aria-hidden="true">
      {rows.map((row) => (
        <li key={row.label} className="grid grid-cols-[minmax(6rem,40%)_1fr] items-center gap-2 text-xs">
          <span className="truncate text-muted-foreground" title={row.label}>
            {row.label}
          </span>
          <span className="flex items-center gap-2">
            <span
              className="h-4 rounded-sm"
              style={{ width: `${Math.max(2, (row.value / max) * 100)}%`, background: 'var(--viz-series-1)' }}
            />
            <span className="tabular-nums">{formatValue(row.value)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
