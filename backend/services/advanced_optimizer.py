from decimal import Decimal

from schemas.workload import Workload

from services.cost_engine import calculate_current_cost

from services.model_selector import recommend_models


ROUTING_FRACTION = Decimal("0.70")

COMMITMENT_DISCOUNT = Decimal("0.20")


def calculate_routing(workload: Workload):

    baseline = calculate_current_cost(workload)

    current_cost = baseline["monthly_cost"]

    alternatives = recommend_models(workload)

    if (
        not alternatives
        or workload.qualityRequirement == "Must stay frontier"
    ):
        return None

    alternative = alternatives[0]

    alternative_cost = alternative[
        "estimated_monthly_cost"
    ]

    routed_cost = (
        current_cost * (1 - ROUTING_FRACTION)
        + alternative_cost * ROUTING_FRACTION
    )

    monthly_savings = current_cost - routed_cost

    if monthly_savings <= 0:
        return None

    return {
        "strategy": "Model routing",
        "current_model": workload.model,
        "alternative_model": alternative["model_id"],
        "alternative_provider": alternative["provider"],
        "routed_percentage": ROUTING_FRACTION * 100,
        "current_monthly_cost": current_cost,
        "optimized_monthly_cost": routed_cost,
        "monthly_savings": monthly_savings,
        "annual_savings": monthly_savings * 12,
        "requires_quality_validation": True,
        "description": (
            "Illustrative scenario routing 70% of "
            "requests to a cheaper suitable model."
        )
    }


def calculate_committed_capacity(
    workload: Workload
):

    baseline = calculate_current_cost(workload)

    current_cost = baseline["monthly_cost"]

    monthly_savings = (
        current_cost * COMMITMENT_DISCOUNT
    )

    optimized_cost = (
        current_cost - monthly_savings
    )

    return {
        "strategy": "Committed capacity",
        "current_monthly_cost": current_cost,
        "optimized_monthly_cost": optimized_cost,
        "monthly_savings": monthly_savings,
        "annual_savings": monthly_savings * 12,
        "discount_percentage": COMMITMENT_DISCOUNT * 100,
        "hypothetical": True,
        "description": (
            "Estimated savings assuming a negotiated "
            "20% discount on committed usage. "
            "Actual eligibility and rates may vary."
        )
    }
