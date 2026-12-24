"use client";

import { motion } from "framer-motion";
import type { RunningProcess } from "@/features/simulator/types";
import { queueColor } from "@/features/simulator/constants";

interface Props {
  running: RunningProcess | null;
}

export function CpuCoreStage({ running }: Props) {
  const color = running ? queueColor(running.queue_level) : "#334155";

  return (
    <div className="glass-card flex flex-col items-center justify-center p-6">
      <h2 className="mb-3 text-sm font-medium text-slate-200">CPU</h2>
      <motion.div
        layoutId={running ? `process-${running.pid}` : undefined}
        className="flex h-20 w-20 items-center justify-center rounded-xl border border-slate-600 bg-slate-900 text-lg font-bold"
        style={{ color: running ? color : "#64748b" }}
      >
        {running ? running.pid : "—"}
      </motion.div>
      {running && (
        <p className="mt-3 text-xs text-slate-500">
          Q{running.queue_level} · {running.remaining_burst} left
        </p>
      )}
    </div>
  );
}