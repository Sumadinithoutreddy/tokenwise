
# TokenWise — LLM Cost Optimizer

TokenWise is an AI-powered LLM API cost optimization
platform that helps developers and businesses estimate
AI usage costs and discover potential savings.

## Features

- AI-powered plain-English workload extraction.
- Manual workload configuration.
- Support for multiple AI providers and models.
- Monthly and annual API cost estimation.
- Task-based model recommendations.
- Prompt caching optimization.
- Batch processing optimization.
- Intelligent model switching and routing.
- Committed capacity optimization scenarios.
- Editable AI-generated workload previews.
- Automatic missing field detection.
- Model catalogue validation.
- Local storage persistence.
- Responsive user interface.

## Tech Stack

### Frontend

- React
- TypeScript
- Vite
- CSS
- Oxlint

### Backend

- Python
- FastAPI
- Pydantic
- Groq SDK
- Uvicorn
- Pytest

## Supported AI Providers

- OpenAI
- Anthropic
- Google
- Mistral
- DeepSeek
- Groq

## AI Smart Intake

TokenWise allows users to describe their AI workloads
in plain English instead of manually entering every
workload parameter.

### Example Input

I use OpenAI GPT-4o for a customer support chatbot
with 10000 monthly requests, 1000 input tokens and
500 output tokens per request.

### How It Works

1. The user describes their AI workload.
2. The frontend sends the description to the backend.
3. Groq extracts structured workload information.
4. Pydantic validates the extracted information.
5. Missing fields are identified automatically.
6. The user reviews and completes the workload.
7. TokenWise calculates potential cost savings.

Extracted models must match the available catalogue.

## Project Structure

    tokenwise/
    ├── backend/
    │   ├── data/
    │   ├── schemas/
    │   ├── services/
    │   ├── tests/
    │   ├── main.py
    │   └── requirements.txt
    ├── frontend/
    │   ├── src/
    │   │   ├── components/
    │   │   ├── services/
    │   │   └── types/
    │   └── package.json
    ├── BUILD_LOG.md
    ├── MODEL_TIERS.md
    ├── PRICING_SOURCES.md
    ├── TESTS.md
    └── README.md

## Getting Started

### Backend Setup

Navigate to the backend directory:

```powershell
cd backend
```

Create a virtual environment if needed:

```powershell
python -m venv venv
```

Activate the virtual environment:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```powershell
pip install -r requirements.txt
```

Create a `.env` file inside the backend directory:

```env
GROQ_API_KEY=your_api_key_here
```

Never commit actual API keys to GitHub.

Start the backend server:

```powershell
python -m uvicorn main:app --reload
```

Backend URL:

http://127.0.0.1:8000

API documentation:

http://127.0.0.1:8000/docs

### Frontend Setup

Open a separate terminal from the project root:

```powershell
cd frontend
```

Install dependencies:

```powershell
npm install
```

Start the frontend development server:

```powershell
npm run dev
```

Frontend URL:

http://localhost:5173

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | / | API status |
| GET | /health | Health check |
| GET | /api/models | Available AI models |
| POST | /api/calculate | Calculate workload costs |
| POST | /api/optimize | Generate optimization results |
| POST | /api/intake | Extract AI workload details |

## Testing

Run backend automated tests from the backend directory:

```powershell
python -m pytest tests/ -v
```

Verify the frontend production build from the frontend
directory:

```powershell
npm run build
```

See [TESTS.md](TESTS.md) for testing documentation.

## Privacy and Security

- API keys are stored in environment variables.
- Workload configurations are stored locally in the browser.
- AI intake descriptions are sent to an external AI service.
- Users should not include confidential information or
  API keys in workload descriptions.
- AI-generated information requires user review.

## Current Limitations

- Model pricing remains pending verification.
- Model quality comparisons require further evaluation.
- AI intake currently extracts one workload per description.
- Extracted model names must match the model catalogue.
- Missing workload information requires manual completion.
- Estimated savings are not guaranteed actual savings.

## Roadmap

- [x] Deterministic cost calculation engine
- [x] Multi-provider model catalogue
- [x] Optimization recommendation engine
- [x] FastAPI backend
- [x] React frontend
- [x] Dynamic model selection
- [x] AI-powered workload extraction
- [x] Structured JSON validation
- [x] Editable workload previews
- [x] Missing field detection
- [ ] Detailed optimization dashboard
- [ ] Per-workload recommendations
- [ ] Interactive cost comparison charts
- [ ] Savings breakdown by optimization strategy
- [ ] Verified provider pricing
- [ ] API rate limiting
- [ ] Production deployment

## Documentation

- [Development Log](BUILD_LOG.md)
- [Model Tiers](MODEL_TIERS.md)
- [Pricing Sources](PRICING_SOURCES.md)
- [Testing Documentation](TESTS.md)

## Project Status

TokenWise is currently under active development.

The core cost optimization engine and AI Smart Intake
feature are implemented. Pricing verification, expanded
testing and dashboard improvements remain in progress.

---

TokenWise | Spend less on AI. Build more.
