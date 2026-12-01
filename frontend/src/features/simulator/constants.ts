export const QUEUE_COLORS = ["#10B981", "#F59E0B", "#8B5CF6", "#6366F1", "#EC4899"];

export function queueColor(level: number): string {
  return QUEUE_COLORS[level % QUEUE_COLORS.length];
}

export const DEFAULT_CONFIG = {
  num_queues: 3,
  time_quantums: [2, 4, null] as (number | null)[],
  priority_boost_interval: 12,
  context_switch_overhead: 0,
};

export const DEFAULT_PROCESSES = [
  { pid: "P1", arrival_time: 0, burst_time: 8, initial_queue: 0 },
  { pid: "P2", arrival_time: 1, burst_time: 4, initial_queue: 0 },
  { pid: "P3", arrival_time: 2, burst_time: 2, initial_queue: 0 },
];