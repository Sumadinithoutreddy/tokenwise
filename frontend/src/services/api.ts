
import type { Workload } from "../types/workload";
import type { OptimizationResponse } from "../types/optimization";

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
): Promise<OptimizationResponse> {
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

export type IntakeWorkload = {
  [K in keyof Workload]: Workload[K] | null;
};

export interface AIIntakeResponse {
  status: string;
  workload: IntakeWorkload;
  missing_fields: (keyof Workload)[];
  complete: boolean;
}

export async function extractWorkload(
  description: string
): Promise<AIIntakeResponse> {
  const response = await fetch(
    `${API_URL}/api/intake`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ description })
    }
  );

  return handleResponse(response);
}

export interface LeadRequest {
  name: string;
  email: string;
  company?: string | null;
  monthly_savings: number;
  annual_savings: number;
  consent: boolean;
}

export interface LeadResponse {
  id: string;
  status: "success";
  message: string;
}

export async function submitLead(
  lead: LeadRequest
): Promise<LeadResponse> {
  const response = await fetch(
    `${API_URL}/api/leads`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify(lead),
    }
  );

  return handleResponse(response);
}
