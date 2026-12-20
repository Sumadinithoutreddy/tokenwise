# TokenWise — Pricing Sources

## 1. Pricing Overview

TokenWise estimates AI API expenses using publicly
available provider pricing.

- Currency: USD
- Pricing unit: 1 million tokens
- Review date: 2026-12-20
- Catalogue status: Partially verified

## 2. Official Provider Sources

| Provider | Official Pricing Source |
|---|---|
| OpenAI | https://developers.openai.com/api/docs/pricing |
| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing |
| Google | https://ai.google.dev/gemini-api/docs/pricing |
| Mistral | https://docs.mistral.ai/inference/pricing |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing/ |
| Groq | https://console.groq.com/docs/models |

## 3. Confirmed Standard Token Prices

Prices are in USD per million tokens.

| Model | Input | Output |
|---|---:|---:|
| GPT-6.3 Astra | 8.00 | 40.00 |
| GPT-6.2 Sol | 2.00 | 10.00 |
| GPT-6 Luna | 0.10 | 0.50 |
| Claude Opus 5.5 | 4.00 | 20.00 |
| Claude Sonnet 5.5 | 2.00 | 10.00 |
| Mistral Large 4 | 0.70 | 2.10 |
| DeepSeek V4 Pro (peak) | 1.32 | 3.96 |
| DeepSeek Flash (peak) | 0.30 | 1.20 |

Remaining catalogue entries and discount rates
require further verification.

## 4. Cost Calculation

Monthly Input Tokens =
Monthly Requests x Input Tokens per Request

Monthly Output Tokens =
Monthly Requests x Output Tokens per Request

Monthly Cost =
(Input Tokens x Input Price +
Output Tokens x Output Price) / 1,000,000

Annual Cost = Monthly Cost x 12

## 5. Optimization Assumptions

### Prompt Caching

- Applies only to non-batch requests.
- Actual savings depend on cache eligibility and hit rates.
- Models with explicit cache-write charges are currently
  excluded from caching recommendations.

### Batch Processing

- Applies only to batch-eligible requests.
- Discount rates depend on the provider and model.
- Unverified discount rates must not be treated as final.

### Model Switching

- Compares models using provisional quality tiers.
- Actual task performance must be evaluated before migration.

### Model Routing

- Assumes 70% of requests can use a cheaper model.
- This is an illustrative scenario.

### Committed Capacity

- Assumes a hypothetical 20% discount.
- Actual discounts depend on provider agreements.
- Displayed separately from primary savings.

## 6. Limitations

- Provider prices may change.
- DeepSeek estimates use peak pricing.
- Taxes and infrastructure costs are excluded.
- Token counts may vary between providers.
- Context-window compatibility requires validation.
- Estimated savings are not guaranteed.
- The catalogue requires periodic verification.

## 7. Pricing Data Location

backend/data/models.json
## 8. Additional Verification Notes

Verification date: 2026-12-20

- OpenAI standard and long-context prices were checked.
- Anthropic Opus, Sonnet and Haiku standard prices
  were checked.
- Mistral standard token prices were checked.
- DeepSeek peak token prices were checked.
- DeepSeek currently lists two distinct API models.
  A third model has not been fabricated.
- Google and Groq pricing requires additional review.
- Missing discount values are not assumed to be zero-cost.
- Model quality tiers are application-level heuristics,
  not certified performance guarantees.
- The API retains pending_verification status until
  the remaining pricing checks are completed.

## 9. Google and Groq Pricing Review

- Google Cloud Gemini 3.8 Flash introductory pricing:
  $0.75 input and $3.75 output per million tokens.
- From January 1, 2027, Google Cloud lists:
  $1.50 input and $7.50 output.
- Gemini 3.5 Flash-Lite:
  $0.30 input and $2.50 output.
- Google Cloud pricing may differ from Gemini Developer
  API pricing and requires endpoint-specific verification.
- Groq GPT OSS 120B: $0.33 input, $0.71 output.
- Groq GPT OSS 20B: $0.17 input, $0.36 output.
- Groq Qwen 3.8 27B: $0.80 input, $4.00 output.
- Qwen is a preview model and is excluded from
  automatic model-switching recommendations.

Sources:
https://cloud.google.com/model-garden/pricing
https://console.groq.com/docs/models

Annual estimates assume constant prices and usage.
Future pricing changes may affect actual savings.
