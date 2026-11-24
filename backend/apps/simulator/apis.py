from rest_framework import serializers
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.simulator.selectors import list_presets
from apps.simulator.services.comparison_engine import run_comparison
from apps.simulator.services.mlfq_engine import run_mlfq


class ErrorResponseMixin:
    def error_response(self, code: str, message: str, details: dict | None = None, http_status=400):
        return Response(
            {"error": {"code": code, "message": message, "details": details or {}}},
            status=http_status,
        )


class ProcessInputSerializer(serializers.Serializer):
    pid = serializers.CharField(max_length=16)
    arrival_time = serializers.IntegerField(min_value=0)
    burst_time = serializers.IntegerField(min_value=1)
    initial_queue = serializers.IntegerField(min_value=0, required=False, default=0)


class ConfigInputSerializer(serializers.Serializer):
    num_queues = serializers.IntegerField(min_value=2, max_value=5, default=3)
    time_quantums = serializers.ListField(
        child=serializers.IntegerField(min_value=1, allow_null=True),
        required=False,
        allow_null=True,
    )
    priority_boost_interval = serializers.IntegerField(min_value=0, default=12)
    context_switch_overhead = serializers.IntegerField(min_value=0, max_value=1, default=0)


class SimulationInputSerializer(serializers.Serializer):
    config = ConfigInputSerializer()
    processes = ProcessInputSerializer(many=True)


class RunSimulationApi(ErrorResponseMixin, APIView):
    def post(self, request: Request) -> Response:
        serializer = SimulationInputSerializer(data=request.data)
        if not serializer.is_valid():
            return self.error_response(
                "VALIDATION_ERROR",
                "Invalid simulation input",
                serializer.errors,
            )
        data = serializer.validated_data
        if not data["processes"]:
            return self.error_response("VALIDATION_ERROR", "At least one process is required")
        try:
            result = run_mlfq(data["config"], data["processes"])
        except ValueError as exc:
            return self.error_response("SIMULATION_ERROR", str(exc))
        return Response(result)


class CompareSimulationApi(ErrorResponseMixin, APIView):
    def post(self, request: Request) -> Response:
        serializer = SimulationInputSerializer(data=request.data)
        if not serializer.is_valid():
            return self.error_response(
                "VALIDATION_ERROR",
                "Invalid comparison input",
                serializer.errors,
            )
        data = serializer.validated_data
        if not data["processes"]:
            return self.error_response("VALIDATION_ERROR", "At least one process is required")
        try:
            result = run_comparison(data["config"], data["processes"])
        except ValueError as exc:
            return self.error_response("SIMULATION_ERROR", str(exc))
        return Response(result)


class PresetListApi(APIView):
    def get(self, request: Request) -> Response:
        presets = list_presets()
        return Response({"presets": presets})