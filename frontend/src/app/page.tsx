"use client";

import { useState } from "react";
import { Activity, Download, GitCompare } from "lucide-react";
import { compareAlgorithms, runSimulation } from "@/lib/api";
import { PresetSelector } from "@/features/presets/PresetSelector";
import { ConfigPanel } from "@/features/simulator/components/ConfigPanel";
import { ProcessTableEditor } from "@/features/simulator/components/ProcessTableEditor";
import { QueueLanesVisualizer } from "@/features/simulator/components/QueueLanesVisualizer";
import { CpuCoreStage } from "@/features/simulator/components/CpuCoreStage";
import { PlaybackControls } from "@/features/simulator/components/PlaybackControls";
import { RuleInspectorPanel } from "@/features/simulator/components/RuleInspectorPanel";
import { GanttChartTimeline } from "@/features/simulator/components/GanttChartTimeline";
import { MetricsDashboard } from "@/features/simulator/components/MetricsDashboard";
import { ComparisonChart } from "@/features/comparison/ComparisonChart";
import { DEFAULT_CONFIG, DEFAULT_PROCESSES } from "@/features/simulator/constants";
import { useSimulationPlayer } from "@/features/simulator/hooks/useSimulationPlayer";
import { downloadSimulationCsv, exportFullReport } from "@/features/simulator/utils/exportReport";
import type { ComparisonResult, ProcessInput, SimulationResult, SimulatorConfig } from "@/features/simulator/types";

export default function HomePage() {
  const [config, setConfig] = useState<SimulatorConfig>(DEFAULT_CONFIG);
  const [processes, setProcesses] = useState<ProcessInput[]>(DEFAULT_PROCESSES);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [comparison, setComparison] = useState<ComparisonResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const player = useSimulationPlayer(result);
  const maxTime = result?.summary_metrics.makespan ?? 0;

  const handleRun = async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = {
        config: {
          ...config,
          time_quantums: config.time_quantums?.map((q) => (q === undefined ? null : q)),
        },
        processes,
      };
      const sim = await runSimulation(payload);
      setResult(sim);
      setComparison(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Simulation failed");
    } finally {
      setLoading(false);
    }
  };

  const handleCompare = async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = { config, processes };
      const [sim, cmp] = await Promise.all([runSimulation(payload), compareAlgorithms(payload)]);
      setResult(sim);
      setComparison(cmp);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Comparison failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <header className="mb-8 text-center">
        <h1 className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-3xl font-bold text-transparent md:text-4xl">
          MLFQ CPU Simulator
        </h1>
        <p className="mt-2 text-slate-400">
          Multi-level feedback queue — step through each time tick
        </p>
      </header>

      {error && (
        <div className="mb-4 rounded-lg border border-rose-500/40 bg-rose-950/30 px-4 py-2 text-sm text-rose-300">
          {error}
        </div>
      )}

      <div className="mb-4 flex flex-wrap justify-center gap-3">
        <button type="button" className="btn-primary gap-2" onClick={handleRun} disabled={loading}>
          <Activity className="h-4 w-4" />
          Run Simulation
        </button>
        <button type="button" className="btn-ghost gap-2 border-cyan-600/40" onClick={handleCompare} disabled={loading}>
          <GitCompare className="h-4 w-4" />
          Compare Algorithms
        </button>
        {result && (
          <>
            <button type="button" className="btn-ghost gap-2" onClick={() => downloadSimulationCsv(result)}>
              <Download className="h-4 w-4" />
              CSV
            </button>
            <button type="button" className="btn-ghost gap-2" onClick={() => exportFullReport(result, comparison)}>
              <Download className="h-4 w-4" />
              JSON Report
            </button>
          </>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-1">
          <ConfigPanel config={config} onChange={setConfig} />
          <PresetSelector
            onLoad={(c, p) => {
              setConfig(c);
              setProcesses(p);
            }}
          />
          <ProcessTableEditor processes={processes} numQueues={config.num_queues} onChange={setProcesses} />
        </div>
        <div className="space-y-4 lg:col-span-2">
          <PlaybackControls
            tickIndex={player.tickIndex}
            maxTick={player.maxTick}
            playing={player.playing}
            speed={player.speed}
            onPlayPause={() => player.setPlaying((v) => !v)}
            onStepBack={player.stepBackward}
            onStepForward={player.stepForward}
            onReset={player.reset}
            onScrub={player.setTickIndex}
            onSpeedChange={player.setSpeed}
            disabled={!result}
          />
          <div className="grid gap-4 md:grid-cols-2">
            <QueueLanesVisualizer tick={player.currentTick} numQueues={config.num_queues} />
            <CpuCoreStage running={player.currentTick?.running_process ?? null} />
          </div>
          <RuleInspectorPanel events={player.currentTick?.events ?? []} time={player.currentTick?.time ?? null} />
          <GanttChartTimeline
            blocks={result?.gantt_blocks ?? []}
            currentTime={player.currentTick?.time ?? 0}
            maxTime={maxTime}
          />
          <MetricsDashboard summary={result?.summary_metrics ?? null} processes={result?.process_metrics ?? []} />
          <ComparisonChart data={comparison} />
        </div>
      </div>
    </main>
  );
}