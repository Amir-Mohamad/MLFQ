"use client";

import { Plus, Trash2 } from "lucide-react";
import type { ProcessInput } from "@/features/simulator/types";

interface Props {
  processes: ProcessInput[];
  onChange: (processes: ProcessInput[]) => void;
}

export function ProcessTableEditor({ processes, onChange }: Props) {
  const update = (idx: number, patch: Partial<ProcessInput>) => {
    onChange(processes.map((p, i) => (i === idx ? { ...p, ...patch } : p)));
  };

  const addRow = () => {
    const n = processes.length + 1;
    onChange([...processes, { pid: `P${n}`, arrival_time: n - 1, burst_time: 3 }]);
  };

  return (
    <div className="glass-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-medium text-slate-200">Processes</h2>
        <button type="button" onClick={addRow} className="btn-ghost" aria-label="Add process">
          <Plus className="h-4 w-4" />
        </button>
      </div>
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-700/50 text-slate-400">
            <th className="pb-2 pr-2">Name</th>
            <th className="pb-2 pr-2">Arrival</th>
            <th className="pb-2 pr-2">Burst</th>
            <th className="pb-2 w-8" />
          </tr>
        </thead>
        <tbody>
          {processes.map((p, i) => (
            <tr key={`${p.pid}-${i}`} className="border-b border-slate-800/40">
              <td className="py-2 pr-2">
                <input className="input-cell w-20" value={p.pid} onChange={(e) => update(i, { pid: e.target.value })} />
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
              <td className="py-2 text-right">
                <button
                  type="button"
                  onClick={() => onChange(processes.filter((_, j) => j !== i))}
                  className="btn-ghost text-rose-400"
                  aria-label="Delete"
                  disabled={processes.length <= 1}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}