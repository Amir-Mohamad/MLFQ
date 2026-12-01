import type {
  ComparisonResult,
  PresetListResponse,
  SimulationInput,
  SimulationResult,
} from "@/features/simulator/types";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api";

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json();
  if (!res.ok) {
    const msg = data?.error?.message ?? res.statusText;
    throw new Error(msg);
  }
  return data as T;
}

export async function runSimulation(input: SimulationInput): Promise<SimulationResult> {
  const res = await fetch(`${BASE}/simulator/run/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return handleResponse<SimulationResult>(res);
}

export async function compareAlgorithms(input: SimulationInput): Promise<ComparisonResult> {
  const res = await fetch(`${BASE}/simulator/compare/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return handleResponse<ComparisonResult>(res);
}

export async function fetchPresets(): Promise<PresetListResponse> {
  const res = await fetch(`${BASE}/simulator/presets/`);
  return handleResponse<PresetListResponse>(res);
}