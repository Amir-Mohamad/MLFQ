import uuid

from django.db import models


class SimulationPreset(models.Model):
    slug = models.SlugField(max_length=64, unique=True)
    name = models.CharField(max_length=128)
    description = models.TextField(blank=True)
    config_json = models.JSONField(default=dict)
    processes_json = models.JSONField(default=list)
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "name"]

    def __str__(self) -> str:
        return self.name


class SavedSimulationRun(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)
    input_hash = models.CharField(max_length=64, db_index=True)
    result_json = models.JSONField(default=dict)

    class Meta:
        ordering = ["-created_at"]