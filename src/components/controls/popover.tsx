'use client'

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react'

type PopoverContextValue = {
  open: boolean
  setOpen: (open: boolean) => void
}

const PopoverContext = createContext<PopoverContextValue | null>(null)

function usePopoverContext() {
  const context = useContext(PopoverContext)
  if (!context) throw new Error('Les composants Popover doivent être utilisés dans <Popover>.')
  return context
}

export function Popover({ children }: { children?: ReactNode }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <PopoverContext.Provider value={{ open, setOpen }}>
      <div ref={rootRef} className="relative inline-flex">
        {children}
      </div>
    </PopoverContext.Provider>
  )
}

export type PopoverTriggerProps = {
  children?: ReactNode
  className?: string
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'>

export function PopoverTrigger({ children, className = '', type = 'button', onClick, ...rest }: PopoverTriggerProps) {
  const { open, setOpen } = usePopoverContext()
  return (
    <button
      {...rest}
      type={type}
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={(event) => {
        onClick?.(event)
        setOpen(!open)
      }}
      className={`inline-flex h-10 w-10 cursor-pointer shrink-0 items-center justify-center rounded-full border border-[var(--line)] bg-white text-[var(--ink)] transition-colors hover:bg-[var(--soft-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] [&_svg]:size-[18px] ${className}`}
    >
      {children}
    </button>
  )
}

export type PopoverContentProps = {
  children?: ReactNode
  className?: string
  align?: 'start' | 'center' | 'end'
  side?: 'top' | 'bottom'
  sideOffset?: number
  over?: 'center' | 'edge'
}

export function PopoverContent({
  children,
  className = '',
  align = 'end',
  side = 'bottom',
  sideOffset = 8,
}: PopoverContentProps) {
  const { open } = usePopoverContext()
  if (!open) return null
  const alignment = align === 'end' ? 'right-0' : align === 'center' ? 'left-1/2 -translate-x-1/2' : 'left-0'
  const vertical = side === 'top' ? 'bottom-full' : 'top-full'
  return (
    <div
      role="dialog"
      style={side === 'top' ? { marginBottom: sideOffset } : { marginTop: sideOffset }}
      className={`absolute z-50 rounded-2xl border border-[var(--line-strong)] bg-white p-4 text-[var(--ink)] shadow-[0_18px_50px_rgba(11,15,25,0.16)] ${vertical} ${alignment} ${className}`}
    >
      {children}
    </div>
  )
}

export function PopoverTitle({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return <h2 className={`text-[15px] leading-snug font-semibold tracking-[-0.01em] ${className}`}>{children}</h2>
}

export function PopoverDescription({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return <p className={`mt-0.5 text-[12px] leading-relaxed text-[var(--muted)] ${className}`}>{children}</p>
}

export type PopoverCloseProps = {
  variant?: 'quiet' | 'solid'
  className?: string
  children?: ReactNode
  onClick?: ButtonHTMLAttributes<HTMLButtonElement>['onClick']
  disabled?: boolean
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children' | 'onClick'>

export function PopoverClose({
  variant = 'quiet',
  className = '',
  children,
  onClick,
  disabled,
  type = 'button',
  ...rest
}: PopoverCloseProps) {
  const { setOpen } = usePopoverContext()
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled}
      onClick={(event) => {
        onClick?.(event)
        setOpen(false)
      }}
      className={`inline-flex h-9 cursor-pointer shrink-0 items-center justify-center rounded-full px-3 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] disabled:cursor-not-allowed disabled:opacity-50 ${
        variant === 'solid'
          ? 'border border-[#1d4ed8] bg-[#2563eb] text-white hover:bg-[#1d4ed8]'
          : 'text-[var(--brand-ink)] hover:bg-[var(--brand-soft)]'
      } ${className}`}
    >
      {children}
    </button>
  )
}
