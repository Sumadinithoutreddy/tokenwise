
export type NumericValue = number | string;

export interface StrategyRecommendation {
  strategy: string;
  monthly_savings: NumericValue;
  description: string;
}

export interface AlternativeModel {
  model_id: string;
  provider: string;
  estimated_monthly_cost: NumericValue;
  monthly_savings: NumericValue;
}

export interface OptimizationScenario {
  strategy: string;

  optimized_monthly_cost: NumericValue;
  monthly_savings: NumericValue;

  current_monthly_cost?: NumericValue;
  annual_savings?: NumericValue;

  requires_quality_validation?: boolean;

  details?: StrategyRecommendation[];

  recommended_model?: AlternativeModel;

  current_model?: string;
  alternative_model?: string;
  alternative_provider?: string;

  routed_percentage?: NumericValue;
  discount_percentage?: NumericValue;

  hypothetical?: boolean;
  description?: string;
}

export interface WorkloadOptimization {
  workload_id: string;
  provider: string;
  current_model: string;

  current_monthly_cost: NumericValue;
  optimized_monthly_cost: NumericValue;

  monthly_savings: NumericValue;
  annual_savings: NumericValue;
  savings_percentage: NumericValue;

  best_strategy: OptimizationScenario;

  scenarios: OptimizationScenario[];

  top_alternative_models: AlternativeModel[];

  committed_capacity_scenario: OptimizationScenario;
}

export interface OptimizationResponse {
  currency: string;
  pricing_status?: string;

  workload_count: number;

  total_current_monthly_cost: NumericValue;
  total_optimized_monthly_cost: NumericValue;

  total_monthly_savings: NumericValue;
  total_annual_savings: NumericValue;

  savings_percentage: NumericValue;

  spend_category: "low" | "medium" | "high";

  message: string;

  workloads: WorkloadOptimization[];
}
