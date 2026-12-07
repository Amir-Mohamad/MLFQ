"use client";

import type { ProcessMetrics, SummaryMetrics } from "@/features/simulator/types";

interface Props {
  summary: SummaryMetrics | null;
  processes: ProcessMetrics[];
}

export function MetricsDashboard({ summary, processes }: Props) {
  if (!summary) {
    return (
      <div className="glass-card p-4 text-sm text-slate-500">Metrics appear after simulation completes.</div>
    );
  }

  const cards = [
    { label: "Avg Turnaround", value: summary.avg_turnaround_time },
    { label: "Avg Waiting", value: summary.avg_waiting_time },
    { label: "Avg Response", value: summary.avg_response_time },
    { label: "CPU Util %", value: summary.cpu_utilization_percent },
    { label: "Throughput", value: summary.throughput },
    { label: "Context Switches", value: summary.total_context_switches },
    { label: "Boosts", value: summary.total_boosts },
    { label: "Makespan", value: summary.makespan },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="glass-card p-3">
            <div className="text-[10px] uppercase text-slate-500">{c.label}</div>
            <div className="font-mono text-lg text-emerald-400">{c.value}</div>
          </div>
        ))}
      </div>
      <div className="glass-card overflow-x-auto p-4">
        <h3 className="mb-2 text-xs font-semibold uppercase text-slate-400">Per-process metrics</h3>
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="text-slate-500">
              <th className="pr-2">PID</th>
              <th className="pr-2">TAT</th>
              <th className="pr-2">Wait</th>
              <th className="pr-2">Resp</th>
              <th className="pr-2">Demote</th>
              <th>Boost</th>
            </tr>
          </thead>
          <tbody>
            {processes.map((p) => (
              <tr key={p.pid} className="border-t border-slate-800/50 text-slate-300">
                <td className="py-1 pr-2 font-medium">{p.pid}</td>
                <td className="pr-2">{p.turnaround_time}</td>
                <td className="pr-2">{p.waiting_time}</td>
                <td className="pr-2">{p.response_time}</td>
                <td className="pr-2">{p.demotions_count}</td>
                <td>{p.boosts_count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}