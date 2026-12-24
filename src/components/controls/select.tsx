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
      <label htmlFor={id} className="dec-label">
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
        className={`dec-field dec-select font-medium ${current === '' && placeholder ? 'text-[var(--faint)]' : ''}`}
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
