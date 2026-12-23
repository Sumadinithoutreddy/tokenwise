
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
)


class LeadRequest(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
        allow_inf_nan=False,
    )

    name: str = Field(
        min_length=2,
        max_length=100,
    )

    email: EmailStr = Field(
        max_length=254,
    )

    company: str | None = Field(
        default=None,
        max_length=150,
    )

    monthly_savings: float = Field(
        ge=0,
        le=1_000_000_000,
    )

    annual_savings: float = Field(
        ge=0,
        le=12_000_000_000,
    )

    consent: Literal[True]


class LeadResponse(BaseModel):
    id: str
    status: Literal["success"]
    message: str
