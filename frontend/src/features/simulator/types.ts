export interface ProcessInput {
  pid: string;
  arrival_time: number;
  burst_time: number;
  initial_queue?: number;
}

export interface SimulatorConfig {
  num_queues: number;
  time_quantums?: (number | null)[];
  priority_boost_interval: number;
  context_switch_overhead: number;
}

export interface SimulationInput {
  config: SimulatorConfig;
  processes: ProcessInput[];
}

export interface TickEvent {
  badge: string;
  rule: string;
}

export interface RunningProcess {
  pid: string;
  queue_level: number;
  remaining_burst: number;
  quantum_used: number;
  quantum_limit: number | null;
}

export interface TickSnapshot {
  time: number;
  running_process: RunningProcess | null;
  queues: Record<string, { pid: string }[]>;
  completed_processes: string[];
  events: TickEvent[];
}

export interface GanttBlock {
  pid: string;
  queue_level: number;
  start_time: number;
  end_time: number;
  is_context_switch: boolean;
}

export interface ProcessMetrics {
  pid: string;
  arrival_time: number;
  burst_time: number;
  initial_queue: number;
  completion_time: number;
  turnaround_time: number;
  waiting_time: number;
  response_time: number;
  demotions_count: number;
  boosts_count: number;
}

export interface SummaryMetrics {
  avg_turnaround_time: number;
  avg_waiting_time: number;
  avg_response_time: number;
  cpu_utilization_percent: number;
  throughput: number;
  total_context_switches: number;
  total_boosts: number;
  makespan: number;
}

export interface SimulationResult {
  ticks: TickSnapshot[];
  gantt_blocks: GanttBlock[];
  process_metrics: ProcessMetrics[];
  summary_metrics: SummaryMetrics;
  config: SimulatorConfig;
}

export interface Preset {
  slug: string;
  name: string;
  description: string;
  config: SimulatorConfig;
  processes: ProcessInput[];
}

export interface PresetListResponse {
  presets: Preset[];
}

export interface AlgorithmSummary {
  algorithm: string;
  summary_metrics: SummaryMetrics & { process_metrics?: ProcessMetrics[] };
}

export interface ComparisonResult {
  mlfq: AlgorithmSummary;
  fcfs: AlgorithmSummary;
  sjf: AlgorithmSummary;
  round_robin: AlgorithmSummary;
}