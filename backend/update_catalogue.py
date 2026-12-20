import json
from pathlib import Path

path = Path(__file__).parent / "data" / "models.json"

with path.open("r", encoding="utf-8") as file:
    catalogue = json.load(file)

new_models = [
    {
        "id": "gemini-3.1-pro-preview",
        "provider": "Google",
        "name": "Gemini 3.1 Pro",
        "tier": "flagship",
        "input_price": 2.00,
        "output_price": 12.00,
        "standard_input_limit": 200000,
        "long_input_price": 4.00,
        "long_output_price": 18.00,
        "status": "preview",
        "source": "https://ai.google.dev/gemini-api/docs/pricing"
    },
    {
        "id": "gemini-3.8-flash",
        "provider": "Google",
        "name": "Gemini 3.8 Flash",
        "tier": "mid",
        "input_price": 0.75,
        "output_price": 3.75,
        "source": "https://ai.google.dev/gemini-api/docs/pricing"
    },
    {
        "id": "gemini-3.5-flash-lite",
        "provider": "Google",
        "name": "Gemini 3.5 Flash-Lite",
        "tier": "small",
        "input_price": 0.30,
        "output_price": 2.50,
        "source": "https://ai.google.dev/gemini-api/docs/pricing"
    },
    {
        "id": "openai/gpt-oss-120b",
        "provider": "Groq",
        "name": "GPT OSS 120B",
        "tier": "flagship",
        "input_price": 0.33,
        "output_price": 0.71,
        "source": "https://console.groq.com/docs/models"
    },
    {
        "id": "qwen/qwen3.8-27b",
        "provider": "Groq",
        "name": "Qwen 3.8 27B",
        "tier": "mid",
        "input_price": 0.80,
        "output_price": 4.00,
        "status": "preview",
        "source": "https://console.groq.com/docs/models"
    },
    {
        "id": "openai/gpt-oss-20b",
        "provider": "Groq",
        "name": "GPT OSS 20B",
        "tier": "small",
        "input_price": 0.17,
        "output_price": 0.36,
        "source": "https://console.groq.com/docs/models"
    }
]

optional_fields = [
    "cached_input_price",
    "cache_write_price",
    "batch_input_price",
    "batch_output_price",
    "standard_input_limit",
    "long_input_price",
    "long_output_price"
]

for model in new_models:
    for field in optional_fields:
        model.setdefault(field, None)

    existing = [
        item for item in catalogue["models"]
        if item["id"] != model["id"]
    ]

    catalogue["models"] = existing
    catalogue["models"].append(model)

with path.open("w", encoding="utf-8") as file:
    json.dump(catalogue, file, indent=2)

print("Model catalogue updated successfully!")
print("Total models:", len(catalogue["models"]))