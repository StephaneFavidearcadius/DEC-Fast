'use client'

import { Tabs as TabsPrimitive, TabsList, TabsTab, TabsTabIcon } from '@ui-sdk/react/tabs'
import type { ReactNode } from 'react'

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
  sm: 'h-11 px-3 text-[12px] [&_svg]:size-3.5',
  md: 'h-11 px-3.5 text-[13px] [&_svg]:size-4',
  lg: 'h-12 px-4 text-[13.5px] [&_svg]:size-4',
}

export function Tabs<T extends string>({
  options,
  value,
  onValueChange,
  size = 'md',
  className = '',
  'aria-label': ariaLabel,
}: TabsProps<T>) {
  return (
    <TabsPrimitive
      value={value ?? null}
      onValueChange={(next) => {
        if (next !== null) onValueChange?.(next)
      }}
      className="inline-flex max-w-full min-w-0"
    >
      <TabsList
        aria-label={ariaLabel}
        className={`inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-[var(--control-radius)] bg-[var(--soft-strong)] p-1 ${className}`}
      >
        {options.map((option) => (
          <TabsTab
            key={option.value}
            value={option.value}
            aria-label={option['aria-label']}
            className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--control-radius)] font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[selected]:bg-[var(--surface)] data-[selected]:text-[var(--ink)] data-[selected]:shadow-[var(--control-shadow)] data-[unselected]:text-[var(--muted)] data-[unselected]:hover:text-[var(--ink)] ${SIZES[size]}`}
          >
            {option.icon ? <TabsTabIcon className="inline-flex shrink-0 items-center">{option.icon}</TabsTabIcon> : null}
            <span>{option.label}</span>
          </TabsTab>
        ))}
      </TabsList>
    </TabsPrimitive>
  )
}
