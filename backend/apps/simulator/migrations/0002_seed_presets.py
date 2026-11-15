from django.db import migrations


def seed(apps, schema_editor):
    SimulationPreset = apps.get_model("simulator", "SimulationPreset")
    from apps.simulator.services.preset_seed import PRESET_DEFINITIONS

    for data in PRESET_DEFINITIONS:
        SimulationPreset.objects.update_or_create(
            slug=data["slug"],
            defaults={
                "name": data["name"],
                "description": data["description"],
                "config_json": data["config_json"],
                "processes_json": data["processes_json"],
                "sort_order": data["sort_order"],
            },
        )


def unseed(apps, schema_editor):
    SimulationPreset = apps.get_model("simulator", "SimulationPreset")
    SimulationPreset.objects.all().delete()


class Migration(migrations.Migration):
    dependencies = [("simulator", "0001_initial")]

    operations = [migrations.RunPython(seed, unseed)]