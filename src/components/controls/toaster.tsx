'use client'

import {
  createToaster,
  Toast,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
} from '@ui-sdk/react/toast'
import type { ReactNode } from 'react'

export type ToastTone = 'default' | 'success' | 'error'

export type ToastOptions = {
  description?: ReactNode
  duration?: number
}

export type ToastItem = {
  id: number
  title: ReactNode
  description?: ReactNode
  tone: ToastTone
}

type ToastInput = ReactNode | ((id: number) => ReactNode)

const toaster = createToaster({ duration: 4500 })
const toastIds = new Map<number, string>()
let nextId = 1

function dismiss(id: number) {
  const toastId = toastIds.get(id)
  toastIds.delete(id)
  if (toastId) toaster.dismiss(toastId)
}

function push(title: ToastInput, options: ToastOptions | undefined, tone: ToastTone) {
  const id = nextId++
  const resolvedTitle = typeof title === 'function' ? (title as (toastId: number) => ReactNode)(id) : title
  const duration = options?.duration ?? 4500
  let toastId = ''
  toastId = toaster({
    title: resolvedTitle,
    description: options?.description,
    type: tone,
    duration: duration > 0 ? duration : Number.POSITIVE_INFINITY,
    onDismiss: () => {
      for (const [numericId, current] of toastIds) {
        if (current === toastId) {
          toastIds.delete(numericId)
          break
        }
      }
    },
  })
  toastIds.set(id, toastId)
  return id
}

type ToastFn = {
  (title: ReactNode, options?: ToastOptions): number
  success: (title: ReactNode, options?: ToastOptions) => number
  error: (title: ReactNode, options?: ToastOptions) => number
  info: (title: ReactNode, options?: ToastOptions) => number
  dismiss: (id: number) => void
}

export const toast: ToastFn = Object.assign(
  (title: ReactNode, options?: ToastOptions) => push(title, options, 'default'),
  {
    success: (title: ReactNode, options?: ToastOptions) => push(title, options, 'success'),
    error: (title: ReactNode, options?: ToastOptions) => push(title, options, 'error'),
    info: (title: ReactNode, options?: ToastOptions) => push(title, options, 'default'),
    dismiss,
  },
)

export type ToasterProps = {
  side?: 'top' | 'bottom'
  align?: 'start' | 'center' | 'end'
  'aria-label'?: string
}

const TONE_BAR: Record<ToastTone, string> = {
  default: 'bg-[var(--brand)]',
  success: 'bg-[var(--brand)]',
  error: 'bg-[var(--danger)]',
}

export function Toaster({ side = 'bottom', align = 'end', 'aria-label': ariaLabel = 'Notifications' }: ToasterProps) {
  const vertical = side === 'top' ? 'top-4' : 'bottom-4'
  const horizontal =
    align === 'start' ? 'left-4' : align === 'center' ? 'left-1/2 -translate-x-1/2' : 'right-4'
  const itemAlign = align === 'start' ? 'items-start' : align === 'center' ? 'items-center' : 'items-end'

  return (
    <ToastRegion
      toaster={toaster}
      side={side}
      align={align}
      aria-label={ariaLabel}
      className={`pointer-events-none fixed z-[60] flex max-w-[calc(100vw-2rem)] flex-col [&>ol]:flex [&>ol]:flex-col-reverse [&>ol]:gap-2 ${itemAlign} ${vertical} ${horizontal}`}
    >
      {(item) => {
        const tone: ToastTone = item.type === 'error' ? 'error' : item.type === 'success' ? 'success' : 'default'
        return (
          <Toast className="pointer-events-auto flex w-[min(22rem,calc(100vw-2rem))] items-start gap-3 overflow-hidden rounded-[var(--card-radius)] border border-[var(--control-line)] bg-[var(--surface)] p-3.5 text-[var(--ink)] shadow-[var(--popover-shadow)]">
            <span aria-hidden className={`mt-0.5 h-8 w-1 shrink-0 rounded-full ${TONE_BAR[tone]}`} />
            <div className="min-w-0 flex-1">
              <ToastTitle className="text-[13px] leading-snug font-semibold" />
              <ToastDescription className="mt-0.5 text-[12px] leading-relaxed text-[var(--muted)]" />
            </div>
            <ToastClose
              aria-label="Fermer la notification"
              className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-[var(--control-radius)] text-[var(--muted)] transition-colors hover:bg-[var(--soft-strong)] hover:text-[var(--ink)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
            >
              <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" aria-hidden>
                <path d="M7 7l10 10M17 7 7 17" />
              </svg>
            </ToastClose>
          </Toast>
        )
      }}
    </ToastRegion>
  )
}
