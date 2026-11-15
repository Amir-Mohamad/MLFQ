from django.contrib import admin

from apps.simulator.models import SavedSimulationRun, SimulationPreset


@admin.register(SimulationPreset)
class SimulationPresetAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "sort_order")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(SavedSimulationRun)
class SavedSimulationRunAdmin(admin.ModelAdmin):
    list_display = ("id", "created_at", "input_hash")
    readonly_fields = ("id", "created_at")