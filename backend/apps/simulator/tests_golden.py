"""Golden / edge-case audit suite for MLFQ engine."""

from django.test import SimpleTestCase

from apps.simulator.services.mlfq_engine import run_mlfq

GOLDEN_CONFIG = {
    "num_queues": 3,
    "time_quantums": [2, 4, None],
    "priority_boost_interval": 19,
    "context_switch_overhead": 0,
}

GOLDEN_PROCESSES = [
    {"pid": "P1", "arrival_time": 0, "burst_time": 10},
    {"pid": "P2", "arrival_time": 2, "burst_time": 2},
    {"pid": "P3", "arrival_time": 5, "burst_time": 1},
    {"pid": "P4", "arrival_time": 10, "burst_time": 7},
    {"pid": "P5", "arrival_time": 10, "burst_time": 4},
    {"pid": "P6", "arrival_time": 26, "burst_time": 2},
]

EXPECTED_GANTT = [
    (0, 2, "P1", 0),
    (2, 4, "P2", 0),
    (4, 5, "P1", 1),
    (5, 6, "P3", 0),
    (6, 9, "P1", 1),
    (9, 10, "P1", 2),
    (10, 12, "P4", 0),
    (12, 14, "P5", 0),
    (14, 18, "P4", 1),
    (18, 19, "P5", 1),
    (19, 20, "P5", 0),
    (20, 22, "P1", 0),
    (22, 23, "P4", 0),
    (23, 24, "P1", 1),
    (26, 28, "P6", 0),
]

EXPECTED_METRICS = {
    "P1": {"completion_time": 24, "turnaround_time": 24, "waiting_time": 14, "response_time": 0, "demotions_count": 3, "boosts_count": 1},
    "P2": {"completion_time": 4, "turnaround_time": 2, "waiting_time": 0, "response_time": 0, "demotions_count": 0, "boosts_count": 0},
    "P3": {"completion_time": 6, "turnaround_time": 1, "waiting_time": 0, "response_time": 0, "demotions_count": 0, "boosts_count": 0},
    "P4": {"completion_time": 23, "turnaround_time": 13, "waiting_time": 6, "response_time": 0, "demotions_count": 2, "boosts_count": 1},
    "P5": {"completion_time": 20, "turnaround_time": 10, "waiting_time": 6, "response_time": 2, "demotions_count": 1, "boosts_count": 1},
    "P6": {"completion_time": 28, "turnaround_time": 2, "waiting_time": 0, "response_time": 0, "demotions_count": 0, "boosts_count": 0},
}


def _gantt_exec_blocks(result):
    return [
        (b["start_time"], b["end_time"], b["pid"], b["queue_level"])
        for b in result["gantt_blocks"]
        if not b["is_context_switch"]
    ]


class GoldenMLFQTests(SimpleTestCase):
    def setUp(self):
        self.result = run_mlfq(GOLDEN_CONFIG, GOLDEN_PROCESSES)

    def test_gantt_trace(self):
        self.assertEqual(_gantt_exec_blocks(self.result), EXPECTED_GANTT)

    def test_per_process_metrics(self):
        by_pid = {m["pid"]: m for m in self.result["process_metrics"]}
        for pid, exp in EXPECTED_METRICS.items():
            with self.subTest(pid=pid):
                m = by_pid[pid]
                for key, val in exp.items():
                    self.assertEqual(m[key], val, f"{pid}.{key}")

    def test_summary_metrics(self):
        s = self.result["summary_metrics"]
        self.assertEqual(s["makespan"], 28)
        self.assertEqual(s["avg_turnaround_time"], 8.67)
        self.assertEqual(s["avg_waiting_time"], 4.33)
        self.assertAlmostEqual(s["avg_response_time"], 0.33)
        self.assertEqual(s["cpu_utilization_percent"], 92.86)
        self.assertEqual(s["throughput"], 0.2143)
        self.assertEqual(s["total_boosts"], 1)

    def test_idle_gap_before_p6(self):
        idle_times = [
            t["time"]
            for t in self.result["ticks"]
            if any("idle" in e["badge"].lower() for e in t["events"])
        ]
        self.assertEqual(idle_times, [24, 25])

    def test_p2_completes_at_quantum_not_demoted(self):
        m = next(x for x in self.result["process_metrics"] if x["pid"] == "P2")
        self.assertEqual(m["demotions_count"], 0)
        self.assertEqual(m["completion_time"], 4)

    def test_p1_preserves_q1_allotment_after_p3_preemption(self):
        tick6 = self.result["ticks"][6]
        self.assertEqual(tick6["running_process"]["pid"], "P1")
        self.assertEqual(tick6["running_process"]["quantum_used"], 1)

    def test_boost_q1_before_q2_order_at_tick_19(self):
        tick19 = self.result["ticks"][19]
        q0 = [p["pid"] for p in tick19["queues"]["0"]]
        self.assertEqual(q0, ["P1", "P4"])


class EdgeCaseMLFQTests(SimpleTestCase):
    def test_boost_disabled_fcfs_q2_finish_order(self):
        cfg = {**GOLDEN_CONFIG, "priority_boost_interval": 0}
        r = run_mlfq(cfg, GOLDEN_PROCESSES)
        by_pid = {m["pid"]: m["completion_time"] for m in r["process_metrics"]}
        self.assertEqual(by_pid["P5"], 20)
        self.assertEqual(by_pid["P1"], 23)
        self.assertEqual(by_pid["P4"], 24)
        self.assertEqual(by_pid["P6"], 28)
        idle = [t["time"] for t in r["ticks"] if any("idle" in e["badge"].lower() for e in t["events"])]
        self.assertEqual(idle, [24, 25])

    def test_context_switch_between_p1_and_p2(self):
        cfg = {
            "num_queues": 3,
            "time_quantums": [2, 4, None],
            "priority_boost_interval": 12,
            "context_switch_overhead": 1,
        }
        procs = [
            {"pid": "P1", "arrival_time": 0, "burst_time": 2},
            {"pid": "P2", "arrival_time": 0, "burst_time": 2},
        ]
        r = run_mlfq(cfg, procs)
        self.assertEqual(r["summary_metrics"]["total_context_switches"], 1)
        self.assertEqual(r["summary_metrics"]["cpu_utilization_percent"], 80.0)
        self.assertEqual(r["summary_metrics"]["makespan"], 5)
        cs = [b for b in r["gantt_blocks"] if b["is_context_switch"]]
        self.assertEqual(len(cs), 1)
        self.assertEqual(cs[0]["start_time"], 2)

    def test_convoy_tick1_snapshot_not_double_placed(self):
        r = run_mlfq(
            {"num_queues": 3, "time_quantums": [2, 4, None], "priority_boost_interval": 12, "context_switch_overhead": 0},
            [{"pid": "P1", "arrival_time": 0, "burst_time": 18}, {"pid": "P2", "arrival_time": 1, "burst_time": 2}],
        )
        t1 = r["ticks"][1]
        self.assertEqual(t1["running_process"]["pid"], "P1")
        in_q1 = "P1" in [p["pid"] for p in t1["queues"].get("1", [])]
        self.assertFalse(in_q1)
        self.assertEqual([p["pid"] for p in t1["queues"]["0"]], ["P2"])

    def test_tick_index_matches_time_field(self):
        r = run_mlfq(GOLDEN_CONFIG, GOLDEN_PROCESSES)
        for i, tick in enumerate(r["ticks"]):
            self.assertEqual(tick["time"], i)