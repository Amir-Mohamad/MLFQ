"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { GanttBlock } from "@/features/simulator/types";
import { queueColor } from "@/features/simulator/constants";

interface Props {
  blocks: GanttBlock[];
  currentTime: number;
  maxTime: number;
}

const PID_PALETTE = ["#10B981", "#06B6D4", "#F59E0B", "#8B5CF6", "#F43F5E", "#6366F1", "#EC4899", "#14B8A6"];

function pidColor(pid: string): string {
  const n = parseInt(pid.replace(/\D/g, ""), 10) || 0;
  return PID_PALETTE[n % PID_PALETTE.length];
}

export function GanttChartTimeline({ blocks, currentTime, maxTime }: Props) {
  const [colorByPid, setColorByPid] = useState(false);
  const scale = maxTime > 0 ? 100 / (maxTime + 1) : 10;
  const visible = blocks.filter((b) => b.start_time <= currentTime);

  return (
    <div className="glass-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">Gantt Timeline</h2>
        <button
          type="button"
          className="text-xs text-cyan-400 hover:underline"
          onClick={() => setColorByPid((v) => !v)}
        >
          Color by {colorByPid ? "queue" : "PID"}
        </button>
      </div>
      <div className="overflow-x-auto pb-2">
        <div className="relative min-w-[600px]">
          <div className="flex h-12 items-stretch gap-0.5">
            {visible.map((block, i) => {
              const width = (block.end_time - block.start_time) * scale;
              const bg = block.is_context_switch
                ? "#475569"
                : colorByPid
                  ? pidColor(block.pid)
                  : queueColor(Math.max(0, block.queue_level));
              return (
                <motion.div
                  key={`${block.pid}-${block.start_time}-${i}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  title={`${block.pid} [${block.start_time}-${block.end_time}] Q${block.queue_level}`}
                  className="origin-left rounded-sm border border-slate-800/80"
                  style={{
                    width: `${Math.max(width, 1.5)}%`,
                    backgroundColor: bg,
                    opacity: block.is_context_switch ? 0.5 : 1,
                  }}
                />
              );
            })}
          </div>
          <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-500">
            <span>0</span>
            <span>{currentTime}</span>
            <span>{maxTime + 1}</span>
          </div>
        </div>
      </div>
    </div>
  );
}