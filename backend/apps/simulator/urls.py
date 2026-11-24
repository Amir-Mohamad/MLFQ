from django.urls import path

from apps.simulator.apis import CompareSimulationApi, PresetListApi, RunSimulationApi

urlpatterns = [
    path("simulator/run/", RunSimulationApi.as_view(), name="simulator-run"),
    path("simulator/compare/", CompareSimulationApi.as_view(), name="simulator-compare"),
    path("simulator/presets/", PresetListApi.as_view(), name="simulator-presets"),
]