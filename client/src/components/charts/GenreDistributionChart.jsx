import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg bg-background border border-text/20 px-3 py-2 text-xs text-text shadow-lg">
      <p className="font-semibold">{label}</p>
      <p className="mt-0.5 text-text/80">
        {payload[0].value} movie{payload[0].value === 1 ? '' : 's'}
      </p>
    </div>
  );
}

export function GenreDistributionChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-text/65">
        No genre data yet. Add movies with genres to see distribution.
      </p>
    );
  }

  const chartHeight = Math.max(240, data.length * 36);

  return (
    <div className="w-full" style={{ height: `${chartHeight}px` }}>
      <ResponsiveContainer
        width="100%"
        height="100%"
        minWidth={0}
        initialDimension={{ width: 400, height: 240 }}
      >
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 20, left: 10, bottom: 8 }}>
          <CartesianGrid stroke="var(--color-text)" strokeOpacity={0.08} horizontal={false} />
          <XAxis
            type="number"
            allowDecimals={false}
            tick={{ fill: 'var(--color-text)', fontSize: 12, opacity: 0.75 }}
            axisLine={{ stroke: 'var(--color-text)', strokeOpacity: 0.15 }}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="genre"
            width={100}
            tick={{ fill: 'var(--color-text)', fontSize: 12, opacity: 0.85 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            content={<CustomTooltip />}
            cursor={{ fill: 'var(--color-text)', fillOpacity: 0.05 }}
          />
          <Bar dataKey="count" fill="var(--color-primary)" radius={[0, 6, 6, 0]} barSize={20} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
