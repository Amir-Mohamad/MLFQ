"use client";

import { Dice5, Plus, Trash2 } from "lucide-react";
import type { ProcessInput } from "@/features/simulator/types";

interface Props {
  processes: ProcessInput[];
  numQueues: number;
  onChange: (processes: ProcessInput[]) => void;
}

export function ProcessTableEditor({ processes, numQueues, onChange }: Props) {
  const update = (idx: number, patch: Partial<ProcessInput>) => {
    const next = processes.map((p, i) => (i === idx ? { ...p, ...patch } : p));
    onChange(next);
  };

  const addRow = () => {
    const n = processes.length + 1;
    onChange([
      ...processes,
      { pid: `P${n}`, arrival_time: n - 1, burst_time: 3, initial_queue: 0 },
    ]);
  };

  const remove = (idx: number) => onChange(processes.filter((_, i) => i !== idx));

  const randomize = () => {
    const count = 4 + Math.floor(Math.random() * 4);
    const next: ProcessInput[] = Array.from({ length: count }, (_, i) => ({
      pid: `P${i + 1}`,
      arrival_time: Math.floor(Math.random() * 6),
      burst_time: 1 + Math.floor(Math.random() * 12),
      initial_queue: Math.floor(Math.random() * numQueues),
    }));
    onChange(next);
  };

  return (
    <div className="glass-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">Process Workload</h2>
        <div className="flex gap-2">
          <button type="button" onClick={randomize} className="btn-ghost" aria-label="Randomize">
            <Dice5 className="h-4 w-4" />
          </button>
          <button type="button" onClick={addRow} className="btn-ghost" aria-label="Add process">
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-700/50 text-slate-400">
              <th className="pb-2 pr-2">PID</th>
              <th className="pb-2 pr-2">Arrival</th>
              <th className="pb-2 pr-2">Burst</th>
              <th className="pb-2 pr-2">Init Q</th>
              <th className="pb-2" />
            </tr>
          </thead>
          <tbody>
            {processes.map((p, i) => (
              <tr key={`${p.pid}-${i}`} className="border-b border-slate-800/40">
                <td className="py-2 pr-2">
                  <input
                    className="input-cell"
                    value={p.pid}
                    onChange={(e) => update(i, { pid: e.target.value })}
                  />
                </td>
                <td className="py-2 pr-2">
                  <input
                    type="number"
                    min={0}
                    className="input-cell w-16"
                    value={p.arrival_time}
                    onChange={(e) => update(i, { arrival_time: Number(e.target.value) })}
                  />
                </td>
                <td className="py-2 pr-2">
                  <input
                    type="number"
                    min={1}
                    className="input-cell w-16"
                    value={p.burst_time}
                    onChange={(e) => update(i, { burst_time: Number(e.target.value) })}
                  />
                </td>
                <td className="py-2 pr-2">
                  <select
                    className="input-cell"
                    value={p.initial_queue ?? 0}
                    onChange={(e) => update(i, { initial_queue: Number(e.target.value) })}
                  >
                    {Array.from({ length: numQueues }, (_, q) => (
                      <option key={q} value={q}>
                        Q{q}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="py-2 text-right">
                  <button type="button" onClick={() => remove(i)} className="btn-ghost text-rose-400" aria-label="Delete">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}