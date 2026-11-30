import { Wllama } from '@wllama/wllama'
import wasmUrl from '@wllama/wllama/esm/wasm/wllama.wasm?url'

/** Optional on-device model. English-only, so it is a helper, never the main assistant. */
export const LLM_MODEL = {
  name: 'Udgam-384M-Chat',
  sizeMB: 238,
  url: 'https://huggingface.co/udgamlabs/Udgam-384M-Chat-GGUF/resolve/main/Udgam-384M-Chat-Q4_K_M.gguf',
} as const

const SYSTEM_PROMPT = [
  'You help people in India understand government documents and paperwork.',
  'Answer in at most three short sentences. Be concrete and avoid jargon.',
  'If you are not sure, say so and point to the official portal.',
  'Never claim that an application was submitted or that you are a government office.',
].join(' ')

let instance: Wllama | null = null
let pending: Promise<Wllama> | null = null
let currentProgress = 0

const progressSubscribers = new Set<(progress: number) => void>()

function reportProgress(progress: number) {
  currentProgress = progress
  for (const subscriber of progressSubscribers) subscriber(progress)
}

export function getLlmProgress(): number {
  return currentProgress
}

export function subscribeLlmProgress(listener: (progress: number) => void): () => void {
  progressSubscribers.add(listener)
  listener(currentProgress)
  return () => {
    progressSubscribers.delete(listener)
  }
}

export function isLlmLoaded(): boolean {
  return instance !== null
}

export function isLlmLoading(): boolean {
  return pending !== null
}

/** Load the model once. Concurrent callers share the same download. */
export async function loadLlm(): Promise<Wllama> {
  if (instance) return instance
  if (pending) return pending

  reportProgress(0)
  pending = (async () => {
    // wllama v4 ships a single wasm file and picks single/multi-thread itself.
    const wllama = new Wllama({ default: wasmUrl })
    await wllama.loadModelFromUrl(LLM_MODEL.url, {
      n_ctx: 2048,
      n_threads: Math.max(1, Math.min(4, navigator.hardwareConcurrency || 2)),
      jinja: true,
      reasoning: false,
      progressCallback: ({ loaded, total }) => {
        if (total > 0) reportProgress(Math.min(1, loaded / total))
      },
    })
    reportProgress(1)
    instance = wllama
    return wllama
  })().finally(() => {
    pending = null
  })

  return pending
}

/**
 * Ask the on-device chat model. Uses the chat template stored in the GGUF,
 * so the raw completion text is never shown to the user.
 */
export async function generate(prompt: string, maxTokens = 160): Promise<string> {
  const text = prompt.trim()
  if (!text) throw new Error('Empty prompt')

  const wllama = await loadLlm()
  const result = await wllama.createChatCompletion({
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: text },
    ],
    max_tokens: maxTokens,
    temperature: 0.3,
    top_k: 40,
    top_p: 0.9,
  })

  const answer = result.choices[0]?.message.content?.trim()
  if (!answer) throw new Error('The model returned an empty answer')
  return answer
}
