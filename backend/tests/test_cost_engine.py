from decimal import Decimal

import pytest

from pydantic import ValidationError
from schemas.workload import Workload
from services.cost_engine import (
    calculate_current_cost,
    calculate_total_cost,
    get_model
)


@pytest.fixture(autouse=True)
def mock_catalogue(monkeypatch):

    models = [
        {
            "id": "test-model",
            "provider": "OpenAI",
            "name": "Test Model",
            "input_price": Decimal("2"),
            "output_price": Decimal("10"),
            "standard_input_limit": 100000,
            "long_input_price": Decimal("4"),
            "long_output_price": Decimal("15")
        }
    ]

    monkeypatch.setattr(
        "services.cost_engine.load_models",
        lambda: models
    )


def create_workload(**changes):

    data = {
        "id": "test-1",
        "provider": "OpenAI",
        "model": "test-model",
        "monthlyRequests": 100000,
        "inputTokens": 1000,
        "outputTokens": 500,
        "taskType": "Chat",
        "qualityRequirement": "Good enough is fine",
        "repeatedPrefix": 0,
        "batchEligible": 0
    }

    data.update(changes)

    return Workload(**data)


def test_current_monthly_cost():

    workload = create_workload()

    result = calculate_current_cost(workload)

    assert result["input_cost"] == Decimal("200")
    assert result["output_cost"] == Decimal("500")
    assert result["monthly_cost"] == Decimal("700")


def test_annual_cost():

    result = calculate_current_cost(
        create_workload()
    )

    assert result["annual_cost"] == Decimal("8400")


def test_multiple_workloads():

    workloads = [
        create_workload(),
        create_workload(id="test-2")
    ]

    result = calculate_total_cost(workloads)

    assert result["workload_count"] == 2
    assert result["total_monthly_cost"] == Decimal("1400")
    assert result["total_annual_cost"] == Decimal("16800")


def test_zero_output_tokens():

    workload = create_workload(outputTokens=0)

    result = calculate_current_cost(workload)

    assert result["output_cost"] == Decimal("0")
    assert result["monthly_cost"] == Decimal("200")


def test_long_context_pricing():

    workload = create_workload(
        monthlyRequests=1000,
        inputTokens=200000,
        outputTokens=1000
    )

    result = calculate_current_cost(workload)

    assert result["input_cost"] == Decimal("800")
    assert result["output_cost"] == Decimal("15")
    assert result["monthly_cost"] == Decimal("815")


def test_invalid_model():

    with pytest.raises(ValueError):
        get_model("OpenAI", "invalid-model")


def test_negative_requests():

    with pytest.raises(ValidationError):
        create_workload(monthlyRequests=-100)


def test_invalid_percentage():

    with pytest.raises(ValidationError):
        create_workload(repeatedPrefix=150)
