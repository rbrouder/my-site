import { ComingSoon } from "@/components/ComingSoon";
import { HistoryChart } from "@/components/capstone/HistoryChart";
import { OutcomeChart } from "@/components/capstone/OutcomeChart";
import { RecipeDag } from "@/components/capstone/RecipeDag";
import { loadLatest } from "@/lib/capstone-store";
import { simulateAll } from "@/lib/capstone-simulate";

export const metadata = { title: "Inventory decision" };

export const dynamic = "force-dynamic";

function money(n: number) {
  return Math.round(n).toLocaleString("en-US");
}

function of100(p: number) {
  return Math.round(p * 100);
}

export default async function CapstonePage() {
  const latest = await loadLatest();

  if (!latest) {
    return (
      <ComingSoon
        lane={5}
        title="Capstone: Live Decision Service"
        description="A full report on an inventory decision: how many loaves to bake each day. Built after Lane 5."
      />
    );
  }

  const { probe, answer } = latest;
  const results = simulateAll(probe);
  if (!results) {
    return (
      <ComingSoon
        lane={5}
        title="Capstone: Live Decision Service"
        description="A full report on an inventory decision: how many loaves to bake each day. Built after Lane 5."
      />
    );
  }

  const chosen = probe.candidates.find((c) => c.id === answer.action) ?? probe.candidates[0];
  const other = probe.candidates.find((c) => c.id !== chosen.id) ?? probe.candidates[1];
  const outcome = answer.outcomes[chosen.id];
  const otherOutcome = answer.outcomes[other.id];
  const short = of100(outcome.chanceShort);
  const beats = of100(answer.chanceActionBeatsOther);
  const limit = probe.limit.atLeast;

  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">
        Lane 5 · inventory
      </p>
      <h1 className="mt-3 text-4xl font-bold">Bake {chosen.label} next week</h1>
      <p data-capstone="recommendation" className="mt-4 max-w-prose text-lg">
        I recommend {chosen.label}: the typical week lands about ${money(outcome.typical)} of profit,
        and that choice stays above the owner&apos;s ${money(limit)} mark more often than the
        alternative.
      </p>
      <p className="mt-3 max-w-prose text-muted">{probe.scenario.narrative}</p>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">The recommendation</h2>
        <ul className="mt-3 space-y-1 text-lg">
          <li>
            Option id:{" "}
            <strong data-capstone="action" className="text-accent">
              {answer.action}
            </strong>
            <span className="text-base text-muted"> ({chosen.label})</span>
          </li>
          <li>
            Typical week: $
            <strong data-capstone="typical-result" className="text-accent">
              {Math.round(outcome.typical)}
            </strong>
          </li>
          <li>
            Chance of missing ${money(limit)}:{" "}
            <strong data-capstone="chance-short" className="text-accent">
              {short} in 100
            </strong>
          </li>
        </ul>
        <p className="mt-3 max-w-prose text-muted">{answer.reasoning}</p>
        <p className="mt-3 max-w-prose text-muted">
          {other.label} has a typical week of ${money(otherOutcome.typical)}, but it misses the
          limit in {of100(otherOutcome.chanceShort)} of 100 weeks.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">What actually happened</h2>
        <p className="mt-2 max-w-prose text-muted">
          These are the past days the recipe is built from: how many loaves people wanted each day.
        </p>
        <HistoryChart rows={probe.history} />
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">What both options look like</h2>
        <p className="mt-2 max-w-prose text-muted">
          Each bar is one simulated week of profit for that bake quantity. The dashed line is the
          owner&apos;s floor.
        </p>
        <OutcomeChart probe={probe} outcomes={answer.outcomes} results={results} />
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">The recipe</h2>
        <p className="mt-2 max-w-prose text-muted">
          One week is one pass down this list: draw the average, draw each day&apos;s demand, then
          add up profit for both bake quantities from the same days.
        </p>
        <RecipeDag probe={probe} />
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">How sure to be</h2>
        <p data-capstone="uncertainty" className="mt-3 max-w-prose text-muted">
          Across 10,000 simulated weeks, {chosen.label} beats {other.label} in {beats} of 100 weeks,
          and it still comes in under ${money(limit)} in {short} of 100 weeks. The owner said missing
          the mark 1 week in 10 is acceptable; this choice stays inside that.
        </p>
      </section>
    </main>
  );
}
