import type { CapstoneProbe, Outcome } from "@/lib/capstone-helpers";

/** Both options' simulated weeks, with the owner's limit drawn as a line. */
export function OutcomeChart({
  probe,
  outcomes,
  results,
}: {
  probe: CapstoneProbe;
  outcomes: Record<string, Outcome>;
  results: Record<string, number[]>;
}) {
  const [a, b] = probe.candidates;
  const limit = probe.limit.atLeast;
  const all = [...(results[a.id] ?? []), ...(results[b.id] ?? []), limit];
  const min = Math.min(...all);
  const max = Math.max(...all);
  const span = max - min || 1;
  const bins = 32;
  const counts = (xs: number[]) => {
    const c = Array(bins).fill(0);
    for (const x of xs) {
      const i = Math.min(bins - 1, Math.max(0, Math.floor(((x - min) / span) * bins)));
      c[i]++;
    }
    return c;
  };
  const ca = counts(results[a.id] ?? []);
  const cb = counts(results[b.id] ?? []);
  const peak = Math.max(1, ...ca, ...cb);
  const w = 640;
  const h = 260;
  const left = 16;
  const right = 16;
  const top = 16;
  const bottom = 36;
  const innerW = w - left - right;
  const innerH = h - top - bottom;
  const xOf = (v: number) => left + ((v - min) / span) * innerW;
  const barW = innerW / bins;
  const limitX = xOf(limit);

  function bars(countsArr: number[], color: string, offset: number) {
    return countsArr.map((n, i) => {
      const bh = (n / peak) * innerH;
      return (
        <rect
          key={`${color}-${i}`}
          x={left + i * barW + offset}
          y={top + innerH - bh}
          width={barW / 2 - 0.5}
          height={bh}
          fill={color}
          opacity={0.7}
        />
      );
    });
  }

  function tick(id: string, label: string) {
    const o = outcomes[id];
    if (!o) return null;
    return (
      <g>
        <line
          x1={xOf(o.low)}
          x2={xOf(o.high)}
          y1={h - 18}
          y2={h - 18}
          stroke={label}
          strokeWidth={3}
        />
        <line
          x1={xOf(o.typical)}
          x2={xOf(o.typical)}
          y1={h - 24}
          y2={h - 12}
          stroke={label}
          strokeWidth={2}
        />
      </g>
    );
  }

  return (
    <figure data-capstone="outcome-chart" className="mt-4 rounded-lg border border-line bg-surface p-3">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full max-w-xl"
        role="img"
        aria-label="Simulated weekly profit for both bake quantities, with the owner's limit"
      >
        {bars(ca, "var(--accent)", 0)}
        {bars(cb, "var(--ink)", barW / 2)}
        <line
          x1={limitX}
          x2={limitX}
          y1={top}
          y2={h - bottom}
          stroke="currentColor"
          strokeDasharray="4 3"
          strokeWidth={1.5}
        />
        {tick(a.id, "var(--accent)")}
        {tick(b.id, "var(--ink)")}
        <text x={limitX + 4} y={top + 12} fontSize={11} fill="currentColor">
          limit {Math.round(limit)}
        </text>
      </svg>
      <figcaption className="mt-2 text-sm text-muted">
        Accent bars are {a.label}; darker bars are {b.label}. The dashed line is the{" "}
        {Math.round(limit)} dollars the owner needs this week. The short marks under the chart
        show each option's typical week and the range that covers 90 of 100 weeks.
      </figcaption>
    </figure>
  );
}
