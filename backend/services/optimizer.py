from decimal import Decimal

from schemas.workload import Workload
from services.cost_engine import (
    get_model,
    calculate_current_cost
)


MILLION = Decimal("1000000")
HUNDRED = Decimal("100")


def to_decimal(value):
    return Decimal(str(value))


def optimize_workload(workload: Workload):

    model = get_model(
        workload.provider,
        workload.model
    )

    baseline = calculate_current_cost(workload)

    current_cost = baseline["monthly_cost"]

    input_price = to_decimal(model["input_price"])
    output_price = to_decimal(model["output_price"])

    total_requests = to_decimal(
        workload.monthlyRequests
    )

    input_tokens = to_decimal(
        workload.inputTokens
    )

    output_tokens = to_decimal(
        workload.outputTokens
    )

    recommendations = []

    optimized_cost = current_cost

    batch_fraction = (
        to_decimal(workload.batchEligible)
        / HUNDRED
    )

    prefix_fraction = (
        to_decimal(workload.repeatedPrefix)
        / HUNDRED
    )

    batch_input_price = model.get("batch_input_price")
    batch_output_price = model.get("batch_output_price")
    cached_price = model.get("cached_input_price")

    standard_limit = model.get("standard_input_limit")

    if (
        standard_limit is not None
        and workload.inputTokens > standard_limit
    ):
        return {
            "workload_id": workload.id,
            "current_monthly_cost": current_cost,
            "optimized_monthly_cost": current_cost,
            "monthly_savings": Decimal("0"),
            "annual_savings": Decimal("0"),
            "savings_percentage": Decimal("0"),
            "recommendations": [],
            "note": "Long-context discounts require verification."
        }

    batch_requests = Decimal("0")

    # Strategy 1: Batch processing

    if (
        batch_input_price is not None
        and batch_output_price is not None
        and batch_fraction > 0
    ):

        eligible_requests = (
            total_requests * batch_fraction
        )

        normal_batch_cost = (
            eligible_requests
            * (
                input_tokens * input_price
                + output_tokens * output_price
            )
            / MILLION
        )

        discounted_batch_cost = (
            eligible_requests
            * (
                input_tokens
                * to_decimal(batch_input_price)
                + output_tokens
                * to_decimal(batch_output_price)
            )
            / MILLION
        )

        batch_savings = (
            normal_batch_cost
            - discounted_batch_cost
        )

        if batch_savings > 0:

            batch_requests = eligible_requests

            optimized_cost -= batch_savings

            recommendations.append({
                "strategy": "Batch processing",
                "monthly_savings": batch_savings,
                "description": (
                    "Process eligible requests "
                    "using discounted batch pricing."
                )
            })

    # Strategy 2: Prompt caching

    remaining_requests = (
        total_requests - batch_requests
    )

    cache_write_price = model.get("cache_write_price")

    if (
        cached_price is not None
        and prefix_fraction > 0
        and remaining_requests > 0
        and cache_write_price is None
    ):

        reusable_tokens = (
            remaining_requests
            * input_tokens
            * prefix_fraction
        )

        cache_savings = (
            reusable_tokens
            * (
                input_price
                - to_decimal(cached_price)
            )
            / MILLION
        )

        if cache_savings > 0:

            optimized_cost -= cache_savings

            recommendations.append({
                "strategy": "Prompt caching",
                "monthly_savings": cache_savings,
                "description": (
                    "Potential savings from cache hits "
                    "on non-batch requests."
                )
            })

    optimized_cost = max(
        Decimal("0"),
        optimized_cost
    )

    monthly_savings = (
        current_cost - optimized_cost
    )

    savings_percentage = (
        monthly_savings
        / current_cost
        * HUNDRED
        if current_cost > 0
        else Decimal("0")
    )

    return {
        "workload_id": workload.id,
        "current_monthly_cost": current_cost,
        "optimized_monthly_cost": optimized_cost,
        "monthly_savings": monthly_savings,
        "annual_savings": monthly_savings * 12,
        "savings_percentage": savings_percentage,
        "recommendations": recommendations
    }
