'use client'

import {
  createContext,
  useContext,
  useEffect,
  useId,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
} from 'react'

type DialogContextValue = {
  open: boolean
  onOpenChange?: (open: boolean) => void
  titleId: string
  descriptionId: string
}

const DialogContext = createContext<DialogContextValue | null>(null)

function useDialogContext() {
  const context = useContext(DialogContext)
  if (!context) throw new Error('Les composants Dialog doivent être utilisés dans <Dialog>.')
  return context
}

export type DialogProps = {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children?: ReactNode
}

export function Dialog({ open = false, onOpenChange, children }: DialogProps) {
  const titleId = useId()
  const descriptionId = useId()
  return (
    <DialogContext.Provider value={{ open, onOpenChange, titleId, descriptionId }}>{children}</DialogContext.Provider>
  )
}

export type DialogContentProps = HTMLAttributes<HTMLDivElement> & {
  children?: ReactNode
  className?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

const WIDTHS: Record<'sm' | 'md' | 'lg' | 'xl', string> = {
  sm: 'w-[min(28rem,calc(100vw-2rem))]',
  md: 'w-[min(32rem,calc(100vw-2rem))]',
  lg: 'w-[min(36rem,calc(100vw-2rem))]',
  xl: 'w-[min(58rem,calc(100vw-2rem))]',
}

export function DialogContent({ children, className = '', size = 'sm', ...rest }: DialogContentProps) {
  const { open, onOpenChange, titleId, descriptionId } = useDialogContext()

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onOpenChange?.(false)
    }
    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [open, onOpenChange])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        aria-hidden
        onClick={() => onOpenChange?.(false)}
        className="absolute inset-0 bg-[var(--overlay)]"
      />
      <div
        {...rest}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        className={`relative z-10 max-h-[calc(100dvh-2rem)] ${WIDTHS[size]} overflow-y-auto rounded-3xl border border-[var(--line-strong)] bg-[var(--surface)] p-6 text-[var(--ink)] shadow-[var(--dialog-shadow)] focus:outline-none sm:p-7 ${className}`}
      >
        {children}
      </div>
    </div>
  )
}

export function DialogIcon({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return (
    <span className={`mb-4 grid size-12 shrink-0 place-items-center rounded-2xl [&_svg]:size-5 ${className}`}>
      {children}
    </span>
  )
}

export function DialogTitle({ children, className = '' }: { children?: ReactNode; className?: string }) {
  const { titleId } = useDialogContext()
  return (
    <h2 id={titleId} className={`text-[20px] leading-tight font-semibold tracking-[-0.02em] text-[var(--ink)] ${className}`}>
      {children}
    </h2>
  )
}

export function DialogDescription({ children, className = '' }: { children?: ReactNode; className?: string }) {
  const { descriptionId } = useDialogContext()
  return (
    <p id={descriptionId} className={`mt-2 text-[13px] leading-relaxed text-[var(--muted)] ${className}`}>
      {children}
    </p>
  )
}

export function DialogFooter({
  stack = true,
  className = '',
  children,
}: {
  stack?: boolean
  className?: string
  children?: ReactNode
}) {
  return (
    <div
      className={`mt-5 flex gap-2.5 ${stack ? 'flex-col-reverse' : 'flex-col-reverse sm:flex-row sm:items-center sm:justify-end'} ${className}`}
    >
      {children}
    </div>
  )
}

const CLOSE_VARIANTS: Record<'quiet' | 'solid' | 'destructive', string> = {
  quiet: 'dec-btn dec-btn-secondary',
  solid: 'dec-btn dec-btn-primary',
  destructive: 'dec-btn dec-btn-outline-danger',
}

export type DialogCloseProps = {
  variant?: 'quiet' | 'solid' | 'destructive'
  className?: string
  children?: ReactNode
  onClick?: ButtonHTMLAttributes<HTMLButtonElement>['onClick']
  disabled?: boolean
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children' | 'onClick'>

export function DialogClose({
  variant = 'quiet',
  className = '',
  children,
  onClick,
  disabled,
  type = 'button',
  ...rest
}: DialogCloseProps) {
  const { onOpenChange } = useDialogContext()
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled}
      onClick={(event) => {
        if (disabled) return
        onClick?.(event)
        onOpenChange?.(false)
      }}
      className={`${CLOSE_VARIANTS[variant]} ${className}`}
    >
      {children}
    </button>
  )
}
