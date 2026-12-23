import type { ReactNode } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { Button } from './button'
import { Spinner } from './feedback'

type ConfirmProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  children: ReactNode
  confirmLabel: string
  cancelLabel?: string
  tone?: 'danger' | 'primary'
  busy?: boolean
  onConfirm: () => void
}

/** Modal with a small form (fields as children). Submit runs `onSubmit`; closing is blocked while busy. */
export function FormDialog({ open, onOpenChange, title, description, children, submitLabel, busy, onSubmit }: {
  open: boolean; onOpenChange: (open: boolean) => void; title: string; description?: ReactNode; children: ReactNode; submitLabel: string; busy?: boolean; onSubmit: () => void
}) {
  return (
    <Dialog.Root open={open} onOpenChange={o => { if (!busy) onOpenChange(o) }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[75] bg-foreground/40" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-[76] max-h-[calc(100dvh-2rem)] w-[min(480px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-card p-6 shadow-[0_24px_60px_-20px_rgba(17,19,24,.35)] outline-none max-sm:p-5">
          <form noValidate className="grid gap-4" onSubmit={e => { e.preventDefault(); onSubmit() }}>
            <Dialog.Title className="text-lg font-bold text-foreground">{title}</Dialog.Title>
            {description ? <Dialog.Description className="-mt-2 text-[13px] text-muted">{description}</Dialog.Description> : <Dialog.Description className="sr-only">{title}</Dialog.Description>}
            {children}
            <div className="mt-1 flex flex-wrap justify-end gap-2">
              <Dialog.Close asChild><Button type="button" variant="outline" disabled={busy}>Batal</Button></Dialog.Close>
              <Button type="submit" disabled={busy} aria-busy={busy}>{busy && <Spinner />}{submitLabel}</Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

/** Modal confirmation. Cancel comes first in the DOM, so it gets initial focus (safer for destructive actions). */
export function ConfirmDialog({ open, onOpenChange, title, children, confirmLabel, cancelLabel = 'Batal', tone = 'danger', busy, onConfirm }: ConfirmProps) {
  return (
    <Dialog.Root open={open} onOpenChange={o => { if (!busy) onOpenChange(o) }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[75] bg-foreground/40" />
        <Dialog.Content role="alertdialog" className="fixed top-1/2 left-1/2 z-[76] grid w-[min(440px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 gap-3 rounded-2xl bg-card p-6 shadow-[0_24px_60px_-20px_rgba(17,19,24,.35)] outline-none">
          <Dialog.Title className="text-lg font-bold text-foreground">{title}</Dialog.Title>
          <Dialog.Description asChild><div className="text-body">{children}</div></Dialog.Description>
          <div className="mt-2 flex flex-wrap justify-end gap-2">
            <Dialog.Close asChild><Button variant="outline" disabled={busy}>{cancelLabel}</Button></Dialog.Close>
            <Button variant={tone} disabled={busy} aria-busy={busy} onClick={onConfirm}>{busy && <Spinner />}{confirmLabel}</Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
