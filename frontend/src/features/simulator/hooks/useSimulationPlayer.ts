"use client";

import { useCallback, useEffect, useState } from "react";
import type { SimulationResult } from "@/features/simulator/types";

export type PlaybackSpeed = 0.5 | 1 | 2 | 4;

export function useSimulationPlayer(result: SimulationResult | null) {
  const maxTick = result ? Math.max(0, result.ticks.length - 1) : 0;
  const [tickIndex, setTickIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);

  useEffect(() => {
    setTickIndex(0);
    setPlaying(false);
  }, [result]);

  useEffect(() => {
    if (!playing || !result) return;
    const ms = 1000 / speed;
    const id = setInterval(() => {
      setTickIndex((i) => {
        if (i >= maxTick) {
          setPlaying(false);
          return i;
        }
        return i + 1;
      });
    }, ms);
    return () => clearInterval(id);
  }, [playing, speed, result, maxTick]);

  const stepForward = useCallback(() => setTickIndex((i) => Math.min(i + 1, maxTick)), [maxTick]);
  const stepBackward = useCallback(() => setTickIndex((i) => Math.max(i - 1, 0)), []);
  const reset = useCallback(() => {
    setTickIndex(0);
    setPlaying(false);
  }, []);

  const currentTick = result?.ticks[tickIndex] ?? null;

  return {
    tickIndex,
    setTickIndex,
    maxTick,
    currentTick,
    playing,
    setPlaying,
    speed,
    setSpeed,
    stepForward,
    stepBackward,
    reset,
  };
}