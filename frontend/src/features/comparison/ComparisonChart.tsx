"use client";

import { motion } from "framer-motion";
import type { ComparisonResult } from "@/features/simulator/types";

interface Props {
  data: ComparisonResult | null;
}

const KEYS = [
  { key: "mlfq" as const, label: "MLFQ", color: "#10B981" },
  { key: "fcfs" as const, label: "FCFS", color: "#64748b" },
  { key: "sjf" as const, label: "SJF", color: "#06B6D4" },
  { key: "round_robin" as const, label: "Round Robin", color: "#F59E0B" },
];

export function ComparisonChart({ data }: Props) {
  if (!data) {
    return (
      <div className="glass-card p-4 text-sm text-slate-500">Run comparison to benchmark algorithms.</div>
    );
  }

  const maxWait = Math.max(...KEYS.map((k) => data[k.key].summary_metrics.avg_waiting_time), 1);

  return (
    <div className="glass-card p-4">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-300">
        Algorithm Comparison
      </h2>
      <div className="space-y-4">
        {KEYS.map(({ key, label, color }) => {
          const m = data[key].summary_metrics;
          const pct = (m.avg_waiting_time / maxWait) * 100;
          return (
            <div key={key}>
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-medium text-slate-200">{label}</span>
                <span className="font-mono text-slate-400">
                  wait {m.avg_waiting_time} · tat {m.avg_turnaround_time} · resp {m.avg_response_time}
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-slate-800">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: color }}
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}