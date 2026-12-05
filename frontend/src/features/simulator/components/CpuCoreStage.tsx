"use client";

import { motion } from "framer-motion";
import type { RunningProcess } from "@/features/simulator/types";
import { queueColor } from "@/features/simulator/constants";

interface Props {
  running: RunningProcess | null;
}

export function CpuCoreStage({ running }: Props) {
  const color = running ? queueColor(running.queue_level) : "#334155";
  const qProgress =
    running && running.quantum_limit
      ? Math.min(100, (running.quantum_used / running.quantum_limit) * 100)
      : running
        ? 50
        : 0;

  return (
    <div className="glass-card flex flex-col items-center justify-center p-6">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-300">CPU Core</h2>
      <div className="relative flex h-40 w-40 items-center justify-center">
        <motion.div
          className="absolute inset-0 rounded-full border-2 opacity-60"
          style={{ borderColor: color }}
          animate={{ scale: running ? [1, 1.08, 1] : 1, opacity: running ? [0.4, 0.9, 0.4] : 0.3 }}
          transition={{ repeat: running ? Infinity : 0, duration: 1.2 }}
        />
        <motion.div
          layoutId={running ? `process-${running.pid}` : undefined}
          className="z-10 flex h-24 w-24 items-center justify-center rounded-2xl border border-slate-600 bg-slate-900 text-xl font-bold"
          style={{
            boxShadow: running ? `0 0 32px ${color}55` : undefined,
            color: running ? color : "#64748b",
          }}
        >
          {running ? running.pid : "IDLE"}
        </motion.div>
      </div>
      {running && (
        <div className="mt-4 w-full max-w-xs">
          <div className="mb-1 flex justify-between text-xs text-slate-400">
            <span>Quantum</span>
            <span>
              {running.quantum_used}/{running.quantum_limit ?? "∞"}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-800">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: color }}
              initial={false}
              animate={{ width: `${qProgress}%` }}
              transition={{ duration: 0.2 }}
            />
          </div>
          <p className="mt-2 text-center text-xs text-slate-500">Remaining burst: {running.remaining_burst}</p>
        </div>
      )}
    </div>
  );
}