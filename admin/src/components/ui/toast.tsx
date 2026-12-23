import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import { AlertTriangle, CheckCircle2 } from 'lucide-react'

type Toast = { id: number; message: string; tone: 'success' | 'danger' }
const ToastContext = createContext<(message: string, tone?: Toast['tone']) => void>(() => {})

/** Minimal toast stack in a polite live region (bottom-right, auto-dismiss 3.2s). */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const next = useRef(0)
  const push = useCallback((message: string, tone: Toast['tone'] = 'success') => {
    const id = ++next.current
    setToasts(t => [...t.slice(-2), { id, message, tone }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3200)
  }, [])
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div role="status" aria-live="polite" className="pointer-events-none fixed right-4 bottom-4 z-[80] grid max-w-[calc(100vw-2rem)] gap-2 sm:right-6 sm:bottom-6">
        {toasts.map(t => (
          <div key={t.id} className="pointer-events-auto flex items-center gap-2.5 rounded-xl bg-foreground px-4 py-3 font-medium text-white shadow-[0_18px_40px_-18px_rgba(17,19,24,.5)]">
            {t.tone === 'success' ? <CheckCircle2 className="size-[18px] shrink-0 text-[#4ADE80]" aria-hidden="true" /> : <AlertTriangle className="size-[18px] shrink-0 text-[#FCA5A5]" aria-hidden="true" />}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

// eslint-disable-next-line react/only-export-components
export const useToast = () => useContext(ToastContext)
