from apps.simulator.models import SimulationPreset
from apps.simulator.services.preset_seed import PRESET_DEFINITIONS


def list_presets() -> list[dict]:
    qs = SimulationPreset.objects.all()
    if qs.exists():
        return [
            {
                "slug": p.slug,
                "name": p.name,
                "description": p.description,
                "config": p.config_json,
                "processes": p.processes_json,
            }
            for p in qs
        ]
    return [
        {
            "slug": d["slug"],
            "name": d["name"],
            "description": d["description"],
            "config": d["config_json"],
            "processes": d["processes_json"],
        }
        for d in PRESET_DEFINITIONS
    ]


def get_preset_by_slug(slug: str) -> dict | None:
    try:
        p = SimulationPreset.objects.get(slug=slug)
        return {
            "slug": p.slug,
            "name": p.name,
            "description": p.description,
            "config": p.config_json,
            "processes": p.processes_json,
        }
    except SimulationPreset.DoesNotExist:
        for d in PRESET_DEFINITIONS:
            if d["slug"] == slug:
                return {
                    "slug": d["slug"],
                    "name": d["name"],
                    "description": d["description"],
                    "config": d["config_json"],
                    "processes": d["processes_json"],
                }
    return None