"use client";

import { useState } from "react";
import { runSimulation } from "@/lib/api";
import { PresetSelector } from "@/features/presets/PresetSelector";
import { ProcessTableEditor } from "@/features/simulator/components/ProcessTableEditor";
import { QueueLanesVisualizer } from "@/features/simulator/components/QueueLanesVisualizer";
import { CpuCoreStage } from "@/features/simulator/components/CpuCoreStage";
import { PlaybackControls } from "@/features/simulator/components/PlaybackControls";
import { DEFAULT_CONFIG, DEFAULT_PROCESSES } from "@/features/simulator/constants";
import { useSimulationPlayer } from "@/features/simulator/hooks/useSimulationPlayer";
import type { ProcessInput, SimulationResult } from "@/features/simulator/types";

export default function HomePage() {
  const [processes, setProcesses] = useState<ProcessInput[]>(DEFAULT_PROCESSES);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const player = useSimulationPlayer(result);
  const events = player.currentTick?.events ?? [];
  const eventText =
    events.length > 0 ? events.map((e) => e.badge).join(" · ") : player.currentTick ? "—" : null;

  const handleRun = async () => {
    setLoading(true);
    setError(null);
    try {
      const sim = await runSimulation({
        config: DEFAULT_CONFIG,
        processes: processes.map((p) => ({ ...p, initial_queue: 0 })),
      });
      setResult(sim);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Run failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-100">MLFQ scheduler</h1>
        <p className="mt-1 text-sm text-slate-500">Edit processes, run, then step through time.</p>
      </header>

      {error && (
        <div className="mb-4 rounded-lg border border-rose-500/40 bg-rose-950/30 px-3 py-2 text-sm text-rose-300">
          {error}
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-end gap-3">
        <PresetSelector onLoad={(_c, p) => setProcesses(p)} />
        <button type="button" className="btn-primary" onClick={handleRun} disabled={loading}>
          {loading ? "Running…" : "Run"}
        </button>
      </div>

      <div className="space-y-4">
        <ProcessTableEditor processes={processes} onChange={setProcesses} />

        <PlaybackControls
          tickIndex={player.tickIndex}
          maxTick={player.maxTick}
          playing={player.playing}
          onPlayPause={() => player.setPlaying((v) => !v)}
          onStepBack={player.stepBackward}
          onStepForward={player.stepForward}
          onReset={player.reset}
          onScrub={player.setTickIndex}
          disabled={!result}
        />

        <div className="grid gap-4 md:grid-cols-2">
          <QueueLanesVisualizer tick={player.currentTick} numQueues={DEFAULT_CONFIG.num_queues} />
          <CpuCoreStage running={player.currentTick?.running_process ?? null} />
        </div>

        {eventText !== null && (
          <p className="text-sm text-slate-400">
            <span className="text-slate-500">t={player.currentTick?.time ?? 0}: </span>
            {eventText}
          </p>
        )}
      </div>
    </main>
  );
}