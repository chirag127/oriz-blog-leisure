'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface ChartCanvasProps {
  readonly type: 'bar' | 'line';
  readonly orientation: 'vertical' | 'horizontal';
  readonly rows: readonly { label: string; value: number }[];
  readonly height: number;
}

const AXIS = { fontSize: 12, fill: 'var(--viz-axis)' };
const TOOLTIP_STYLE = {
  background: 'var(--popover)',
  border: '1px solid var(--border)',
  borderRadius: 8,
  color: 'var(--popover-foreground)',
  fontSize: 12,
};

function format(value: unknown): string {
  return typeof value === 'number'
    ? value.toLocaleString('en-IN', { maximumFractionDigits: 2 })
    : String(value);
}

/** Recharts view of a post chart. Loaded lazily by Chart.tsx. */
export default function ChartCanvas({ type, orientation, rows, height }: ChartCanvasProps) {
  const data = rows.map((row) => ({ ...row }));
  if (type === 'line') {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
          <CartesianGrid stroke="var(--viz-grid)" vertical={false} />
          <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={{ stroke: 'var(--viz-grid)' }} />
          <YAxis tick={AXIS} tickLine={false} axisLine={false} width={48} />
          <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v) => format(v)} />
          <Line
            type="monotone"
            dataKey="value"
            name="Value"
            stroke="var(--viz-series-1)"
            strokeWidth={2}
            dot={{ r: 4, fill: 'var(--viz-series-1)' }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    );
  }
  if (orientation === 'horizontal') {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, bottom: 4, left: 0 }}>
          <CartesianGrid stroke="var(--viz-grid)" horizontal={false} />
          <XAxis type="number" tick={AXIS} tickLine={false} axisLine={false} />
          <YAxis type="category" dataKey="label" tick={AXIS} tickLine={false} axisLine={false} width={150} />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            formatter={(v) => format(v)}
            cursor={{ fill: 'var(--accent)' }}
          />
          <Bar
            dataKey="value"
            name="Value"
            fill="var(--viz-series-1)"
            radius={[0, 4, 4, 0]}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    );
  }
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
        <CartesianGrid stroke="var(--viz-grid)" vertical={false} />
        <XAxis
          dataKey="label"
          tick={AXIS}
          tickLine={false}
          interval={0}
          axisLine={{ stroke: 'var(--viz-grid)' }}
        />
        <YAxis tick={AXIS} tickLine={false} axisLine={false} width={48} />
        <Tooltip
          contentStyle={TOOLTIP_STYLE}
          formatter={(v) => format(v)}
          cursor={{ fill: 'var(--accent)' }}
        />
        <Bar
          dataKey="value"
          name="Value"
          fill="var(--viz-series-1)"
          radius={[4, 4, 0, 0]}
          isAnimationActive={false}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
