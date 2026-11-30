import { useCallback, useEffect, useState } from 'react'
import { generate, isLlmLoaded, loadLlm, subscribeLlmProgress } from './llm'

export function useLlm() {
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState(isLlmLoaded())
  const [error, setError] = useState<string | null>(null)

  useEffect(() => subscribeLlmProgress(setProgress), [])

  const load = useCallback(async () => {
    if (isLlmLoaded()) {
      setReady(true)
      return
    }
    setLoading(true)
    setError(null)
    try {
      await loadLlm()
      setReady(true)
    } catch (e) {
      console.error('[llm] load failed', e)
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setLoading(false)
    }
  }, [])

  const run = useCallback(async (prompt: string) => {
    return generate(prompt)
  }, [])

  return { loading, progress, ready, error, load, run }
}
