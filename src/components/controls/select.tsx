'use client'

import { useId, type ReactNode } from 'react'

export type SelectFieldOption = { value: string; label: ReactNode; disabled?: boolean }

export type SelectFieldProps = {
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

export function SelectField({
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
  const id = useId()
  const current = value ?? ''

  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className="mb-1.5 block px-1 text-[12px] font-semibold text-[var(--ink)]">
        {label}
      </label>
      <select
        id={id}
        name={name}
        value={current}
        disabled={disabled}
        required={required}
        onChange={(event) => {
          const next = event.target.value
          onValueChange?.(next === '' && placeholder ? null : next)
        }}
        className={`h-10 w-full rounded-xl border border-[var(--line-strong)] bg-white px-3 text-[13px] font-medium text-[var(--ink)] transition-colors hover:border-[color-mix(in_srgb,var(--ink)_28%,transparent)] focus-visible:border-[#2563eb] focus-visible:ring-2 focus-visible:ring-[#2563eb]/20 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-55 ${
          current === '' && placeholder ? 'text-[var(--faint)]' : ''
        }`}
      >
        {placeholder ? (
          <option value="" disabled>
            {placeholder}
          </option>
        ) : null}
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}
