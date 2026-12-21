
import json
from unittest.mock import patch, MagicMock

from services.ai_intake import extract_workload


def test_partial_workload():
    mock_response = MagicMock()

    mock_response.choices[0].message.content = json.dumps({
        "monthlyRequests": 10000,
        "inputTokens": 1000,
        "outputTokens": 500,
        "taskType": "Chat",
        "qualityRequirement": "Good enough is fine"
    })

    with patch(
        "services.ai_intake.client.chat.completions.create",
        return_value=mock_response
    ):
        result = extract_workload("Customer support chatbot")

    assert result["complete"] is False
    assert result["workload"]["monthlyRequests"] == 10000
    assert "provider" in result["missing_fields"]
    assert "model" in result["missing_fields"]


def test_complete_workload():
    mock_response = MagicMock()

    mock_response.choices[0].message.content = json.dumps({
        "id": "support-001",
        "provider": "OpenAI",
        "model": "gpt-4o",
        "monthlyRequests": 10000,
        "inputTokens": 1000,
        "outputTokens": 500,
        "taskType": "Chat",
        "qualityRequirement": "Good enough is fine",
        "repeatedPrefix": 30,
        "batchEligible": 20
    })

    with patch(
        "services.ai_intake.client.chat.completions.create",
        return_value=mock_response
    ):
        result = extract_workload("Complete workload")

    assert result["complete"] is True
    assert result["missing_fields"] == []
    assert result["workload"]["provider"] == "OpenAI"
