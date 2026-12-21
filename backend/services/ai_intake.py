
import os
import json
from schemas.workload import Workload
from dotenv import load_dotenv
from groq import Groq
from pydantic import BaseModel, ConfigDict, Field, ValidationError
from typing import Literal


load_dotenv()

api_key = os.getenv("GROQ_API_KEY")

if not api_key:
    raise ValueError("GROQ_API_KEY is missing from .env")

client = Groq(api_key=api_key)


class WorkloadIntake(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: str | None = None

    provider: Literal[
        "OpenAI",
        "Anthropic",
        "Google",
        "Mistral",
        "DeepSeek",
        "Groq"
    ] | None = None

    model: str | None = None

    monthlyRequests: int | None = Field(default=None, gt=0)
    inputTokens: int | None = Field(default=None, gt=0)
    outputTokens: int | None = Field(default=None, ge=0)

    taskType: Literal[
        "Chat",
        "Classification / Extraction",
        "Summarisation",
        "Code Generation",
        "RAG / Q&A",
        "Agentic / Multi-step"
    ] | None = None

    qualityRequirement: Literal[
        "Must stay frontier",
        "Good enough is fine",
        "Cheapest that works"
    ] | None = None

    repeatedPrefix: float | None = Field(default=None, ge=0, le=100)
    batchEligible: float | None = Field(default=None, ge=0, le=100)


def extract_workload(description: str):

    prompt = f"""
Extract workload information from this description.

Return ONLY one valid JSON object.

Use exactly these field names:
id, provider, model, monthlyRequests, inputTokens,
outputTokens, taskType, qualityRequirement,
repeatedPrefix, batchEligible

Rules:
- Use null for information not provided.
- Never invent quantities, providers, or model names.
- taskType must be exactly one of:
  "Chat", "Classification / Extraction", "Summarisation",
  "Code Generation", "RAG / Q&A", "Agentic / Multi-step".
- qualityRequirement must be exactly one of:
  "Must stay frontier", "Good enough is fine",
  "Cheapest that works".
- Convert descriptions into the closest matching allowed value.
- Return numbers as numbers, not strings.

Description:
{description}
"""

    try:
        response = client.chat.completions.create(
            model="openai/gpt-oss-120b",
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0
        )

        result = response.choices[0].message.content
        data = json.loads(result)

        if not isinstance(data, dict):
            raise ValueError("AI response must be a JSON object")

        validated = WorkloadIntake.model_validate(data)
        workload = validated.model_dump()

        missing_fields = [
            field
            for field, value in workload.items()
            if value is None
        ]

        return {
            "workload": workload,
            "missing_fields": missing_fields,
            "complete": len(missing_fields) == 0
        }

    except json.JSONDecodeError:
        raise ValueError("AI returned invalid JSON")

    except ValidationError as error:
        raise ValueError(
            f"Extracted workload failed validation: {error}"
        )
