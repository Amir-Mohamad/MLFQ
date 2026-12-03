"use client";

import { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";
import { fetchPresets } from "@/lib/api";
import type { Preset, ProcessInput, SimulatorConfig } from "@/features/simulator/types";

interface Props {
  onLoad: (config: SimulatorConfig, processes: ProcessInput[]) => void;
}

export function PresetSelector({ onLoad }: Props) {
  const [presets, setPresets] = useState<Preset[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPresets()
      .then((r) => setPresets(r.presets))
      .catch(() => setPresets([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="glass-card p-4">
      <div className="mb-3 flex items-center gap-2">
        <BookOpen className="h-4 w-4 text-cyan-400" />
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">Demo workloads</h2>
      </div>
      {loading ? (
        <p className="text-sm text-slate-500">Loading presets…</p>
      ) : (
        <div className="flex flex-col gap-2">
          {presets.map((p) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => onLoad(p.config, p.processes)}
              className="rounded-lg border border-slate-700/60 bg-slate-900/40 px-3 py-2 text-left transition hover:border-emerald-500/40 hover:bg-slate-800/60"
            >
              <div className="font-medium text-slate-100">{p.name}</div>
              <div className="text-xs text-slate-400">{p.description}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}