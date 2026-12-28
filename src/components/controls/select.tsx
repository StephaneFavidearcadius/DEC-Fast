'use client'

import { Field, FieldLabel } from '@ui-sdk/react/field'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@ui-sdk/react/select'
import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'

export type SelectFieldOption = { value: string; label: ReactNode; disabled?: boolean }

export type SelectFieldProps = {
  id?: string
  label: ReactNode
  name?: string
  options: SelectFieldOption[]
  value?: string | null
  onValueChange?: (value: string | null) => void
  placeholder?: string
  className?: string
  disabled?: boolean
  required?: boolean
}

const labelText = (label: ReactNode, fallback: string) =>
  typeof label === 'string' || typeof label === 'number' ? String(label) : fallback

export function SelectField({
  id,
  label,
  name,
  options,
  value,
  onValueChange,
  placeholder,
  className = '',
  disabled,
  required,
}: SelectFieldProps) {
  const current = value ?? null
  const items = options.map((option) => ({
    value: option.value,
    label: labelText(option.label, option.value),
  }))

  return (
    <Field className={`min-w-0 ${className}`}>
      <FieldLabel className="dec-label">{label}</FieldLabel>
      <Select
        name={name}
        items={items}
        value={current}
        onValueChange={(next) => onValueChange?.(next === '' && placeholder ? null : next)}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
      >
        <SelectTrigger
          id={id}
          className="dec-field dec-select flex w-full items-center justify-between gap-2 text-left font-medium data-[placeholder]:text-[var(--faint)]"
        >
          <SelectValue placeholder={placeholder} />
          <ChevronDown className="size-4 shrink-0 text-[var(--muted)]" aria-hidden />
        </SelectTrigger>
        <SelectContent
          sideOffset={6}
          className="max-h-[min(20rem,var(--available-height))] min-w-[var(--anchor-width)] overflow-y-auto rounded-[var(--card-radius)] border border-[var(--control-line)] bg-[var(--surface)] p-1.5 text-[var(--ink)] shadow-[var(--popover-shadow)]"
        >
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              disabled={option.disabled}
              className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--control-radius)] px-3 py-2.5 text-left text-[13px] font-medium text-[var(--ink)] outline-none transition-colors data-[highlighted]:bg-[var(--soft-strong)] data-[selected]:text-[var(--brand-ink)] data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50"
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  )
}
