export type Provider =
  | 'OpenAI'
  | 'Anthropic'
  | 'Google'
  | 'Mistral'
  | 'DeepSeek'
  | 'Groq'

export type TaskType =
  | 'Chat'
  | 'Classification / Extraction'
  | 'Summarisation'
  | 'Code Generation'
  | 'RAG / Q&A'
  | 'Agentic / Multi-step'

export type QualityRequirement =
  | 'Must stay frontier'
  | 'Good enough is fine'
  | 'Cheapest that works'

export interface Workload {
  id: string
  provider: Provider
  model: string
  monthlyRequests: number
  inputTokens: number
  outputTokens: number
  taskType: TaskType
  qualityRequirement: QualityRequirement
  repeatedPrefix: number
  batchEligible: number
}
