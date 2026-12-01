import type { ComparisonResult, SimulationResult } from "@/features/simulator/types";

export function downloadJson(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadSimulationCsv(result: SimulationResult) {
  const header = "pid,arrival,burst,completion,turnaround,waiting,response,demotions,boosts\n";
  const rows = result.process_metrics
    .map(
      (m) =>
        `${m.pid},${m.arrival_time},${m.burst_time},${m.completion_time},${m.turnaround_time},${m.waiting_time},${m.response_time},${m.demotions_count},${m.boosts_count}`
    )
    .join("\n");
  const blob = new Blob([header + rows], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "mlfq-metrics.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export function exportFullReport(result: SimulationResult, comparison: ComparisonResult | null) {
  downloadJson("mlfq-simulation-report.json", { simulation: result, comparison });
}