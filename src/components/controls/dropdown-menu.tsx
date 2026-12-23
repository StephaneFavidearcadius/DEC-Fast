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

type DropdownContextValue = {
  open: boolean
  setOpen: (open: boolean) => void
}

const DropdownContext = createContext<DropdownContextValue | null>(null)

function useDropdownContext() {
  const context = useContext(DropdownContext)
  if (!context) throw new Error('Les composants DropdownMenu doivent être utilisés dans <DropdownMenu>.')
  return context
}

export function DropdownMenu({ children }: { children?: ReactNode }) {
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
    <DropdownContext.Provider value={{ open, setOpen }}>
      <div ref={rootRef} className="relative inline-flex">
        {children}
      </div>
    </DropdownContext.Provider>
  )
}

export type DropdownMenuTriggerProps = {
  children?: ReactNode
  className?: string
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'>

export function DropdownMenuTrigger({ children, className = '', type = 'button', onClick, ...rest }: DropdownMenuTriggerProps) {
  const { open, setOpen } = useDropdownContext()
  return (
    <button
      {...rest}
      type={type}
      aria-haspopup="menu"
      aria-expanded={open}
      onClick={(event) => {
        onClick?.(event)
        setOpen(!open)
      }}
      className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[var(--line)] bg-white px-3 text-[13px] font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--soft-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] [&_svg]:size-4 ${className}`}
    >
      {children}
    </button>
  )
}

export type DropdownMenuContentProps = {
  children?: ReactNode
  className?: string
  align?: 'start' | 'center' | 'end'
  sideOffset?: number
}

export function DropdownMenuContent({
  children,
  className = '',
  align = 'start',
  sideOffset = 8,
}: DropdownMenuContentProps) {
  const { open } = useDropdownContext()
  if (!open) return null
  const alignment = align === 'end' ? 'right-0' : align === 'center' ? 'left-1/2 -translate-x-1/2' : 'left-0'
  return (
    <div
      role="menu"
      style={{ marginTop: sideOffset }}
      className={`absolute top-full z-50 min-w-[12rem] rounded-2xl border border-[var(--line-strong)] bg-white p-1.5 text-[var(--ink)] shadow-[0_18px_50px_rgba(11,15,25,0.16)] ${alignment} ${className}`}
    >
      {children}
    </div>
  )
}

export function DropdownMenuItem({
  children,
  onClick,
  destructive = false,
  className = '',
}: {
  children?: ReactNode
  onClick?: () => void
  destructive?: boolean
  className?: string
}) {
  const { setOpen } = useDropdownContext()
  return (
    <button
      type="button"
      role="menuitem"
      onClick={() => {
        onClick?.()
        setOpen(false)
      }}
      className={`flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] [&_svg]:size-4 [&_svg]:shrink-0 ${
        destructive
          ? 'text-red-700 hover:bg-red-50'
          : 'text-[var(--ink)] hover:bg-[var(--soft-strong)]'
      } ${className}`}
    >
      {children}
    </button>
  )
}

export function DropdownMenuSeparator() {
  return <div role="separator" className="my-1.5 h-px bg-[var(--line)]" />
}
