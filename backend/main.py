from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from schemas.workload import AIIntakeRequest
from services.ai_intake import extract_workload

from schemas.workload import WorkloadRequest

from services.cost_engine import (
    load_models,
    calculate_total_cost
)

from services.optimization_engine import (
    analyze_all_workloads
)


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
