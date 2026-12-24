"use client";

import { useEffect, useState } from "react";
import { fetchPresets } from "@/lib/api";
import type { Preset, ProcessInput, SimulatorConfig } from "@/features/simulator/types";

interface Props {
  onLoad: (config: SimulatorConfig, processes: ProcessInput[]) => void;
}

export function PresetSelector({ onLoad }: Props) {
  const [presets, setPresets] = useState<Preset[]>([]);

  useEffect(() => {
    fetchPresets()
      .then((r) => setPresets(r.presets))
      .catch(() => setPresets([]));
  }, []);

  return (
    <label className="text-sm text-slate-400">
      Example
      <select
        className="input-cell ml-2 min-w-[12rem]"
        defaultValue=""
        onChange={(e) => {
          const p = presets.find((x) => x.slug === e.target.value);
          if (p) onLoad(p.config, p.processes);
        }}
      >
        <option value="" disabled>
          Pick one…
        </option>
        {presets.map((p) => (
          <option key={p.slug} value={p.slug}>
            {p.name}
          </option>
        ))}
      </select>
    </label>
  );
}