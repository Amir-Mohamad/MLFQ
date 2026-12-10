from django.test import SimpleTestCase, TestCase
from django.urls import reverse
from rest_framework.test import APIClient

from apps.simulator.services.comparison_engine import run_comparison, run_fcfs, run_sjf
from apps.simulator.services.mlfq_engine import run_mlfq


class MLFQEngineTests(SimpleTestCase):
    def test_demotion_rule4(self):
        config = {
            "num_queues": 3,
            "time_quantums": [2, 4, None],
            "priority_boost_interval": 0,
            "context_switch_overhead": 0,
        }
        processes = [{"pid": "P1", "arrival_time": 0, "burst_time": 5, "initial_queue": 0}]
        result = run_mlfq(config, processes)
        demotions = [e for t in result["ticks"] for e in t["events"] if "Demotion" in e["badge"]]
        self.assertTrue(any("Rule 4" in e["rule"] for e in demotions))
        self.assertEqual(result["process_metrics"][0]["demotions_count"], 1)

    def test_priority_boost_rule5(self):
        config = {
            "num_queues": 3,
            "time_quantums": [2, 4, None],
            "priority_boost_interval": 4,
            "context_switch_overhead": 0,
        }
        processes = [{"pid": "P1", "arrival_time": 0, "burst_time": 12, "initial_queue": 0}]
        result = run_mlfq(config, processes)
        boosts = [e for t in result["ticks"] for e in t["events"] if "Priority boost" in e["badge"]]
        self.assertGreater(len(boosts), 0)
        self.assertEqual(boosts[0]["rule"], "Rule 5")

    def test_preemption_on_arrival(self):
        config = {
            "num_queues": 3,
            "time_quantums": [2, 4, None],
            "priority_boost_interval": 0,
            "context_switch_overhead": 0,
        }
        processes = [
            {"pid": "P1", "arrival_time": 0, "burst_time": 8, "initial_queue": 1},
            {"pid": "P2", "arrival_time": 1, "burst_time": 2, "initial_queue": 0},
        ]
        result = run_mlfq(config, processes)
        preempt = [e for t in result["ticks"] for e in t["events"] if "Preemption" in e["badge"]]
        self.assertGreater(len(preempt), 0)

    def test_metric_formulas(self):
        config = {
            "num_queues": 2,
            "time_quantums": [10, None],
            "priority_boost_interval": 0,
            "context_switch_overhead": 0,
        }
        processes = [{"pid": "P1", "arrival_time": 0, "burst_time": 4, "initial_queue": 0}]
        result = run_mlfq(config, processes)
        m = result["process_metrics"][0]
        self.assertEqual(m["turnaround_time"], m["completion_time"] - m["arrival_time"])
        self.assertEqual(m["waiting_time"], m["turnaround_time"] - m["burst_time"])
        self.assertGreaterEqual(m["response_time"], 0)


class ComparisonTests(SimpleTestCase):
    def test_comparison_four_algorithms(self):
        config = {"num_queues": 3, "time_quantums": [2, 4, None], "priority_boost_interval": 12}
        processes = [
            {"pid": "P1", "arrival_time": 0, "burst_time": 5},
            {"pid": "P2", "arrival_time": 1, "burst_time": 3},
        ]
        out = run_comparison(config, processes)
        self.assertIn("mlfq", out)
        self.assertIn("fcfs", out)
        self.assertIn("sjf", out)
        self.assertIn("round_robin", out)


class APITests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_run_endpoint(self):
        url = reverse("simulator-run")
        payload = {
            "config": {"num_queues": 3, "time_quantums": [2, 4, None], "priority_boost_interval": 12},
            "processes": [{"pid": "P1", "arrival_time": 0, "burst_time": 3}],
        }
        resp = self.client.post(url, payload, format="json")
        self.assertEqual(resp.status_code, 200)
        self.assertIn("ticks", resp.json())

    def test_presets_endpoint(self):
        url = reverse("simulator-presets")
        resp = self.client.get(url)
        self.assertEqual(resp.status_code, 200)
        self.assertGreaterEqual(len(resp.json()["presets"]), 5)