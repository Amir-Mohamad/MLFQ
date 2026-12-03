"use client";

import type { SimulatorConfig } from "@/features/simulator/types";

interface Props {
  config: SimulatorConfig;
  onChange: (config: SimulatorConfig) => void;
}

export function ConfigPanel({ config, onChange }: Props) {
  const updateQ = (level: number, val: string) => {
    const quanta = [...(config.time_quantums ?? [])];
    while (quanta.length < config.num_queues) quanta.push(null);
    quanta[level] = val === "" || val === "fcfs" ? null : Number(val);
    onChange({ ...config, time_quantums: quanta });
  };

  const setNumQueues = (n: number) => {
    const quanta = config.time_quantums ?? [2, 4, null];
    const next: (number | null)[] = Array.from({ length: n }, (_, i) => quanta[i] ?? (i === n - 1 ? null : 2 ** (i + 1)));
    onChange({ ...config, num_queues: n, time_quantums: next });
  };

  return (
    <div className="glass-card p-4">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-300">MLFQ Configuration</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-xs text-slate-400">
          Queues (2–5)
          <select
            className="input-cell mt-1 w-full"
            value={config.num_queues}
            onChange={(e) => setNumQueues(Number(e.target.value))}
          >
            {[2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs text-slate-400">
          Priority boost S
          <input
            type="number"
            min={0}
            className="input-cell mt-1 w-full"
            value={config.priority_boost_interval}
            onChange={(e) => onChange({ ...config, priority_boost_interval: Number(e.target.value) })}
          />
        </label>
        <label className="text-xs text-slate-400">
          Context switch overhead
          <select
            className="input-cell mt-1 w-full"
            value={config.context_switch_overhead}
            onChange={(e) => onChange({ ...config, context_switch_overhead: Number(e.target.value) })}
          >
            <option value={0}>0 ticks</option>
            <option value={1}>1 tick</option>
          </select>
        </label>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {Array.from({ length: config.num_queues }, (_, i) => (
          <label key={i} className="text-xs text-slate-400">
            Q{i} quantum
            <input
              className="input-cell mt-1 w-full"
              placeholder={i === config.num_queues - 1 ? "FCFS" : "ticks"}
              value={config.time_quantums?.[i] ?? ""}
              onChange={(e) => updateQ(i, e.target.value)}
            />
          </label>
        ))}
      </div>
    </div>
  );
}