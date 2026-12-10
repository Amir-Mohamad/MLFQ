"use client";

import { Pause, Play, RotateCcw, SkipBack, SkipForward } from "lucide-react";
import type { PlaybackSpeed } from "@/features/simulator/hooks/useSimulationPlayer";

interface Props {
  tickIndex: number;
  maxTick: number;
  playing: boolean;
  speed: PlaybackSpeed;
  onPlayPause: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  onReset: () => void;
  onScrub: (index: number) => void;
  onSpeedChange: (s: PlaybackSpeed) => void;
  disabled?: boolean;
}

const SPEEDS: PlaybackSpeed[] = [0.5, 1, 2, 4];

export function PlaybackControls({
  tickIndex,
  maxTick,
  playing,
  speed,
  onPlayPause,
  onStepBack,
  onStepForward,
  onReset,
  onScrub,
  onSpeedChange,
  disabled,
}: Props) {
  return (
    <div className="glass-card p-4">
      <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
        <button type="button" className="btn-ghost" onClick={onReset} disabled={disabled} aria-label="Reset">
          <RotateCcw className="h-4 w-4" />
        </button>
        <button type="button" className="btn-ghost" onClick={onStepBack} disabled={disabled || tickIndex === 0}>
          <SkipBack className="h-4 w-4" />
        </button>
        <button type="button" className="btn-primary px-4" onClick={onPlayPause} disabled={disabled}>
          {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
        </button>
        <button type="button" className="btn-ghost" onClick={onStepForward} disabled={disabled || tickIndex >= maxTick}>
          <SkipForward className="h-4 w-4" />
        </button>
        <div className="flex gap-1">
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              className={`rounded px-2 py-1 text-xs ${speed === s ? "bg-emerald-600 text-white" : "bg-slate-800 text-slate-400"}`}
              onClick={() => onSpeedChange(s)}
              disabled={disabled}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>
      <input
        type="range"
        min={0}
        max={maxTick}
        value={tickIndex}
        disabled={disabled}
        onChange={(e) => onScrub(Number(e.target.value))}
        className="w-full accent-emerald-500"
      />
      <p className="mt-1 text-center font-mono text-xs text-slate-400">
        Step {tickIndex} of {maxTick}
      </p>
    </div>
  );
}