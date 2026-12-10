from django.db import migrations


def refresh(apps, schema_editor):
    SimulationPreset = apps.get_model("simulator", "SimulationPreset")
    from apps.simulator.services.preset_seed import PRESET_DEFINITIONS

    for data in PRESET_DEFINITIONS:
        SimulationPreset.objects.filter(slug=data["slug"]).update(
            name=data["name"],
            description=data["description"],
        )


class Migration(migrations.Migration):
    dependencies = [("simulator", "0002_seed_presets")]

    operations = [migrations.RunPython(refresh, migrations.RunPython.noop)]