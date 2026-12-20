import type { Workload } from "../types/workload";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000";


export interface AIModel {
  id: string;
  provider: string;
  name: string;
  tier: string;
  input_price: number;
  output_price: number;
  status?: string;
}


export interface ModelsResponse {
  currency: string;
  pricing_unit: number;
  pricing_status: string;
  model_count: number;
  models: AIModel[];
}


async function handleResponse(response: Response) {

  const data = await response.json();

  if (!response.ok) {

    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : "Request failed. Please check your input."
    );

  }

  return data;

}


export async function fetchModels(): Promise<ModelsResponse> {

  const response = await fetch(
    `${API_URL}/api/models`
  );

  return handleResponse(response);

}


export async function calculateCost(
  workloads: Workload[]
) {

  const response = await fetch(
    `${API_URL}/api/calculate`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ workloads })
    }
  );

  return handleResponse(response);

}


export async function optimizeCost(
  workloads: Workload[]
) {

  const response = await fetch(
    `${API_URL}/api/optimize`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ workloads })
    }
  );

  return handleResponse(response);

}
