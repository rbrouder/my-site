import type { Row } from "@/lib/capstone-helpers";

/** Every past day of demand, one point per history row. */
export function HistoryChart({ rows }: { rows: Row[] }) {
  const points = rows.map((row, i) => ({
    x: Number(row.day ?? i + 1),
    y: Number(row.demand),
  }));
  const ys = points.map((p) => p.y);
  const yMin = Math.min(...ys);
  const yMax = Math.max(...ys);
  const pad = Math.max(1, (yMax - yMin) * 0.15);
  const lo = yMin - pad;
  const hi = yMax + pad;
  const w = 640;
  const h = 220;
  const left = 44;
  const right = 16;
  const top = 12;
  const bottom = 28;
  const innerW = w - left - right;
  const innerH = h - top - bottom;
  const xOf = (i: number) => left + (points.length <= 1 ? innerW / 2 : (i / (points.length - 1)) * innerW);
  const yOf = (y: number) => top + ((hi - y) / (hi - lo || 1)) * innerH;

  const path = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${xOf(i).toFixed(1)} ${yOf(p.y).toFixed(1)}`)
    .join(" ");

  return (
    <figure
      data-capstone="all-data-chart"
      data-points={rows.length}
      className="mt-4 rounded-lg border border-line bg-surface p-3"
    >
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full max-w-xl" role="img" aria-label="Past daily demand">
        <line x1={left} y1={top} x2={left} y2={h - bottom} stroke="currentColor" opacity={0.25} />
        <line x1={left} y1={h - bottom} x2={w - right} y2={h - bottom} stroke="currentColor" opacity={0.25} />
        <path d={path} fill="none" stroke="var(--accent)" strokeWidth={2} />
        {points.map((p, i) => (
          <circle key={i} cx={xOf(i)} cy={yOf(p.y)} r={3.5} fill="var(--accent)" />
        ))}
        <text x={left} y={h - 8} fontSize={11} fill="currentColor" opacity={0.6}>
          Day {points[0]?.x}
        </text>
        <text x={w - right} y={h - 8} fontSize={11} fill="currentColor" opacity={0.6} textAnchor="end">
          Day {points[points.length - 1]?.x}
        </text>
        <text x={4} y={yOf(hi) + 10} fontSize={11} fill="currentColor" opacity={0.6}>
          {Math.round(hi)}
        </text>
        <text x={4} y={yOf(lo)} fontSize={11} fill="currentColor" opacity={0.6}>
          {Math.round(lo)}
        </text>
      </svg>
      <figcaption className="mt-2 text-sm text-muted">
        Each dot is one past day: how many loaves customers wanted. The line is just the days in
        order.
      </figcaption>
    </figure>
  );
}
