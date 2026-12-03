import { RUNS, draw, seededRandom, type CapstoneProbe } from "@/lib/capstone-helpers";

/**
 * Challenge 5: the simulation behind your decision service and your report.
 * Everything here is complete EXCEPT simulateRun(), which runs the inventory
 * recipe (Patrick's shops is staffing; this is the inventory version).
 */

function quantityFor(optionId: string, compute?: string): number {
  const fromId = optionId.match(/qty-(\d+(?:\.\d+)?)/);
  if (fromId) return Number(fromId[1]);
  const fromCompute = compute?.match(/min\(demand,\s*(\d+(?:\.\d+)?)\)/);
  if (fromCompute) return Number(fromCompute[1]);
  throw new Error(`simulateRun() could not read a bake quantity from ${optionId}`);
}

/**
 * One possible period. Draw every node once, in order, then both options'
 * profits. Inventory: average demand once, a day's demand for each day of
 * the period, then salePrice × sold + salvage × leftover − unitCost × qty,
 * summed over those days.
 */
export function simulateRun(probe: CapstoneProbe, rand: () => number): Record<string, number> | null {
  const period = Number(probe.scenario.params.periodLength);
  const salePrice = Number(probe.scenario.params.salePrice);
  const salvage = Number(probe.scenario.params.salvageValue);
  const unitCost = Number(probe.scenario.params.unitCost);

  const once: Record<string, number> = {};
  const series: Record<string, number[]> = {};

  for (const n of probe.dag.nodes) {
    if (n.repeat === "once") {
      once[n.id] = draw(probe, rand, n.id);
    } else if (n.repeat === "daily" || n.repeat === "weekly") {
      const centerId = typeof n.draw?.mean === "string" ? n.draw.mean : undefined;
      const center = centerId !== undefined ? once[centerId] : undefined;
      series[n.id] = [];
      for (let t = 0; t < period; t++) {
        series[n.id].push(draw(probe, rand, n.id, center));
      }
    }
  }

  const demands = series.demand;
  if (!demands) return null;

  const results: Record<string, number> = {};
  for (const n of probe.dag.nodes) {
    if (n.repeat !== "result" || !n.option) continue;
    const qty = quantityFor(n.option, n.compute);
    let profit = 0;
    for (const demand of demands) {
      profit +=
        salePrice * Math.min(demand, qty) + salvage * Math.max(qty - demand, 0) - unitCost * qty;
    }
    results[n.option] = profit;
  }
  return results;
}

/**
 * Runs the recipe RUNS times and returns every option's list of results.
 * Seeded with the probe id, so the same problem always gives the same lists.
 * Returns null until simulateRun() is written.
 */
export function simulateAll(probe: CapstoneProbe): Record<string, number[]> | null {
  const rand = seededRandom(probe.probeId);
  const results: Record<string, number[]> = {};
  for (const c of probe.candidates) results[c.id] = [];
  for (let i = 0; i < RUNS; i++) {
    const run = simulateRun(probe, rand);
    if (run === null) return null;
    for (const c of probe.candidates) {
      const v = run[c.id];
      if (typeof v !== "number" || !Number.isFinite(v)) {
        throw new Error(`simulateRun() gave no number for ${c.id} (Step 4b of the build guide)`);
      }
      results[c.id].push(v);
    }
  }
  return results;
}
