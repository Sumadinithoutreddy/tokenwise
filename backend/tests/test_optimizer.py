from decimal import Decimal

import pytest

from schemas.workload import Workload

from services.optimizer import optimize_workload

from services.model_selector import recommend_models

from services.advanced_optimizer import (
    calculate_routing,
    calculate_committed_capacity
)

from services.optimization_engine import (
    analyze_workload,
    analyze_all_workloads
)


@pytest.fixture(autouse=True)
def mock_catalogue(monkeypatch):

    models = [
        {
            "id": "flagship-model",
            "provider": "OpenAI",
            "name": "Flagship Test Model",
            "tier": "flagship",
            "input_price": Decimal("2"),
            "output_price": Decimal("10"),
            "cached_input_price": Decimal("0.2"),
            "cache_write_price": None,
            "batch_input_price": Decimal("1"),
            "batch_output_price": Decimal("5"),
            "standard_input_limit": None
        },
        {
            "id": "small-model",
            "provider": "OpenAI",
            "name": "Small Test Model",
            "tier": "small",
            "input_price": Decimal("0.5"),
            "output_price": Decimal("2"),
            "standard_input_limit": None
        }
    ]

    monkeypatch.setattr(
        "services.cost_engine.load_models",
        lambda: models
    )

    monkeypatch.setattr(
        "services.model_selector.load_models",
        lambda: models
    )


def create_workload(**changes):

    data = {
        "id": "test-1",
        "provider": "OpenAI",
        "model": "flagship-model",
        "monthlyRequests": 100000,
        "inputTokens": 1000,
        "outputTokens": 500,
        "taskType": "Classification / Extraction",
        "qualityRequirement": "Good enough is fine",
        "repeatedPrefix": 0,
        "batchEligible": 0
    }

    data.update(changes)

    return Workload(**data)


def test_batch_savings():

    workload = create_workload(batchEligible=50)

    result = optimize_workload(workload)

    assert result["monthly_savings"] == Decimal("175")
    assert result["optimized_monthly_cost"] == Decimal("525")


def test_cache_savings():

    workload = create_workload(repeatedPrefix=50)

    result = optimize_workload(workload)

    assert result["monthly_savings"] == Decimal("90")
    assert result["optimized_monthly_cost"] == Decimal("610")


def test_no_double_counting():

    workload = create_workload(
        batchEligible=50,
        repeatedPrefix=50
    )

    result = optimize_workload(workload)

    assert result["monthly_savings"] == Decimal("220")
    assert result["optimized_monthly_cost"] == Decimal("480")


def test_full_batch_excludes_cache():

    workload = create_workload(
        batchEligible=100,
        repeatedPrefix=100
    )

    result = optimize_workload(workload)

    assert result["monthly_savings"] == Decimal("350")
    assert result["optimized_monthly_cost"] == Decimal("350")
    assert len(result["recommendations"]) == 1


def test_model_switching():

    workload = create_workload()

    result = recommend_models(workload)

    assert len(result) == 1
    assert result[0]["model_id"] == "small-model"
    assert result[0]["estimated_monthly_cost"] == Decimal("150")
    assert result[0]["monthly_savings"] == Decimal("550")


def test_frontier_quality_requirement():

    workload = create_workload(
        qualityRequirement="Must stay frontier"
    )

    assert recommend_models(workload) == []


def test_model_routing():

    result = calculate_routing(create_workload())

    assert result["optimized_monthly_cost"] == Decimal("315")
    assert result["monthly_savings"] == Decimal("385")


def test_committed_capacity():

    result = calculate_committed_capacity(
        create_workload()
    )

    assert result["monthly_savings"] == Decimal("140")
    assert result["optimized_monthly_cost"] == Decimal("560")
    assert result["hypothetical"] is True


def test_best_strategy_selection():

    workload = create_workload(
        batchEligible=50,
        repeatedPrefix=50
    )

    result = analyze_workload(workload)

    assert result["best_strategy"]["strategy"] == "Model switching"
    assert result["optimized_monthly_cost"] == Decimal("150")
    assert result["monthly_savings"] == Decimal("550")
    assert result["monthly_savings"] <= result["current_monthly_cost"]


def test_combined_workloads():

    workloads = [
        create_workload(),
        create_workload(id="test-2")
    ]

    result = analyze_all_workloads(workloads)

    assert result["total_current_monthly_cost"] == Decimal("1400")
    assert result["total_optimized_monthly_cost"] == Decimal("300")
    assert result["total_monthly_savings"] == Decimal("1100")
    assert result["total_annual_savings"] == Decimal("13200")
    assert result["spend_category"] == "high"
