import type { CapstoneProbe } from "@/lib/capstone-helpers";

/** The problem's recipe: every node in plain words, plus how they connect. */
export function RecipeDag({ probe }: { probe: CapstoneProbe }) {
  const nodes = probe.dag.nodes;
  const w = 640;
  const rowH = 56;
  const h = 24 + nodes.length * rowH;
  const x = 48;

  return (
    <figure
      data-capstone="dag"
      data-nodes={nodes.length}
      className="mt-4 rounded-lg border border-line bg-surface p-3"
    >
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full max-w-xl"
        role="img"
        aria-label="Recipe for one simulated week"
      >
        {nodes.map((n, i) => {
          const y = 16 + i * rowH;
          return (
            <g key={n.id}>
              {i > 0 && (
                <line
                  x1={x}
                  y1={y - 20}
                  x2={x}
                  y2={y}
                  stroke="var(--accent)"
                  strokeWidth={1.5}
                />
              )}
              <circle cx={x} cy={y + 10} r={6} fill="var(--accent)" />
              <text x={x + 18} y={y + 6} fontSize={13} fill="currentColor">
                {n.plain.length > 88 ? `${n.plain.slice(0, 85)}…` : n.plain}
              </text>
              <text x={x + 18} y={y + 24} fontSize={11} fill="currentColor" opacity={0.55}>
                {n.repeat === "once"
                  ? "drawn once per week"
                  : n.repeat === "daily"
                    ? "drawn once per day"
                    : n.repeat === "weekly"
                      ? "drawn once per week of the period"
                      : "worked out from the draws above"}
              </text>
            </g>
          );
        })}
      </svg>
      <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm">
        {nodes.map((n) => (
          <li key={n.id}>{n.plain}</li>
        ))}
      </ol>
    </figure>
  );
}
