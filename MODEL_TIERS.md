# TokenWise — Model Quality Tiers

## 1. Purpose

TokenWise classifies AI models into three quality tiers
to estimate cost-saving opportunities while respecting
user quality requirements.

These tiers are provisional application-level heuristics,
not independently validated benchmark rankings.

## 2. Quality Tiers

### Flagship — Rank 3

Intended for demanding tasks such as advanced reasoning,
complex coding and multi-step agentic workflows.

### Mid — Rank 2

Intended for general-purpose tasks requiring a balance
between cost and performance.

### Small — Rank 1

Intended for simpler tasks such as classification,
structured extraction and basic conversations.

## 3. Current Catalogue Classification

| Provider | Flagship | Mid | Small |
|---|---|---|---|
| OpenAI | GPT-6.3 Astra | GPT-6.2 Sol | GPT-6 Luna |
| Anthropic | Claude Opus 5.5 | Claude Sonnet 5.5 | Claude Haiku 5.5 |
| Google | Gemini 3.1 Pro | Gemini 3.8 Flash | Gemini 3.5 Flash-Lite |
| Mistral | Mistral Large 4 | Mistral 5 Flash | Mistral 5 Nano |
| DeepSeek | DeepSeek V4 Pro | Not available | DeepSeek Flash |
| Groq | GPT OSS 120B | Qwen 3.8 27B | GPT OSS 20B |

These classifications reflect the current draft catalogue.

## 4. Task-Based Minimum Quality

| Task | Good Enough | Cheapest That Works |
|---|---|---|
| Chat | Mid | Small |
| Classification / Extraction | Small | Small |
| Summarisation | Mid | Small |
| Code Generation | Mid | Mid |
| RAG / Q&A | Mid | Mid |
| Agentic / Multi-step | Flagship | Flagship |

## 5. User Quality Requirements

### Must Stay Frontier

Only flagship-tier candidates are considered.
Equivalent frontier performance must still be validated.

### Good Enough Is Fine

Uses the default minimum tier for the selected task.

### Cheapest That Works

Uses a more cost-sensitive minimum tier while
retaining task-specific quality restrictions.

## 6. Model Selection Algorithm

1. Read the user's workload.
2. Identify the task and quality requirement.
3. Determine the minimum acceptable tier.
4. Exclude preview and deprecated models.
5. Calculate the cost of candidate models.
6. Remove candidates that do not reduce cost.
7. Sort candidates by estimated monthly cost.
8. Return up to three cheaper alternatives.

## 7. Provider Documentation

- OpenAI:
  https://developers.openai.com/api/docs/models

- Anthropic:
  https://platform.claude.com/docs/en/about-claude/models/overview

- Google:
  https://ai.google.dev/gemini-api/docs/models

- Mistral:
  https://docs.mistral.ai/

- DeepSeek:
  https://api-docs.deepseek.com/

- Groq:
  https://console.groq.com/docs/models

## 8. Limitations

- Model tiers are heuristic classifications.
- Equivalent quality is not guaranteed.
- Task-specific benchmarks are required.
- Context-window compatibility must be checked.
- Tokenization may differ across providers.
- Preview models are excluded from recommendations.
- Migration and integration costs are not included.
- Routing assumes 70% of requests can use a cheaper
  model and requires real workload validation.

## 9. Implementation

The model selection logic is implemented in:

backend/services/model_selector.py

Every model-switching recommendation includes a
requires_quality_validation flag.
