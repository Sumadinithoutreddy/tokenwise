from decimal import Decimal

from schemas.workload import Workload

from services.cost_engine import calculate_current_cost

from services.optimizer import optimize_workload

from services.model_selector import recommend_models

from services.advanced_optimizer import (
    calculate_routing,
    calculate_committed_capacity
)


def analyze_workload(workload: Workload):

    baseline = calculate_current_cost(workload)

    current_cost = baseline["monthly_cost"]

    scenarios = [
        {
            "strategy": "No changes",
            "optimized_monthly_cost": current_cost,
            "monthly_savings": Decimal("0"),
            "requires_quality_validation": False
        }
    ]

    # Scenario 1: Caching and batching

    optimization = optimize_workload(workload)

    if optimization["monthly_savings"] > 0:

        scenarios.append({
            "strategy": "Caching and batching",
            "optimized_monthly_cost": optimization[
                "optimized_monthly_cost"
            ],
            "monthly_savings": optimization[
                "monthly_savings"
            ],
            "details": optimization["recommendations"],
            "requires_quality_validation": False
        })

    # Scenario 2: Model switching

    alternatives = recommend_models(workload)

    if alternatives:

        best_model = alternatives[0]

        scenarios.append({
            "strategy": "Model switching",
            "optimized_monthly_cost": best_model[
                "estimated_monthly_cost"
            ],
            "monthly_savings": best_model[
                "monthly_savings"
            ],
            "recommended_model": best_model,
            "requires_quality_validation": True
        })

    # Scenario 3: Model routing

    routing = calculate_routing(workload)

    if routing is not None:

        scenarios.append(routing)

    # Scenario 4: Hypothetical committed capacity

    commitment = calculate_committed_capacity(
        workload
    )

    # Select the lowest-cost non-commitment scenario

    best_scenario = min(
        scenarios,
        key=lambda item: item[
            "optimized_monthly_cost"
        ]
    )

    optimized_cost = best_scenario[
        "optimized_monthly_cost"
    ]

    monthly_savings = current_cost - optimized_cost

    savings_percentage = (
        monthly_savings / current_cost * 100
        if current_cost > 0
        else Decimal("0")
    )

    return {
        "workload_id": workload.id,
        "provider": workload.provider,
        "current_model": workload.model,
        "current_monthly_cost": current_cost,
        "optimized_monthly_cost": optimized_cost,
        "monthly_savings": monthly_savings,
        "annual_savings": monthly_savings * 12,
        "savings_percentage": savings_percentage,
        "best_strategy": best_scenario,
        "scenarios": scenarios,
        "top_alternative_models": alternatives,
        "committed_capacity_scenario": commitment
    }


def analyze_all_workloads(workloads: list[Workload]):

    results = [
        analyze_workload(workload)
        for workload in workloads
    ]

    total_current = sum(
        (
            item["current_monthly_cost"]
            for item in results
        ),
        Decimal("0")
    )

    total_optimized = sum(
        (
            item["optimized_monthly_cost"]
            for item in results
        ),
        Decimal("0")
    )

    total_savings = total_current - total_optimized

    savings_percentage = (
        total_savings / total_current * 100
        if total_current > 0
        else Decimal("0")
    )

    if total_current > Decimal("1000"):

        spend_category = "high"

        message = (
            "Your AI spending is significant. "
            "Consider a detailed cost optimization review."
        )

    elif total_current < Decimal("50"):

        spend_category = "low"

        message = (
            "Your current AI spending is relatively low. "
            "Optimization may not justify migration effort."
        )

    else:

        spend_category = "medium"

        message = (
            "Review the recommendations to identify "
            "practical cost-saving opportunities."
        )

    return {
        "currency": "USD",
        "workload_count": len(workloads),
        "total_current_monthly_cost": total_current,
        "total_optimized_monthly_cost": total_optimized,
        "total_monthly_savings": total_savings,
        "total_annual_savings": total_savings * 12,
        "savings_percentage": savings_percentage,
        "spend_category": spend_category,
        "message": message,
        "workloads": results
    }
