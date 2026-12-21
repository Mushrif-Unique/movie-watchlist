import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg bg-background border border-text/20 px-3 py-2 text-xs text-text shadow-lg">
      <p className="font-semibold">{label}</p>
      <p className="mt-0.5 text-rating">{payload[0].value} watched</p>
    </div>
  );
}

export function ViewingActivityChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-text/65">
        No viewing activity recorded in the last 12 months.
      </p>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer
        width="100%"
        height="100%"
        minWidth={0}
        initialDimension={{ width: 400, height: 260 }}
      >
        <BarChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 16 }}>
          <CartesianGrid stroke="var(--color-text)" strokeOpacity={0.08} vertical={false} />
          <XAxis
            dataKey="label"
            interval={1}
            angle={-25}
            textAnchor="end"
            height={50}
            tick={{ fill: 'var(--color-text)', fontSize: 11, opacity: 0.75 }}
            axisLine={{ stroke: 'var(--color-text)', strokeOpacity: 0.15 }}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: 'var(--color-text)', fontSize: 12, opacity: 0.75 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            content={<CustomTooltip />}
            cursor={{ fill: 'var(--color-text)', fillOpacity: 0.05 }}
          />
          <Bar dataKey="count" fill="var(--color-rating)" radius={[6, 6, 0, 0]} maxBarSize={32} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
