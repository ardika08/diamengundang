import { useCallback, useEffect, useState } from 'react'
import { ApiError } from './api'
import { useAuth } from './auth'

/** Price input: digits only, no leading zeros, max 10 digits. */
export const digits = (s: string) => s.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 10)
/** "1250000" → "1.250.000" for display inside the input. */
export const groupDigits = (s: string) => s.replace(/\B(?=(\d{3})+(?!\d))/g, '.')

/** Feature list rows need a stable key while being edited/reordered. */
export type FeatureItem = { key: number; text: string }
let featureKey = 0
export const newFeature = (text = ''): FeatureItem => ({ key: ++featureKey, text })
export const toFeatureItems = (texts: string[] = []) => texts.map(t => newFeature(t))
export const featureTexts = (items: FeatureItem[]) => items.map(f => f.text.trim()).filter(Boolean)

export type RecordLoad<T> = { state: 'loading' } | { state: 'missing' } | { state: 'error'; message: string } | { state: 'ready'; record?: T }

/** Loads one record for an edit page (`id` undefined = create page, ready immediately). */
export function useRecord<T>(id: string | undefined, fetch: (id: string) => Promise<T>, failMessage: string) {
  const { expire } = useAuth()
  const [load, setLoad] = useState<RecordLoad<T>>(id ? { state: 'loading' } : { state: 'ready' })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (!id) return
    let alive = true
    fetch(id).then(record => { if (alive) setLoad({ state: 'ready', record }) }).catch(err => {
      if (!alive) return
      if (err instanceof ApiError && err.kind === 'unauthorized') return expire()
      if (err instanceof ApiError && err.kind === 'not_found') return setLoad({ state: 'missing' })
      setLoad({ state: 'error', message: err instanceof ApiError ? err.message : failMessage })
    })
    return () => { alive = false }
    // fetch is a stable api method
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, attempt, expire, failMessage])
  const retry = useCallback(() => { setLoad({ state: 'loading' }); setAttempt(a => a + 1) }, [])
  return { load, retry }
}
