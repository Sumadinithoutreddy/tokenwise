
import logging
import sqlite3

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from schemas.workload import (
    AIIntakeRequest,
    WorkloadRequest
)

from schemas.lead import (
    LeadRequest,
    LeadResponse
)

from services.ai_intake import extract_workload

from services.lead_service import create_lead

from services.cost_engine import (
    load_models,
    calculate_total_cost
)

from services.optimization_engine import (
    analyze_all_workloads
)

logger = logging.getLogger(__name__)


app = FastAPI(
    title="TokenWise API",
    description="AI API Cost Calculator and Optimizer",
    version="1.0.0"
)


# CORS configuration

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"]
)


# Root endpoint

@app.get("/")
def home():

    return {
        "message": "TokenWise API is running"
    }


# Health check

@app.get("/health")
def health_check():

    return {
        "status": "healthy"
    }


# Retrieve available models

@app.get("/api/models")
def get_available_models():

    models = load_models()

    return {
        "currency": "USD",
        "pricing_unit": 1000000,
        "pricing_status": "pending_verification",
        "model_count": len(models),
        "models": models
    }


# Calculate current workload cost

@app.post("/api/calculate")
def calculate_cost(request: WorkloadRequest):

    try:

        return calculate_total_cost(
            request.workloads
        )

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


# Generate optimization recommendations

@app.post("/api/optimize")
def optimize_cost(request: WorkloadRequest):

    try:

        result = analyze_all_workloads(
            request.workloads
        )

        result["pricing_status"] = "pending_verification"

        return result

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )
# AI workload intake


@app.post("/api/intake")
def ai_intake(request: AIIntakeRequest):
    try:
        result = extract_workload(request.description)

        return {
            "status": "success",
            **result
        }

    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=str(error)
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="AI intake service failed"
        )


# ========================================
# LEAD CAPTURE ENDPOINT
# ========================================

@app.post(
    "/api/leads",
    response_model=LeadResponse,
    status_code=201
)
def submit_lead(request: LeadRequest):
    try:
        result = create_lead(
            name=request.name,
            email=str(request.email),
            company=request.company,
            monthly_savings=request.monthly_savings,
            annual_savings=request.monthly_savings * 12,
            consent=request.consent
        )

        return result

    except ValueError:
        raise HTTPException(
            status_code=422,
            detail="Invalid lead submission."
        )

    except sqlite3.Error:
        logger.error("Lead database operation failed.")

        raise HTTPException(
            status_code=500,
            detail="Unable to save your request."
        )

    except Exception:
        logger.error("Lead submission failed.")

        raise HTTPException(
            status_code=500,
            detail="Lead submission service failed."
        )
