import { useState, useEffect } from 'react'
import type { FormEvent } from 'react'
import type {
  Workload,
  Provider,
  TaskType,
  QualityRequirement,
} from '../types/workload'
import './WorkloadForm.css'

const providers: Provider[] = [
  'OpenAI',
  'Anthropic',
  'Google',
  'Mistral',
  'DeepSeek',
  'Groq',
]

const taskTypes: TaskType[] = [
  'Chat',
  'Classification / Extraction',
  'Summarisation',
  'Code Generation',
  'RAG / Q&A',
  'Agentic / Multi-step',
]

const qualityOptions: QualityRequirement[] = [
  'Must stay frontier',
  'Good enough is fine',
  'Cheapest that works',
]

const STORAGE_KEY = 'tokenwise-workloads'

function createWorkload(): Workload {
  return {
    id: crypto.randomUUID(),
    provider: 'OpenAI',
    model: '',
    monthlyRequests: 1000,
    inputTokens: 500,
    outputTokens: 200,
    taskType: 'Chat',
    qualityRequirement: 'Good enough is fine',
    repeatedPrefix: 0,
    batchEligible: 0,
  }
}

function loadWorkloads(): Workload[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (saved) {
      const parsed = JSON.parse(saved)

      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed
      }
    }
  } catch {
    console.warn('Unable to load saved workloads')
  }

  return [createWorkload()]
}

function WorkloadForm() {
  const [workloads, setWorkloads] =
    useState<Workload[]>(loadWorkloads)

  const [message, setMessage] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(workloads)
      )
    } catch {
      console.warn('Unable to save workloads')
    }
  }, [workloads])

  function updateWorkload<K extends keyof Workload>(
    id: string,
    field: K,
    value: Workload[K]
  ) {
    setWorkloads((previous) =>
      previous.map((workload) =>
        workload.id === id
          ? { ...workload, [field]: value }
          : workload
      )
    )

    setMessage('')
  }

  function addWorkload() {
    setWorkloads((previous) => [
      ...previous,
      createWorkload(),
    ])

    setMessage('')
  }

  function removeWorkload(id: string) {
    setWorkloads((previous) =>
      previous.filter((workload) => workload.id !== id)
    )

    setMessage('')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const invalid = workloads.some(
      (workload) =>
        !workload.model.trim() ||
        !Number.isSafeInteger(workload.monthlyRequests) ||
        !Number.isSafeInteger(workload.inputTokens) ||
        !Number.isSafeInteger(workload.outputTokens) ||
        workload.monthlyRequests <= 0 ||
        workload.inputTokens <= 0 ||
        workload.outputTokens < 0 ||
        workload.repeatedPrefix < 0 ||
        workload.repeatedPrefix > 100 ||
        workload.batchEligible < 0 ||
        workload.batchEligible > 100
    )

    if (invalid) {
      setMessage('Please enter valid workload details.')
      return
    }

    setMessage(
      'Workload validated successfully. Cost calculation will be available after the cost engine is implemented.'
    )
  }

  const totalTokens = workloads.reduce(
    (total, workload) =>
      total +
      workload.monthlyRequests *
        (workload.inputTokens + workload.outputTokens),
    0
  )

  return (
    <form
      className="workload-form"
      onSubmit={handleSubmit}
    >
      {workloads.map((workload, index) => (
        <fieldset
          className="workload-card"
          key={workload.id}
        >
          <legend>Workload {index + 1}</legend>

          <div className="workload-header">
            <span>Configure your AI usage</span>

            {workloads.length > 1 && (
              <button
                type="button"
                className="remove-button"
                onClick={() => removeWorkload(workload.id)}
              >
                Remove workload {index + 1}
              </button>
            )}
          </div>

          <div className="form-grid">
            <label>
              AI Provider
              <select
                value={workload.provider}
                onChange={(event) =>
                  updateWorkload(
                    workload.id,
                    'provider',
                    event.target.value as Provider
                  )
                }
              >
                {providers.map((provider) => (
                  <option key={provider} value={provider}>
                    {provider}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Current Model
              <input
                type="text"
                placeholder="Enter model name"
                value={workload.model}
                required
                maxLength={100}
                onChange={(event) =>
                  updateWorkload(
                    workload.id,
                    'model',
                    event.target.value
                  )
                }
              />
            </label>

            <label>
              Monthly Requests
              <input
                type="number"
                min="1"
                step="1"
                required
                value={workload.monthlyRequests}
                onChange={(event) =>
                  updateWorkload(
                    workload.id,
                    'monthlyRequests',
                    Number(event.target.value)
                  )
                }
              />
            </label>

            <label>
              Average Input Tokens
              <input
                type="number"
                min="1"
                step="1"
                required
                value={workload.inputTokens}
                onChange={(event) =>
                  updateWorkload(
                    workload.id,
                    'inputTokens',
                    Number(event.target.value)
                  )
                }
              />
            </label>

            <label>
              Average Output Tokens
              <input
                type="number"
                min="0"
                step="1"
                required
                value={workload.outputTokens}
                onChange={(event) =>
                  updateWorkload(
                    workload.id,
                    'outputTokens',
                    Number(event.target.value)
                  )
                }
              />
            </label>

            <label>
              Task Type
              <select
                value={workload.taskType}
                onChange={(event) =>
                  updateWorkload(
                    workload.id,
                    'taskType',
                    event.target.value as TaskType
                  )
                }
              >
                {taskTypes.map((task) => (
                  <option key={task} value={task}>
                    {task}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label>
            Quality Requirement
            <select
              value={workload.qualityRequirement}
              onChange={(event) =>
                updateWorkload(
                  workload.id,
                  'qualityRequirement',
                  event.target.value as QualityRequirement
                )
              }
            >
              {qualityOptions.map((quality) => (
                <option key={quality} value={quality}>
                  {quality}
                </option>
              ))}
            </select>
          </label>

          <label className="range-label">
            Repeated Input Prefix: {workload.repeatedPrefix}%

            <input
              type="range"
              min="0"
              max="100"
              value={workload.repeatedPrefix}
              onChange={(event) =>
                updateWorkload(
                  workload.id,
                  'repeatedPrefix',
                  Number(event.target.value)
                )
              }
            />

            <small>
              Percentage of input tokens that are repeated
              across requests.
            </small>
          </label>

          <label className="range-label">
            Batch-Eligible Requests: {workload.batchEligible}%

            <input
              type="range"
              min="0"
              max="100"
              value={workload.batchEligible}
              onChange={(event) =>
                updateWorkload(
                  workload.id,
                  'batchEligible',
                  Number(event.target.value)
                )
              }
            />

            <small>
              Percentage of requests that can wait up to
              24 hours.
            </small>
          </label>
        </fieldset>
      ))}

      <button
        type="button"
        className="add-button"
        onClick={addWorkload}
      >
        + Add Another Workload
      </button>

      <div className="token-summary">
        <span>Total Estimated Monthly Tokens</span>
        <strong>{totalTokens.toLocaleString('en-US')}</strong>
      </div>

      <button type="submit" className="calculate-button">
        Validate Workload
      </button>

      {message && (
        <p className="form-message" role="status">
          {message}
        </p>
      )}
    </form>
  )
}

export default WorkloadForm
