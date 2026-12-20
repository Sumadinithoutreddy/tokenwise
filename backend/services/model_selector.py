from schemas.workload import Workload

from services.cost_engine import (
    load_models,
    calculate_current_cost
)


TIER_RANK = {
    "small": 1,
    "mid": 2,
    "flagship": 3
}


TASK_MINIMUM_TIERS = {
    "Chat": 2,
    "Classification / Extraction": 1,
    "Summarisation": 2,
    "Code Generation": 2,
    "RAG / Q&A": 2,
    "Agentic / Multi-step": 3
}


CHEAPEST_TASK_TIERS = {
    "Chat": 1,
    "Classification / Extraction": 1,
    "Summarisation": 1,
    "Code Generation": 2,
    "RAG / Q&A": 2,
    "Agentic / Multi-step": 3
}


def get_minimum_tier(workload: Workload):

    if workload.qualityRequirement == "Must stay frontier":
        return 3

    if workload.qualityRequirement == "Cheapest that works":
        return CHEAPEST_TASK_TIERS[workload.taskType]

    return TASK_MINIMUM_TIERS[workload.taskType]


def recommend_models(workload: Workload):

    models = load_models()

    minimum_tier = get_minimum_tier(workload)

    current_result = calculate_current_cost(workload)

    current_cost = current_result["monthly_cost"]

    recommendations = []

    for model in models:

        # Exclude preview and deprecated models

        if model.get("status") in [
            "preview",
            "deprecated"
        ]:
            continue

        # Skip the current model

        if (
            model["id"] == workload.model
            and model["provider"] == workload.provider
        ):
            continue

        # Check model quality tier

        tier_rank = TIER_RANK.get(
            model["tier"], 0
        )

        if tier_rank < minimum_tier:
            continue

        # Create a candidate workload

        candidate = workload.model_copy(
            update={
                "provider": model["provider"],
                "model": model["id"]
            }
        )

        try:

            result = calculate_current_cost(candidate)

        except ValueError:

            continue

        candidate_cost = result["monthly_cost"]

        savings = current_cost - candidate_cost

        # Recommend only cheaper alternatives

        if savings <= 0:
            continue

        savings_percentage = (
            savings / current_cost * 100
            if current_cost > 0
            else 0
        )

        recommendations.append({
            "model_id": model["id"],
            "model_name": model["name"],
            "provider": model["provider"],
            "tier": model["tier"],
            "current_monthly_cost": current_cost,
            "estimated_monthly_cost": candidate_cost,
            "monthly_savings": savings,
            "annual_savings": savings * 12,
            "savings_percentage": savings_percentage,
            "requires_quality_validation": True
        })

    # Sort by lowest monthly cost

    recommendations.sort(
        key=lambda item: item["estimated_monthly_cost"]
    )

    # Return the three cheapest suitable alternatives

    return recommendations[:3]
