"""
Deterministic tick-by-tick MLFQ scheduler (OSTEP rules 1–5).
"""

from __future__ import annotations

from copy import deepcopy
from dataclasses import dataclass, field
from typing import Any

MAX_TICKS = 10_000


@dataclass
class ProcessInput:
    pid: str
    arrival_time: int
    burst_time: int
    initial_queue: int = 0


@dataclass
class ProcessState:
    pid: str
    arrival_time: int
    burst_time: int
    initial_queue: int
    remaining_burst: int
    queue_level: int
    quantum_used: int = 0
    first_run_time: int | None = None
    completion_time: int | None = None
    demotions_count: int = 0
    boosts_count: int = 0

    def to_running_dict(self, quantum_limit: int | None) -> dict[str, Any]:
        return {
            "pid": self.pid,
            "queue_level": self.queue_level,
            "remaining_burst": self.remaining_burst,
            "quantum_used": self.quantum_used,
            "quantum_limit": quantum_limit,
        }


@dataclass
class MLFQConfig:
    num_queues: int = 3
    time_quantums: list[int | None] | None = None
    priority_boost_interval: int = 12
    context_switch_overhead: int = 0

    def __post_init__(self) -> None:
        if self.num_queues < 2 or self.num_queues > 5:
            raise ValueError("num_queues must be between 2 and 5")
        if self.context_switch_overhead not in (0, 1):
            raise ValueError("context_switch_overhead must be 0 or 1")
        if self.time_quantums is None:
            if self.num_queues == 2:
                self.time_quantums = [4, None]
            elif self.num_queues == 3:
                self.time_quantums = [2, 4, None]
            elif self.num_queues == 4:
                self.time_quantums = [2, 4, 8, None]
            else:
                self.time_quantums = [2, 4, 8, 16, None]
        if len(self.time_quantums) != self.num_queues:
            raise ValueError("time_quantums length must match num_queues")

    def quantum_for(self, level: int) -> int | None:
        return self.time_quantums[level]


def _queues_snapshot(queues: list[list[str]]) -> dict[str, list[dict[str, str]]]:
    return {str(i): [{"pid": pid} for pid in queues[i]] for i in range(len(queues))}


def _merge_gantt(raw: list[dict[str, Any]]) -> list[dict[str, Any]]:
    if not raw:
        return []
    merged: list[dict[str, Any]] = []
    cur = deepcopy(raw[0])
    for block in raw[1:]:
        if (
            block["pid"] == cur["pid"]
            and block["queue_level"] == cur["queue_level"]
            and block["is_context_switch"] == cur["is_context_switch"]
            and block["start_time"] == cur["end_time"]
        ):
            cur["end_time"] = block["end_time"]
        else:
            merged.append(cur)
            cur = deepcopy(block)
    merged.append(cur)
    return merged


def _compute_metrics(
    processes: dict[str, ProcessState],
    total_time: int,
    context_switches: int,
    boosts: int,
) -> tuple[list[dict[str, Any]], dict[str, Any]]:
    metrics_list: list[dict[str, Any]] = []
    total_burst = 0
    for p in sorted(processes.values(), key=lambda x: x.pid):
        if p.completion_time is None:
            continue
        tat = p.completion_time - p.arrival_time
        waiting = tat - p.burst_time
        response = (p.first_run_time - p.arrival_time) if p.first_run_time is not None else 0
        total_burst += p.burst_time
        metrics_list.append(
            {
                "pid": p.pid,
                "arrival_time": p.arrival_time,
                "burst_time": p.burst_time,
                "initial_queue": p.initial_queue,
                "completion_time": p.completion_time,
                "turnaround_time": tat,
                "waiting_time": waiting,
                "response_time": response,
                "demotions_count": p.demotions_count,
                "boosts_count": p.boosts_count,
            }
        )
    n = len(metrics_list) or 1
    avg_tat = sum(m["turnaround_time"] for m in metrics_list) / n if metrics_list else 0
    avg_wait = sum(m["waiting_time"] for m in metrics_list) / n if metrics_list else 0
    avg_resp = sum(m["response_time"] for m in metrics_list) / n if metrics_list else 0
    cpu_busy = sum(p.burst_time for p in processes.values())
    util = (cpu_busy / total_time * 100) if total_time > 0 else 0
    throughput = len(metrics_list) / total_time if total_time > 0 else 0
    summary = {
        "avg_turnaround_time": round(avg_tat, 2),
        "avg_waiting_time": round(avg_wait, 2),
        "avg_response_time": round(avg_resp, 2),
        "cpu_utilization_percent": round(util, 2),
        "throughput": round(throughput, 4),
        "total_context_switches": context_switches,
        "total_boosts": boosts,
        "makespan": total_time,
    }
    return metrics_list, summary


def run_mlfq(
    config_dict: dict[str, Any],
    process_list: list[dict[str, Any]],
) -> dict[str, Any]:
    config = MLFQConfig(
        num_queues=config_dict.get("num_queues", 3),
        time_quantums=config_dict.get("time_quantums"),
        priority_boost_interval=config_dict.get("priority_boost_interval", 12),
        context_switch_overhead=config_dict.get("context_switch_overhead", 0),
    )
    S = config.priority_boost_interval
    nq = config.num_queues

    processes: dict[str, ProcessState] = {}
    for item in process_list:
        pid = str(item["pid"])
        initial_q = int(item.get("initial_queue", 0))
        if initial_q < 0 or initial_q >= nq:
            initial_q = 0
        processes[pid] = ProcessState(
            pid=pid,
            arrival_time=int(item["arrival_time"]),
            burst_time=int(item["burst_time"]),
            initial_queue=initial_q,
            remaining_burst=int(item["burst_time"]),
            queue_level=initial_q,
        )

    arrivals_by_time: dict[int, list[str]] = {}
    for p in processes.values():
        arrivals_by_time.setdefault(p.arrival_time, []).append(p.pid)

    queues: list[list[str]] = [[] for _ in range(nq)]
    completed: list[str] = []
    ticks: list[dict[str, Any]] = []
    gantt_raw: list[dict[str, Any]] = []
    running_pid: str | None = None
    context_switches = 0
    total_boosts = 0
    time = 0

    def all_done() -> bool:
        return len(completed) == len(processes)

    def enqueue(pid: str, level: int, to_front: bool = False) -> None:
        if to_front and queues[level] and queues[level][0] != pid:
            queues[level].insert(0, pid)
        elif pid not in queues[level]:
            queues[level].append(pid)

    def remove_from_queues(pid: str) -> None:
        for q in queues:
            while pid in q:
                q.remove(pid)

    def highest_ready_queue() -> int | None:
        for i in range(nq):
            if queues[i]:
                return i
        return None

    def select_pid() -> str | None:
        hq = highest_ready_queue()
        if hq is None:
            return None
        return queues[hq][0]

    while not all_done() and time < MAX_TICKS:
        events: list[dict[str, str]] = []
        running_at_tick_start = running_pid

        # Arrivals (Rule 3)
        for pid in sorted(arrivals_by_time.get(time, []), key=lambda x: x):
            p = processes[pid]
            if p.completion_time is not None:
                continue
            p.queue_level = p.initial_queue
            p.quantum_used = 0
            remove_from_queues(pid)
            enqueue(pid, p.queue_level)
            events.append(
                {
                    "badge": f"{pid} arrived (Q{p.queue_level})",
                    "rule": "Rule 3",
                }
            )
            if running_pid is not None:
                rp = processes[running_pid]
                if p.queue_level < rp.queue_level:
                    events.append(
                        {
                            "badge": f"Preemption: {pid} takes CPU from {running_pid}",
                            "rule": "Rule 1",
                        }
                    )
                    enqueue(running_pid, rp.queue_level, to_front=True)
                    running_pid = None

        # Priority boost (Rule 5) — only arrived jobs; Q0 waiters ordered Q1 → Q2 → … → Q0
        if S > 0 and time > 0 and time % S == 0:
            total_boosts += 1
            boosted_waiters: list[str] = []
            for level in range(1, nq):
                for pid in queues[level]:
                    p = processes[pid]
                    if p.arrival_time <= time and p.completion_time is None:
                        boosted_waiters.append(pid)
            for pid in queues[0]:
                if pid == running_pid:
                    continue
                p = processes[pid]
                if p.arrival_time <= time and p.completion_time is None:
                    boosted_waiters.append(pid)

            for q in queues:
                q.clear()

            for pid, p in processes.items():
                if p.completion_time is not None or p.arrival_time > time:
                    continue
                p.queue_level = 0
                p.quantum_used = 0
                p.boosts_count += 1

            queues[0] = boosted_waiters

            if running_pid is not None:
                rp = processes[running_pid]
                if rp.arrival_time <= time and rp.completion_time is None:
                    rp.queue_level = 0
                    rp.quantum_used = 0

            events.append(
                {
                    "badge": "Priority boost — all jobs moved to Q0",
                    "rule": "Rule 5",
                }
            )

        # Dispatch / preemption (Rules 1 & 2)
        candidate = select_pid()
        if candidate is not None:
            cand = processes[candidate]
            if running_pid is None:
                if candidate in queues[cand.queue_level]:
                    queues[cand.queue_level].pop(0)
                running_pid = candidate
            elif running_pid != candidate:
                rp = processes[running_pid]
                cp = processes[candidate]
                if cp.queue_level < rp.queue_level:
                    events.append(
                        {
                            "badge": f"Preemption: {candidate} takes CPU from {running_pid}",
                            "rule": "Rule 1",
                        }
                    )
                    enqueue(running_pid, rp.queue_level, to_front=True)
                    if candidate in queues[cp.queue_level]:
                        queues[cp.queue_level].pop(0)
                    running_pid = candidate
                elif cp.queue_level == rp.queue_level and candidate != running_pid:
                    pass

        if running_pid is None:
            candidate = select_pid()
            if candidate is not None:
                cand = processes[candidate]
                if candidate in queues[cand.queue_level]:
                    queues[cand.queue_level].pop(0)
                running_pid = candidate

        if (
            config.context_switch_overhead == 1
            and running_at_tick_start != running_pid
            and (running_at_tick_start is not None or running_pid is not None)
            and time > 0
        ):
            context_switches += 1
            gantt_raw.append(
                {
                    "pid": "CS",
                    "queue_level": -1,
                    "start_time": time,
                    "end_time": time + 1,
                    "is_context_switch": True,
                }
            )
            events.append({"badge": "Context switch (1 tick)", "rule": "Rule 1"})
            ticks.append(
                {
                    "time": time,
                    "running_process": None,
                    "queues": _queues_snapshot(queues),
                    "completed_processes": list(completed),
                    "events": events.copy(),
                }
            )
            time += 1
            if all_done() or time >= MAX_TICKS:
                continue
            events = []

        queues_for_snapshot = deepcopy(queues)
        running_snapshot = None

        if running_pid is not None:
            p = processes[running_pid]
            q_limit = config.quantum_for(p.queue_level)
            running_snapshot = p.to_running_dict(q_limit)

            if p.first_run_time is None:
                p.first_run_time = time

            gantt_raw.append(
                {
                    "pid": p.pid,
                    "queue_level": p.queue_level,
                    "start_time": time,
                    "end_time": time + 1,
                    "is_context_switch": False,
                }
            )

            p.remaining_burst -= 1
            p.quantum_used += 1

            if p.remaining_burst == 0:
                p.completion_time = time + 1
                completed.append(p.pid)
                running_pid = None
                events.append(
                    {
                        "badge": f"{p.pid} finished",
                        "rule": "Rule 2",
                    }
                )
            elif q_limit is not None and p.quantum_used >= q_limit:
                old_level = p.queue_level
                if old_level < nq - 1:
                    p.queue_level = old_level + 1
                    p.demotions_count += 1
                    p.quantum_used = 0
                    enqueue(p.pid, p.queue_level)
                    running_pid = None
                    events.append(
                        {
                            "badge": f"Demotion: {p.pid} Q{old_level} → Q{p.queue_level}",
                            "rule": "Rule 4",
                        }
                    )
                else:
                    p.quantum_used = 0
                    events.append(
                        {
                            "badge": f"{p.pid} hit quantum limit on Q{old_level} (lowest queue)",
                            "rule": "Rule 2",
                        }
                    )
        elif not events:
            events.append({"badge": "CPU idle", "rule": "Rule 1"})

        ticks.append(
            {
                "time": time,
                "running_process": running_snapshot,
                "queues": _queues_snapshot(queues_for_snapshot),
                "completed_processes": list(completed),
                "events": events,
            }
        )
        time += 1

    makespan = time
    process_metrics, summary_metrics = _compute_metrics(
        processes, makespan, context_switches, total_boosts
    )
    return {
        "ticks": ticks,
        "gantt_blocks": _merge_gantt(gantt_raw),
        "process_metrics": process_metrics,
        "summary_metrics": summary_metrics,
        "config": {
            "num_queues": config.num_queues,
            "time_quantums": config.time_quantums,
            "priority_boost_interval": config.priority_boost_interval,
            "context_switch_overhead": config.context_switch_overhead,
        },
    }