"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { TickEvent } from "@/features/simulator/types";

interface Props {
  events: TickEvent[];
  time: number | null;
}

const ruleColors: Record<string, string> = {
  "Rule 1": "text-cyan-400 border-cyan-500/30",
  "Rule 2": "text-amber-400 border-amber-500/30",
  "Rule 3": "text-emerald-400 border-emerald-500/30",
  "Rule 4": "text-violet-400 border-violet-500/30",
  "Rule 5": "text-rose-400 border-rose-500/30",
};

export function RuleInspectorPanel({ events, time }: Props) {
  return (
    <div className="glass-card flex max-h-64 flex-col p-4">
      <h2 className="mb-3 text-sm font-medium text-slate-200">This step</h2>
      {time === null ? (
        <p className="text-sm text-slate-500">Run first, then scrub or play to see what happened each tick.</p>
      ) : (
        <ul className="flex flex-1 flex-col gap-2 overflow-y-auto">
          <AnimatePresence mode="popLayout">
            {events.length === 0 ? (
              <motion.li key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-slate-500">
                Nothing special at t={time}
              </motion.li>
            ) : (
              events.map((ev, i) => (
                <motion.li
                  key={`${time}-${ev.badge}-${i}`}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className={`rounded-lg border bg-slate-900/50 px-3 py-2 text-sm ${ruleColors[ev.rule] ?? "text-slate-300 border-slate-700"}`}
                >
                  <span className="mr-2 text-[10px] text-slate-500">{ev.rule}</span>
                  {ev.badge}
                </motion.li>
              ))
            )}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}