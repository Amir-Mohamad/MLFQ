"use client";

import { motion } from "framer-motion";
import type { TickSnapshot } from "@/features/simulator/types";
import { queueColor } from "@/features/simulator/constants";

interface Props {
  tick: TickSnapshot | null;
  numQueues: number;
}

function ProcessPill({ pid, level, layoutId }: { pid: string; level: number; layoutId: string }) {
  const color = queueColor(level);
  return (
    <motion.div
      layoutId={layoutId}
      layout
      className="flex h-9 min-w-[3rem] items-center justify-center rounded-full px-3 text-xs font-bold text-slate-900 shadow-lg"
      style={{ backgroundColor: color }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
    >
      {pid}
    </motion.div>
  );
}

export function QueueLanesVisualizer({ tick, numQueues }: Props) {
  if (!tick) {
    return (
      <div className="glass-card flex min-h-[220px] items-center justify-center text-slate-500">
        Run a simulation to visualize queues
      </div>
    );
  }

  const runningPid = tick.running_process?.pid;

  return (
    <div className="glass-card p-4">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">Queue Lanes</h2>
        <span className="font-mono text-xs text-cyan-400">t = {tick.time}</span>
      </div>
      <div className="flex flex-col gap-3">
        {Array.from({ length: numQueues }, (_, level) => {
          const label = level === numQueues - 1 ? `Q${level} · FCFS` : `Q${level}`;
          const waiting = tick.queues[String(level)] ?? [];
          return (
            <div key={level} className="rounded-xl border border-slate-700/40 bg-slate-950/50 p-3">
              <div className="mb-2 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: queueColor(level) }} />
                <span className="text-xs font-semibold text-slate-300">{label}</span>
              </div>
              <div className="flex min-h-[2.5rem] flex-wrap gap-2">
                {waiting.map((p) => (
                  <ProcessPill key={p.pid} pid={p.pid} level={level} layoutId={`process-${p.pid}`} />
                ))}
                {waiting.length === 0 && <span className="text-xs text-slate-600">empty</span>}
              </div>
            </div>
          );
        })}
      </div>
      {runningPid && tick.running_process && (
        <p className="mt-3 text-xs text-slate-400">
          Running <span className="text-emerald-400">{runningPid}</span> on Q{tick.running_process.queue_level}
        </p>
      )}
    </div>
  );
}