"""Bundled demo workloads for the UI."""

PRESET_DEFINITIONS: list[dict] = [
    {
        "slug": "convoy-interactive",
        "name": "Long job + short jobs",
        "description": "P1 runs 18 ticks; P2–P4 show up later with burst 2.",
        "sort_order": 1,
        "config_json": {
            "num_queues": 3,
            "time_quantums": [2, 4, None],
            "priority_boost_interval": 12,
            "context_switch_overhead": 0,
        },
        "processes_json": [
            {"pid": "P1", "arrival_time": 0, "burst_time": 18, "initial_queue": 0},
            {"pid": "P2", "arrival_time": 1, "burst_time": 2, "initial_queue": 0},
            {"pid": "P3", "arrival_time": 2, "burst_time": 2, "initial_queue": 0},
            {"pid": "P4", "arrival_time": 3, "burst_time": 2, "initial_queue": 0},
        ],
    },
    {
        "slug": "starvation-boost",
        "name": "Starvation + boost",
        "description": "Big P1 gets stuck low; boost every 12 ticks.",
        "sort_order": 2,
        "config_json": {
            "num_queues": 3,
            "time_quantums": [2, 4, None],
            "priority_boost_interval": 12,
            "context_switch_overhead": 0,
        },
        "processes_json": [
            {"pid": "P1", "arrival_time": 0, "burst_time": 20, "initial_queue": 0},
            {"pid": "P2", "arrival_time": 1, "burst_time": 3, "initial_queue": 0},
            {"pid": "P3", "arrival_time": 3, "burst_time": 3, "initial_queue": 0},
            {"pid": "P4", "arrival_time": 5, "burst_time": 3, "initial_queue": 0},
        ],
    },
    {
        "slug": "cascading-demotion",
        "name": "Demotions",
        "description": "Four processes, boost off — watch Q0→Q1→Q2.",
        "sort_order": 3,
        "config_json": {
            "num_queues": 3,
            "time_quantums": [2, 4, None],
            "priority_boost_interval": 0,
            "context_switch_overhead": 0,
        },
        "processes_json": [
            {"pid": "P1", "arrival_time": 0, "burst_time": 8, "initial_queue": 0},
            {"pid": "P2", "arrival_time": 1, "burst_time": 6, "initial_queue": 0},
            {"pid": "P3", "arrival_time": 2, "burst_time": 10, "initial_queue": 0},
            {"pid": "P4", "arrival_time": 3, "burst_time": 4, "initial_queue": 0},
        ],
    },
    {
        "slug": "mixed-initial-priorities",
        "name": "Different starting queues",
        "description": "Some jobs don't all start in Q0.",
        "sort_order": 4,
        "config_json": {
            "num_queues": 3,
            "time_quantums": [2, 4, None],
            "priority_boost_interval": 15,
            "context_switch_overhead": 0,
        },
        "processes_json": [
            {"pid": "P1", "arrival_time": 0, "burst_time": 6, "initial_queue": 0},
            {"pid": "P2", "arrival_time": 0, "burst_time": 6, "initial_queue": 1},
            {"pid": "P3", "arrival_time": 1, "burst_time": 6, "initial_queue": 2},
            {"pid": "P4", "arrival_time": 2, "burst_time": 4, "initial_queue": 0},
        ],
    },
    {
        "slug": "stress-8-process",
        "name": "8 processes",
        "description": "Messy arrivals — good for clicking compare.",
        "sort_order": 5,
        "config_json": {
            "num_queues": 3,
            "time_quantums": [2, 4, None],
            "priority_boost_interval": 12,
            "context_switch_overhead": 1,
        },
        "processes_json": [
            {"pid": "P1", "arrival_time": 0, "burst_time": 10, "initial_queue": 0},
            {"pid": "P2", "arrival_time": 1, "burst_time": 2, "initial_queue": 0},
            {"pid": "P3", "arrival_time": 2, "burst_time": 7, "initial_queue": 0},
            {"pid": "P4", "arrival_time": 3, "burst_time": 3, "initial_queue": 0},
            {"pid": "P5", "arrival_time": 4, "burst_time": 5, "initial_queue": 0},
            {"pid": "P6", "arrival_time": 5, "burst_time": 2, "initial_queue": 0},
            {"pid": "P7", "arrival_time": 6, "burst_time": 8, "initial_queue": 0},
            {"pid": "P8", "arrival_time": 7, "burst_time": 2, "initial_queue": 0},
        ],
    },
]


def seed_presets(SimulationPreset) -> int:
    """Idempotently seed presets; returns count created."""
    created = 0
    for data in PRESET_DEFINITIONS:
        _, was_created = SimulationPreset.objects.update_or_create(
            slug=data["slug"],
            defaults={
                "name": data["name"],
                "description": data["description"],
                "config_json": data["config_json"],
                "processes_json": data["processes_json"],
                "sort_order": data["sort_order"],
            },
        )
        if was_created:
            created += 1
    return created