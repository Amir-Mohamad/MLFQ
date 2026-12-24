"use client";

import { Pause, Play, SkipBack, SkipForward } from "lucide-react";

interface Props {
  tickIndex: number;
  maxTick: number;
  playing: boolean;
  onPlayPause: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  onReset: () => void;
  onScrub: (index: number) => void;
  disabled?: boolean;
}

export function PlaybackControls({
  tickIndex,
  maxTick,
  playing,
  onPlayPause,
  onStepBack,
  onStepForward,
  onReset,
  onScrub,
  disabled,
}: Props) {
  if (disabled) {
    return null;
  }

  return (
    <div className="glass-card p-3">
      <div className="mb-2 flex items-center justify-center gap-2">
        <button type="button" className="btn-ghost text-xs" onClick={onReset}>
          Start
        </button>
        <button type="button" className="btn-ghost" onClick={onStepBack} disabled={tickIndex === 0}>
          <SkipBack className="h-4 w-4" />
        </button>
        <button type="button" className="btn-primary px-3" onClick={onPlayPause}>
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>
        <button type="button" className="btn-ghost" onClick={onStepForward} disabled={tickIndex >= maxTick}>
          <SkipForward className="h-4 w-4" />
        </button>
        <span className="font-mono text-xs text-slate-500">
          {tickIndex}/{maxTick}
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={maxTick}
        value={tickIndex}
        onChange={(e) => onScrub(Number(e.target.value))}
        className="w-full accent-emerald-500"
      />
    </div>
  );
}