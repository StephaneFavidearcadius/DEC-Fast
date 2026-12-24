'use client'

import type { KeyboardEvent, ReactNode } from 'react'

export type TabOption<T extends string> = {
  value: T
  label: ReactNode
  icon?: ReactNode
 'aria-label'?: string
}

export type TabsProps<T extends string> = {
  options: readonly TabOption<T>[]
  value?: T | null
  onValueChange?: (value: T) => void
  size?: 'sm' | 'md' | 'lg'
  className?: string
 'aria-label'?: string
}

const SIZES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-8 px-3 text-[12px] [&_svg]:size-3.5',
  md: 'h-9 px-3.5 text-[13px] [&_svg]:size-4',
  lg: 'h-10 px-4 text-[13.5px] [&_svg]:size-4',
}

export function Tabs<T extends string>({
  options,
  value,
  onValueChange,
  size = 'md',
  className = '',
 'aria-label': ariaLabel,
}: TabsProps<T>) {
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    const currentIndex = options.findIndex((option) => option.value === value)
    if (currentIndex < 0) return
    event.preventDefault()
    const delta = event.key === 'ArrowRight' ? 1 : -1
    const next = options[(currentIndex + delta + options.length) % options.length]
    if (next) onValueChange?.(next.value)
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className={`inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full bg-[var(--soft-strong)] p-1 ${className}`}
    >
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-label={option['aria-label']}
            tabIndex={selected ? 0 : -1}
            onClick={() => onValueChange?.(option.value)}
            className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] ${SIZES[size]} ${
              selected
                ? 'bg-[var(--surface)] text-[var(--ink)] shadow-[var(--control-shadow)]'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            {option.icon}
            <span>{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}
