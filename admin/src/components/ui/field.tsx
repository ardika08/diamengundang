import { useId, useState, type ComponentProps, type ReactNode } from 'react'
import { AlertTriangle, Eye, EyeOff } from 'lucide-react'
import { cn } from '../../lib/utils'

type Common = { label: string; hint?: ReactNode; error?: string; optional?: boolean }

const controlBox = (error?: string) => cn(
  'rounded-[10px] border bg-card transition-[border-color,box-shadow] duration-150 focus-within:border-primary focus-within:shadow-[0_0_0_3px_rgba(0,94,255,.14)]',
  error ? 'border-danger shadow-[0_0_0_3px_rgba(185,28,28,.1)]' : 'border-border-strong',
)

function Label({ id, label, optional }: { id: string; label: string; optional?: boolean }) {
  return <label htmlFor={id} className="text-[13px] font-semibold text-foreground">{label}{optional && <span className="font-normal text-muted"> (opsional)</span>}</label>
}

function Message({ id, error, hint }: { id: string; error?: string; hint?: ReactNode }) {
  if (error) return <p id={`${id}-err`} className="flex items-center gap-1.5 text-[12.5px] text-danger"><AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />{error}</p>
  return hint ? <p id={`${id}-hint`} className="text-[12.5px] text-muted">{hint}</p> : null
}

const describedBy = (id: string, error?: string, hint?: ReactNode) => error ? `${id}-err` : hint ? `${id}-hint` : undefined

type FieldProps = Omit<ComponentProps<'input'>, 'id'> & Common & { icon?: ReactNode; prefix?: string }

/** Label + input + hint/error, wired with aria-describedby / aria-invalid. */
export function Field({ label, icon, prefix, hint, error, optional, className, type = 'text', ...props }: FieldProps) {
  const id = useId()
  const [show, setShow] = useState(false)
  const isPassword = type === 'password'
  return (
    <div className={cn('grid content-start gap-1.5', className)}>
      <Label id={id} label={label} optional={optional} />
      <div className={cn('flex min-h-11 items-center gap-2 px-3 [&>svg]:size-[18px] [&>svg]:shrink-0 [&>svg]:text-muted', controlBox(error))}>
        {icon}
        {prefix && <span className="font-semibold text-muted" aria-hidden="true">{prefix}</span>}
        <input id={id} type={isPassword && show ? 'text' : type} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, error, hint)}
          className="h-[42px] min-w-0 flex-1 border-0 bg-transparent text-foreground outline-none placeholder:text-subtle" {...props} />
        {isPassword && (
          <button type="button" onClick={() => setShow(s => !s)} aria-pressed={show} aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'}
            className="-mr-1.5 grid size-9 place-items-center rounded-lg text-muted hover:bg-surface hover:text-foreground">
            {show ? <EyeOff className="size-[18px]" aria-hidden="true" /> : <Eye className="size-[18px]" aria-hidden="true" />}
          </button>
        )}
      </div>
      <Message id={id} error={error} hint={hint} />
    </div>
  )
}

type TextareaProps = Omit<ComponentProps<'textarea'>, 'id'> & Common & { maxLength?: number }

/** Textarea with optional live character counter (when maxLength is set). */
export function TextareaField({ label, hint, error, optional, className, maxLength, value, ...props }: TextareaProps) {
  const id = useId()
  const len = typeof value === 'string' ? value.length : 0
  return (
    <div className={cn('grid content-start gap-1.5', className)}>
      <Label id={id} label={label} optional={optional} />
      <div className={controlBox(error)}>
        <textarea id={id} value={value} maxLength={maxLength} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, error, hint)}
          className="block min-h-28 w-full resize-y rounded-[10px] border-0 bg-transparent px-3 py-2.5 text-foreground outline-none placeholder:text-subtle" {...props} />
      </div>
      <div className="flex items-start justify-between gap-3">
        <Message id={id} error={error} hint={hint} />
        {maxLength && <span className={cn('ml-auto shrink-0 text-[12px] tabular-nums text-muted', len >= maxLength && 'text-warning')} aria-hidden="true">{len}/{maxLength}</span>}
      </div>
    </div>
  )
}

/** Native select styled like the inputs (keeps platform pickers on mobile). */
export function SelectField({ label, hint, error, optional, className, children, ...props }: Omit<ComponentProps<'select'>, 'id'> & Common) {
  const id = useId()
  return (
    <div className={cn('grid content-start gap-1.5', className)}>
      <Label id={id} label={label} optional={optional} />
      <select id={id} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, error, hint)}
        className={cn('min-h-11 w-full appearance-none bg-[url("data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%2716%27%20height=%2716%27%20fill=%27none%27%20stroke=%27%2364748B%27%20stroke-width=%272%27%3E%3Cpath%20d=%27m4%206%204%204%204-4%27/%3E%3C/svg%3E")] bg-[length:16px] bg-[position:right_12px_center] bg-no-repeat pr-9 pl-3 text-foreground outline-none', controlBox(error))} {...props}>
        {children}
      </select>
      <Message id={id} error={error} hint={hint} />
    </div>
  )
}
