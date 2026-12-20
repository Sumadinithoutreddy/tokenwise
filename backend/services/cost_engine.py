import json
from pathlib import Path
from decimal import Decimal

from schemas.workload import Workload


DATA_PATH = (
    Path(__file__).resolve().parent.parent
    / "data"
    / "models.json"
)


def load_models():
    with DATA_PATH.open("r", encoding="utf-8") as file:
        return json.load(file, parse_float=Decimal)["models"]


def get_model(provider, model_id):
    models = load_models()

    for model in models:
        if (
            model["id"] == model_id
            and model["provider"] == provider
        ):
            return model

    raise ValueError(
        f"Unsupported model: {model_id} for {provider}"
    )


def calculate_current_cost(workload: Workload):

    model = get_model(
        workload.provider,
        workload.model
    )

    input_price = Decimal(str(model["input_price"]))
    output_price = Decimal(str(model["output_price"]))

    standard_limit = model.get("standard_input_limit")

    if (
        standard_limit is not None
        and workload.inputTokens > standard_limit
    ):
        long_input = model.get("long_input_price")
        long_output = model.get("long_output_price")

        if long_input is None or long_output is None:
            raise ValueError(
                "Long-context pricing is unavailable"
            )

        input_price = Decimal(str(long_input))
        output_price = Decimal(str(long_output))

    total_input_tokens = (
        workload.monthlyRequests
        * workload.inputTokens
    )

    total_output_tokens = (
        workload.monthlyRequests
        * workload.outputTokens
    )

    input_cost = (
        Decimal(total_input_tokens)
        * input_price
        / Decimal(1_000_000)
    )

    output_cost = (
        Decimal(total_output_tokens)
        * output_price
        / Decimal(1_000_000)
    )

    monthly_cost = input_cost + output_cost

    annual_cost = monthly_cost * 12

    return {
        "workload_id": workload.id,
        "provider": workload.provider,
        "model": workload.model,
        "model_name": model["name"],
        "total_input_tokens": total_input_tokens,
        "total_output_tokens": total_output_tokens,
        "total_tokens": (
            total_input_tokens + total_output_tokens
        ),
        "input_cost": input_cost,
        "output_cost": output_cost,
        "monthly_cost": monthly_cost,
        "annual_cost": annual_cost
    }


def calculate_total_cost(workloads: list[Workload]):

    results = [
        calculate_current_cost(workload)
        for workload in workloads
    ]

    total_monthly_cost = sum(
        (result["monthly_cost"] for result in results),
        Decimal("0")
    )

    total_annual_cost = total_monthly_cost * 12

    return {
        "currency": "USD",
        "workload_count": len(workloads),
        "workloads": results,
        "total_monthly_cost": total_monthly_cost,
        "total_annual_cost": total_annual_cost
    }
