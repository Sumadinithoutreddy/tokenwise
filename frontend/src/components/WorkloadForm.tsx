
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
  optimizeCost,
  extractWorkload
} from "../services/api";

import type {
  AIModel,
  IntakeWorkload
} from "../services/api";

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


function validNumbers(workload: Workload): boolean {
  return (
    Number.isSafeInteger(workload.monthlyRequests) &&
    Number.isSafeInteger(workload.inputTokens) &&
    Number.isSafeInteger(workload.outputTokens) &&
    workload.monthlyRequests > 0 &&
    workload.inputTokens > 0 &&
    workload.outputTokens >= 0 &&
    workload.monthlyRequests <= 1000000000 &&
    workload.inputTokens <= 10000000 &&
    workload.outputTokens <= 10000000 &&
    Number.isFinite(workload.repeatedPrefix) &&
    workload.repeatedPrefix >= 0 &&
    workload.repeatedPrefix <= 100 &&
    Number.isFinite(workload.batchEligible) &&
    workload.batchEligible >= 0 &&
    workload.batchEligible <= 100
  );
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


  // AI intake state

  const [description, setDescription] =
    useState("");

  const [extracting, setExtracting] =
    useState(false);

  const [intakeError, setIntakeError] =
    useState("");

  const [intakeMessage, setIntakeMessage] =
    useState("");

  const [draft, setDraft] =
    useState<IntakeWorkload | null>(null);


  // Load model catalogue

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


  // Save workloads locally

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


  // AI workload extraction

  async function handleExtractWorkload() {

    setIntakeError("");
    setIntakeMessage("");

    const text = description.trim();

    if (text.length < 10 || text.length > 3000) {
      setIntakeError(
        "Please enter a description between 10 and 3000 characters."
      );
      return;
    }

    setExtracting(true);
    setDraft(null);

    try {
      const response = await extractWorkload(text);

      const extracted = response.workload;

      const matchedModel = models.find(model =>
        model.provider === extracted.provider &&
        (
          model.id.toLowerCase() ===
            extracted.model?.toLowerCase() ||
          model.name.toLowerCase() ===
            extracted.model?.toLowerCase()
        )
      );

      setDraft({
        ...extracted,
        id: crypto.randomUUID(),
        model: matchedModel?.id ?? null
      });

      setIntakeMessage(
        "Workload extracted. Review the details and complete any missing fields."
      );

    } catch (err) {
      setIntakeError(
        err instanceof Error
          ? err.message
          : "Unable to extract workload."
      );

    } finally {
      setExtracting(false);
    }
  }


  // Update AI draft

  function updateDraft<K extends keyof IntakeWorkload>(
    field: K,
    value: IntakeWorkload[K]
  ) {
    setIntakeError("");

    setDraft(previous =>
      previous
        ? { ...previous, [field]: value }
        : null
    );
  }


  function changeDraftProvider(
    provider: Provider | null
  ) {
    setIntakeError("");

    setDraft(previous =>
      previous
        ? {
            ...previous,
            provider,
            model: null
          }
        : null
    );
  }


  // Confirm AI-generated workload

  function confirmDraft() {

    if (!draft) return;

    setIntakeError("");

    if (workloads.length >= 50) {
      setIntakeError(
        "A maximum of 50 workloads is allowed."
      );
      return;
    }

    if (
      draft.id === null ||
      draft.provider === null ||
      draft.model === null ||
      draft.monthlyRequests === null ||
      draft.inputTokens === null ||
      draft.outputTokens === null ||
      draft.taskType === null ||
      draft.qualityRequirement === null ||
      draft.repeatedPrefix === null ||
      draft.batchEligible === null
    ) {
      setIntakeError(
        "Please complete all missing fields."
      );
      return;
    }

    const workload: Workload = {
      id: draft.id,
      provider: draft.provider,
      model: draft.model,
      monthlyRequests: draft.monthlyRequests,
      inputTokens: draft.inputTokens,
      outputTokens: draft.outputTokens,
      taskType: draft.taskType,
      qualityRequirement: draft.qualityRequirement,
      repeatedPrefix: draft.repeatedPrefix,
      batchEligible: draft.batchEligible
    };

    const validModel = models.some(
      model =>
        model.id === workload.model &&
        model.provider === workload.provider
    );

    if (!validModel) {
      setIntakeError(
        "Please select a valid model from the catalogue."
      );
      return;
    }

    if (!validNumbers(workload)) {
      setIntakeError(
        "Please enter valid workload values."
      );
      return;
    }

    setWorkloads(previous => [
      ...previous,
      workload
    ]);

    setDraft(null);
    setDescription("");
    setResult(null);
    setError("");

    setIntakeMessage(
      "AI workload added successfully!"
    );
  }


  function discardDraft() {
    setDraft(null);
    setIntakeError("");
    setIntakeMessage("");
  }


  // Manual workload management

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

    if (workloads.length >= 50) return;

    setResult(null);
    setError("");

    setWorkloads(previous => [
      ...previous,
      createWorkload()
    ]);
  }


  function removeWorkload(id: string) {

    if (workloads.length <= 1) return;

    setResult(null);
    setError("");

    setWorkloads(previous =>
      previous.filter(
        workload => workload.id !== id
      )
    );
  }


  // Cost optimization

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

      if (!validNumbers(workload)) {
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


  const missingFields = draft
    ? Object.entries(draft)
        .filter(([, value]) => value === null)
        .map(([field]) => field)
    : [];


  const draftModels = models.filter(
    model => model.provider === draft?.provider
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


      {/* Model loading status */}

      {loadingModels && (
        <p role="status">Loading AI models...</p>
      )}

      {modelError && (
        <p role="alert">
          Unable to load models: {modelError}.
          Check your backend and refresh the page.
        </p>
      )}


      {/* AI Smart Intake */}

      <div className="ai-intake-section">

        <h2>AI Smart Intake</h2>

        <p>
          Describe your AI workload in plain English
          and let AI extract the details automatically.
        </p>

        <label htmlFor="ai-description">
          Describe your workload
        </label>

        <textarea
          id="ai-description"
          className="ai-description"
          rows={5}
          maxLength={3000}
          value={description}
          disabled={extracting || calculating}
          placeholder="Example: I use OpenAI GPT-4o for a customer support chatbot with 10000 monthly requests, 1000 input tokens and 500 output tokens per request."
          onChange={event =>
            setDescription(event.target.value)
          }
        />

        <small>
          {description.length}/3000 characters
        </small>

        <p>
          Your description is sent to an AI service.
          Do not include API keys or confidential data.
        </p>

        <button
          type="button"
          className="ai-extract-btn"
          onClick={handleExtractWorkload}
          disabled={
            extracting ||
            calculating ||
            loadingModels ||
            !!modelError ||
            draft !== null ||
            description.trim().length < 10 ||
            workloads.length >= 50
          }
        >
          {extracting
            ? "Extracting workload..."
            : "Extract Workload with AI"}
        </button>

        {intakeError && (
          <p className="error-message" role="alert">
            {intakeError}
          </p>
        )}

        {intakeMessage && (
          <p className="intake-message" role="status">
            {intakeMessage}
          </p>
        )}


        {/* AI extraction preview */}

        {draft && (

          <fieldset
            className="workload-card ai-preview"
            disabled={calculating || extracting}
          >

            <legend>Review AI Extracted Workload</legend>

            {missingFields.length > 0 && (
              <div className="missing-fields">
                <strong>Missing information:</strong>

                <p>
                  {missingFields.join(", ")}
                </p>

                <p>
                  Complete these fields before adding
                  the workload.
                </p>
              </div>
            )}

            <div className="form-grid">

              <label>
                AI Provider

                <select
                  value={draft.provider ?? ""}
                  onChange={event =>
                    changeDraftProvider(
                      event.target.value
                        ? event.target.value as Provider
                        : null
                    )
                  }
                >
                  <option value="">
                    Select a provider
                  </option>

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
                  value={draft.model ?? ""}
                  disabled={!draft.provider}
                  onChange={event =>
                    updateDraft(
                      "model",
                      event.target.value || null
                    )
                  }
                >
                  <option value="">
                    Select a model
                  </option>

                  {draftModels.map(model => (
                    <option
                      key={model.id}
                      value={model.id}
                    >
                      {model.name} ({model.tier})
                    </option>
                  ))}
                </select>
              </label>


              <label>
                Monthly Requests

                <input
                  type="number"
                  min="1"
                  max="1000000000"
                  value={draft.monthlyRequests ?? ""}
                  placeholder="Enter monthly requests"
                  onChange={event =>
                    updateDraft(
                      "monthlyRequests",
                      event.target.value === ""
                        ? null
                        : Number(event.target.value)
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
                  value={draft.inputTokens ?? ""}
                  placeholder="Enter input tokens"
                  onChange={event =>
                    updateDraft(
                      "inputTokens",
                      event.target.value === ""
                        ? null
                        : Number(event.target.value)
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
                  value={draft.outputTokens ?? ""}
                  placeholder="Enter output tokens"
                  onChange={event =>
                    updateDraft(
                      "outputTokens",
                      event.target.value === ""
                        ? null
                        : Number(event.target.value)
                    )
                  }
                />
              </label>


              <label>
                Task Type

                <select
                  value={draft.taskType ?? ""}
                  onChange={event =>
                    updateDraft(
                      "taskType",
                      event.target.value
                        ? event.target.value as TaskType
                        : null
                    )
                  }
                >
                  <option value="">
                    Select task type
                  </option>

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
                  value={draft.qualityRequirement ?? ""}
                  onChange={event =>
                    updateDraft(
                      "qualityRequirement",
                      event.target.value
                        ? event.target.value as QualityRequirement
                        : null
                    )
                  }
                >
                  <option value="">
                    Select quality requirement
                  </option>

                  {qualityRequirements.map(quality => (
                    <option
                      key={quality}
                      value={quality}
                    >
                      {quality}
                    </option>
                  ))}
                </select>
              </label>


              <label>
                Repeated Prefix (%)

                <input
                  type="number"
                  min="0"
                  max="100"
                  step="any"
                  value={draft.repeatedPrefix ?? ""}
                  placeholder="0 - 100"
                  onChange={event =>
                    updateDraft(
                      "repeatedPrefix",
                      event.target.value === ""
                        ? null
                        : Number(event.target.value)
                    )
                  }
                />
              </label>


              <label>
                Batch Eligible (%)

                <input
                  type="number"
                  min="0"
                  max="100"
                  step="any"
                  value={draft.batchEligible ?? ""}
                  placeholder="0 - 100"
                  onChange={event =>
                    updateDraft(
                      "batchEligible",
                      event.target.value === ""
                        ? null
                        : Number(event.target.value)
                    )
                  }
                />
              </label>

            </div>


            <div className="ai-preview-actions">

              <button
                type="button"
                className="add-btn"
                onClick={confirmDraft}
                disabled={
                  missingFields.length > 0 ||
                  workloads.length >= 50
                }
              >
                Confirm & Add Workload
              </button>

              <button
                type="button"
                className="remove-btn"
                onClick={discardDraft}
              >
                Discard Draft
              </button>

            </div>

          </fieldset>

        )}

      </div>


      {/* Manual workload form */}

      <form onSubmit={handleSubmit}>

        <fieldset disabled={calculating || extracting}>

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
                      disabled={
                        loadingModels || !!modelError
                      }
                      value={
                        selectedModel
                          ? workload.model
                          : ""
                      }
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
                        <option
                          key={quality}
                          value={quality}
                        >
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
                      step="any"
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
                      step="any"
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
              extracting ||
              !!modelError
            }
          >
            {calculating
              ? "Calculating..."
              : "Calculate & Optimize"}
          </button>

        </fieldset>

      </form>


      {/* Error messages */}

      {error && (

        <p className="error-message" role="alert">
          {error}
        </p>

      )}


      {/* Optimization results */}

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
