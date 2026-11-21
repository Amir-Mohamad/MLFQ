"""Run MLFQ, FCFS, SJF, and Round Robin on the same workload."""

from __future__ import annotations

from typing import Any

from apps.simulator.services.mlfq_engine import run_mlfq

MAX_TICKS = 10_000


def _summary_from_trace(
    processes: list[dict[str, Any]],
    completion: dict[str, int],
    first_run: dict[str, int],
    makespan: int,
) -> dict[str, Any]:
    metrics = []
    for p in processes:
        pid = str(p["pid"])
        if pid not in completion:
            continue
        at = int(p["arrival_time"])
        bt = int(p["burst_time"])
        ct = completion[pid]
        fr = first_run.get(pid, at)
        tat = ct - at
        metrics.append(
            {
                "pid": pid,
                "turnaround_time": tat,
                "waiting_time": tat - bt,
                "response_time": fr - at,
            }
        )
    n = len(metrics) or 1
    total_burst = sum(int(p["burst_time"]) for p in processes)
    return {
        "avg_turnaround_time": round(sum(m["turnaround_time"] for m in metrics) / n, 2),
        "avg_waiting_time": round(sum(m["waiting_time"] for m in metrics) / n, 2),
        "avg_response_time": round(sum(m["response_time"] for m in metrics) / n, 2),
        "cpu_utilization_percent": round((total_burst / makespan * 100) if makespan else 0, 2),
        "throughput": round(len(metrics) / makespan, 4) if makespan else 0,
        "makespan": makespan,
        "process_metrics": metrics,
    }


def run_fcfs(processes: list[dict[str, Any]]) -> dict[str, Any]:
    procs = sorted(
        [{"pid": str(p["pid"]), "arrival_time": int(p["arrival_time"]), "burst_time": int(p["burst_time"])} for p in processes],
        key=lambda x: (x["arrival_time"], x["pid"]),
    )
    time = 0
    completion: dict[str, int] = {}
    first_run: dict[str, int] = {}
    ready_idx = 0
    remaining = {p["pid"]: p["burst_time"] for p in procs}
    while len(completion) < len(procs) and time < MAX_TICKS:
        while ready_idx < len(procs) and procs[ready_idx]["arrival_time"] <= time:
            ready_idx += 1
        runnable = [p for p in procs if p["pid"] not in completion and p["arrival_time"] <= time]
        if not runnable:
            time += 1
            continue
        current = min(runnable, key=lambda x: (x["arrival_time"], x["pid"]))
        pid = current["pid"]
        if pid not in first_run:
            first_run[pid] = time
        remaining[pid] -= 1
        if remaining[pid] <= 0:
            completion[pid] = time + 1
        time += 1
    return {"algorithm": "FCFS", "summary_metrics": _summary_from_trace(procs, completion, first_run, time)}


def run_sjf(processes: list[dict[str, Any]]) -> dict[str, Any]:
    procs = [
        {"pid": str(p["pid"]), "arrival_time": int(p["arrival_time"]), "burst_time": int(p["burst_time"])}
        for p in processes
    ]
    time = 0
    completion: dict[str, int] = {}
    first_run: dict[str, int] = {}
    remaining = {p["pid"]: p["burst_time"] for p in procs}
    while len(completion) < len(procs) and time < MAX_TICKS:
        runnable = [p for p in procs if p["pid"] not in completion and p["arrival_time"] <= time]
        if not runnable:
            time += 1
            continue
        current = min(runnable, key=lambda x: (remaining[x["pid"]], x["arrival_time"], x["pid"]))
        pid = current["pid"]
        if pid not in first_run:
            first_run[pid] = time
        remaining[pid] -= 1
        if remaining[pid] <= 0:
            completion[pid] = time + 1
        time += 1
    return {"algorithm": "SJF", "summary_metrics": _summary_from_trace(procs, completion, first_run, time)}


def run_round_robin(processes: list[dict[str, Any]], quantum: int) -> dict[str, Any]:
    procs = [
        {"pid": str(p["pid"]), "arrival_time": int(p["arrival_time"]), "burst_time": int(p["burst_time"])}
        for p in processes
    ]
    time = 0
    completion: dict[str, int] = {}
    first_run: dict[str, int] = {}
    remaining = {p["pid"]: p["burst_time"] for p in procs}
    queue: list[str] = []
    arrived: set[str] = set()
    while len(completion) < len(procs) and time < MAX_TICKS:
        for p in sorted(procs, key=lambda x: (x["arrival_time"], x["pid"])):
            if p["arrival_time"] == time and p["pid"] not in arrived:
                arrived.add(p["pid"])
                queue.append(p["pid"])
        if not queue:
            time += 1
            continue
        pid = queue.pop(0)
        if pid in completion:
            continue
        if pid not in first_run:
            first_run[pid] = time
        slice_q = min(quantum, remaining[pid])
        for _ in range(slice_q):
            remaining[pid] -= 1
            time += 1
            for p in sorted(procs, key=lambda x: (x["arrival_time"], x["pid"])):
                if p["arrival_time"] == time and p["pid"] not in arrived:
                    arrived.add(p["pid"])
                    queue.append(p["pid"])
            if remaining[pid] <= 0:
                completion[pid] = time
                break
        if pid not in completion:
            queue.append(pid)
    return {"algorithm": "Round Robin", "summary_metrics": _summary_from_trace(procs, completion, first_run, time)}


def run_comparison(
    config_dict: dict[str, Any],
    process_list: list[dict[str, Any]],
) -> dict[str, Any]:
    mlfq_result = run_mlfq(config_dict, process_list)
    quanta = config_dict.get("time_quantums") or [2, 4, None]
    q0 = quanta[0] if quanta[0] is not None else 2
    return {
        "mlfq": {
            "algorithm": "MLFQ",
            "summary_metrics": mlfq_result["summary_metrics"],
            "process_metrics": mlfq_result["process_metrics"],
        },
        "fcfs": run_fcfs(process_list),
        "sjf": run_sjf(process_list),
        "round_robin": run_round_robin(process_list, int(q0)),
    }