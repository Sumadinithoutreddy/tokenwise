from typing import Literal

from pydantic import BaseModel, Field, ConfigDict


class Workload(BaseModel):

    model_config = ConfigDict(extra="forbid")

    id: str = Field(min_length=1, max_length=100)

    provider: Literal[
        "OpenAI",
        "Anthropic",
        "Google",
        "Mistral",
        "DeepSeek",
        "Groq"
    ]

    model: str = Field(min_length=1, max_length=150)

    monthlyRequests: int = Field(
        gt=0,
        le=1_000_000_000,
        strict=True
    )

    inputTokens: int = Field(
        gt=0,
        le=10_000_000,
        strict=True
    )

    outputTokens: int = Field(
        ge=0,
        le=10_000_000,
        strict=True
    )

    taskType: Literal[
        "Chat",
        "Classification / Extraction",
        "Summarisation",
        "Code Generation",
        "RAG / Q&A",
        "Agentic / Multi-step"
    ]

    qualityRequirement: Literal[
        "Must stay frontier",
        "Good enough is fine",
        "Cheapest that works"
    ]

    repeatedPrefix: float = Field(ge=0, le=100)

    batchEligible: float = Field(ge=0, le=100)


class WorkloadRequest(BaseModel):

    model_config = ConfigDict(extra="forbid")

    workloads: list[Workload] = Field(
        min_length=1,
        max_length=50
    )

class AIIntakeRequest(BaseModel):

    model_config = ConfigDict(extra="forbid")

    description: str = Field(
        min_length=10,
        max_length=3000
    )
