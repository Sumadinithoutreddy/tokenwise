import { useState, useEffect } from "react";
import type { FormEvent } from "react";

import type {
  Workload,
  Provider,
  TaskType,
  QualityRequirement
} from "../types/workload";

import {
  fetchModels,
  optimizeCost
} from "../services/api";

import type { AIModel } from "../services/api";

import "./WorkloadForm.css";


const providers: Provider[] = [
  "OpenAI",
  "Anthropic",
  "Google",
  "Mistral",
  "DeepSeek",
  "Groq"
];


const taskTypes: TaskType[] = [
  "Chat",
  "Classification / Extraction",
  "Summarisation",
  "Code Generation",
  "RAG / Q&A",
  "Agentic / Multi-step"
];


const qualityRequirements: QualityRequirement[] = [
  "Must stay frontier",
  "Good enough is fine",
  "Cheapest that works"
];


const STORAGE_KEY = "tokenwise-workloads";


interface OptimizationResult {
  total_current_monthly_cost: number;
  total_optimized_monthly_cost: number;
  total_monthly_savings: number;
  total_annual_savings: number;
  savings_percentage: number;
  spend_category: string;
  message: string;
  pricing_status: string;
}


function createWorkload(): Workload {

  return {
    id: crypto.randomUUID(),
    provider: "OpenAI",
    model: "",
    monthlyRequests: 1000,
    inputTokens: 500,
    outputTokens: 200,
    taskType: "Chat",
    qualityRequirement: "Good enough is fine",
    repeatedPrefix: 0,
    batchEligible: 0
  };

}


function loadWorkloads(): Workload[] {

  try {

    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {

      const parsed = JSON.parse(saved);

      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }

    }

  } catch {

    console.warn("Unable to load saved workloads.");

  }

  return [createWorkload()];

}


function WorkloadForm() {

  const [workloads, setWorkloads] =
    useState<Workload[]>(loadWorkloads);

  const [models, setModels] =
    useState<AIModel[]>([]);

  const [loadingModels, setLoadingModels] =
    useState(true);

  const [modelError, setModelError] =
    useState("");

  const [calculating, setCalculating] =
    useState(false);

  const [error, setError] =
    useState("");

  const [result, setResult] =
    useState<OptimizationResult | null>(null);


  useEffect(() => {

    async function loadModels() {

      try {

        const data = await fetchModels();

        setModels(data.models);

      } catch (err) {

        setModelError(
          err instanceof Error
            ? err.message
            : "Unable to load models."
        );

      } finally {

        setLoadingModels(false);

      }

    }

    loadModels();

  }, []);


  useEffect(() => {

    try {

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(workloads)
      );

    } catch {

      console.warn("Unable to save workloads.");

    }

  }, [workloads]);


  function updateWorkload<K extends keyof Workload>(
    id: string,
    field: K,
    value: Workload[K]
  ) {

    setResult(null);
    setError("");

    setWorkloads(previous =>
      previous.map(workload =>
        workload.id === id
          ? { ...workload, [field]: value }
          : workload
      )
    );

  }


  function changeProvider(
    id: string,
    provider: Provider
  ) {

    setResult(null);
    setError("");

    setWorkloads(previous =>
      previous.map(workload =>
        workload.id === id
          ? {
              ...workload,
              provider,
              model: ""
            }
          : workload
      )
    );

  }


  function addWorkload() {

    setResult(null);
    setError("");

    setWorkloads(previous => [
      ...previous,
      createWorkload()
    ]);

  }


  function removeWorkload(id: string) {

    setResult(null);
    setError("");

    setWorkloads(previous =>
      previous.filter(
        workload => workload.id !== id
      )
    );

  }


  async function handleSubmit(event: FormEvent) {

    event.preventDefault();

    setError("");
    setResult(null);

    for (const workload of workloads) {

      const validModel = models.some(
        model =>
          model.id === workload.model &&
          model.provider === workload.provider
      );

      if (!validModel) {

        setError(
          "Please select a valid model for every workload."
        );

        return;

      }

      if (
        !Number.isSafeInteger(workload.monthlyRequests) ||
        !Number.isSafeInteger(workload.inputTokens) ||
        !Number.isSafeInteger(workload.outputTokens) ||
        workload.monthlyRequests <= 0 ||
        workload.inputTokens <= 0 ||
        workload.outputTokens < 0 ||
        workload.monthlyRequests > 1000000000 ||
        workload.inputTokens > 10000000 ||
        workload.outputTokens > 10000000 ||
        workload.repeatedPrefix < 0 ||
        workload.repeatedPrefix > 100 ||
        workload.batchEligible < 0 ||
        workload.batchEligible > 100
      ) {

        setError(
          "Please enter valid workload values."
        );

        return;

      }

    }

    setCalculating(true);

    try {

      const data = await optimizeCost(workloads);

      setResult(data);

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message
          : "Unable to calculate costs."
      );

    } finally {

      setCalculating(false);

    }

  }


  const totalTokens = workloads.reduce(
    (total, workload) =>
      total +
      workload.monthlyRequests *
      (
        workload.inputTokens +
        workload.outputTokens
      ),
    0
  );


  function formatCurrency(value: number) {

    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD"
    }).format(value);

  }


  return (

    <section className="workload-section">

      <h2>Configure Your AI Workloads</h2>

      <p>
        Enter your AI usage details to discover
        potential cost savings.
      </p>

      {loadingModels && (
        <p role="status">Loading AI models...</p>
      )}

      {modelError && (
        <p role="alert">
          Unable to load models: {modelError}.
          Check your backend and refresh the page.
        </p>
      )}

      <form onSubmit={handleSubmit}>

        <fieldset disabled={calculating}>

          {workloads.map((workload, index) => {

            const availableModels = models.filter(
              model =>
                model.provider === workload.provider
            );

            const selectedModel = availableModels.find(
              model => model.id === workload.model
            );

            return (

              <fieldset
                className="workload-card"
                key={workload.id}
              >

                <legend>Workload {index + 1}</legend>

                <div className="form-grid">

                  <label>
                    AI Provider

                    <select
                      value={workload.provider}
                      onChange={event =>
                        changeProvider(
                          workload.id,
                          event.target.value as Provider
                        )
                      }
                    >

                      {providers.map(provider => (
                        <option
                          key={provider}
                          value={provider}
                        >
                          {provider}
                        </option>
                      ))}

                    </select>

                  </label>


                  <label>
                    AI Model

                    <select
                      required
                      disabled={loadingModels || !!modelError}
                      value={selectedModel ? workload.model : ""}
                      onChange={event =>
                        updateWorkload(
                          workload.id,
                          "model",
                          event.target.value
                        )
                      }
                    >

                      <option value="">
                        Select a model
                      </option>

                      {availableModels.map(model => (
                        <option
                          key={model.id}
                          value={model.id}
                        >
                          {model.name} ({model.tier})
                          {model.status === "preview"
                            ? " - Preview"
                            : ""}
                        </option>
                      ))}

                    </select>

                  </label>


                  {selectedModel && (

                    <div className="model-price">

                      <p>
                        Input: ${selectedModel.input_price}
                        {" / 1M tokens"}
                      </p>

                      <p>
                        Output: ${selectedModel.output_price}
                        {" / 1M tokens"}
                      </p>

                      <small>Draft pricing estimate</small>

                    </div>

                  )}


                  <label>
                    Monthly Requests

                    <input
                      type="number"
                      min="1"
                      max="1000000000"
                      required
                      value={workload.monthlyRequests}
                      onChange={event =>
                        updateWorkload(
                          workload.id,
                          "monthlyRequests",
                          Number(event.target.value)
                        )
                      }
                    />

                  </label>


                  <label>
                    Input Tokens per Request

                    <input
                      type="number"
                      min="1"
                      max="10000000"
                      required
                      value={workload.inputTokens}
                      onChange={event =>
                        updateWorkload(
                          workload.id,
                          "inputTokens",
                          Number(event.target.value)
                        )
                      }
                    />

                  </label>


                  <label>
                    Output Tokens per Request

                    <input
                      type="number"
                      min="0"
                      max="10000000"
                      required
                      value={workload.outputTokens}
                      onChange={event =>
                        updateWorkload(
                          workload.id,
                          "outputTokens",
                          Number(event.target.value)
                        )
                      }
                    />

                  </label>


                  <label>
                    Task Type

                    <select
                      value={workload.taskType}
                      onChange={event =>
                        updateWorkload(
                          workload.id,
                          "taskType",
                          event.target.value as TaskType
                        )
                      }
                    >

                      {taskTypes.map(task => (
                        <option key={task} value={task}>
                          {task}
                        </option>
                      ))}

                    </select>

                  </label>


                  <label>
                    Quality Requirement

                    <select
                      value={workload.qualityRequirement}
                      onChange={event =>
                        updateWorkload(
                          workload.id,
                          "qualityRequirement",
                          event.target.value as QualityRequirement
                        )
                      }
                    >

                      {qualityRequirements.map(quality => (
                        <option key={quality} value={quality}>
                          {quality}
                        </option>
                      ))}

                    </select>

                  </label>


                  <label>
                    Repeated Prefix:
                    {" "}{workload.repeatedPrefix}%

                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={workload.repeatedPrefix}
                      onChange={event =>
                        updateWorkload(
                          workload.id,
                          "repeatedPrefix",
                          Number(event.target.value)
                        )
                      }
                    />

                  </label>


                  <label>
                    Batch Eligible:
                    {" "}{workload.batchEligible}%

                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={workload.batchEligible}
                      onChange={event =>
                        updateWorkload(
                          workload.id,
                          "batchEligible",
                          Number(event.target.value)
                        )
                      }
                    />

                  </label>

                </div>


                {workloads.length > 1 && (

                  <button
                    type="button"
                    className="remove-btn"
                    onClick={() =>
                      removeWorkload(workload.id)
                    }
                  >
                    Remove Workload
                  </button>

                )}

              </fieldset>

            );

          })}


          <button
            type="button"
            className="add-btn"
            onClick={addWorkload}
            disabled={workloads.length >= 50}
          >
            + Add Workload
          </button>


          <div className="token-summary">

            Total Monthly Tokens:
            {" "}
            {totalTokens.toLocaleString()}

          </div>


          <button
            type="submit"
            className="calculate-btn"
            disabled={
              loadingModels ||
              calculating ||
              !!modelError
            }
          >

            {calculating
              ? "Calculating..."
              : "Calculate & Optimize"}

          </button>

        </fieldset>

      </form>


      {error && (

        <p className="error-message" role="alert">
          {error}
        </p>

      )}


      {result && (

        <div
          className="optimization-results"
          role="status"
        >

          <h2>Optimization Results</h2>

          {result.pricing_status !== "verified" && (
            <p>
              Preliminary estimate using unverified pricing.
              Model quality must be validated before switching.
            </p>
          )}

          <div className="results-grid">

            <div className="result-card">
              <p>Current Monthly Cost</p>
              <h3>
                {formatCurrency(
                  result.total_current_monthly_cost
                )}
              </h3>
            </div>

            <div className="result-card">
              <p>Optimized Monthly Cost</p>
              <h3>
                {formatCurrency(
                  result.total_optimized_monthly_cost
                )}
              </h3>
            </div>

            <div className="result-card">
              <p>Monthly Savings</p>
              <h3>
                {formatCurrency(
                  result.total_monthly_savings
                )}
              </h3>
            </div>

            <div className="result-card">
              <p>Annual Savings</p>
              <h3>
                {formatCurrency(
                  result.total_annual_savings
                )}
              </h3>
            </div>

            <div className="result-card">
              <p>Potential Cost Reduction</p>
              <h3>
                {Number(
                  result.savings_percentage
                ).toFixed(2)}%
              </h3>
            </div>

          </div>

          <p>{result.message}</p>

        </div>

      )}

    </section>

  );

}


export default WorkloadForm;
