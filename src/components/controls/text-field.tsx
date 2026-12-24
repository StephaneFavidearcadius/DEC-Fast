'use client'

import { FieldError } from '@ui-sdk/react/field'
import { useRef, useState, type ChangeEvent, type ComponentProps, type ReactNode } from 'react'

export type TextFieldErrorProps = {
  match?: ComponentProps<typeof FieldError>['match']
  children?: ReactNode
}

export function TextFieldError({ match, children }: TextFieldErrorProps) {
  return (
    <FieldError match={match} className="dec-error">
      {children}
    </FieldError>
  )
}

export type TextFieldSize = 'sm' | 'md' | 'lg'

export type TextFieldProps = {
  size?: TextFieldSize
  start?: ReactNode
  end?: ReactNode
  clearable?: boolean
  clearLabel?: string
  className?: string
  inputClassName?: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
} & Omit<ComponentProps<'input'>, 'className' | 'size' | 'value' | 'defaultValue'>

const HEIGHTS: Record<TextFieldSize, string> = {
  sm: 'h-10 px-3 text-[16px] sm:text-[13px] [&_svg]:size-4',
  md: 'h-10 px-3.5 text-[16px] sm:text-[13.5px] [&_svg]:size-4',
  lg: 'h-12 px-4 text-[16px] sm:text-[15px] [&_svg]:size-[18px]',
}

const Cross = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" aria-hidden>
    <path d="M7 7l10 10M17 7 7 17" />
  </svg>
)

export function TextField({
  size = 'md',
  start,
  end,
  clearable = true,
  clearLabel = 'Effacer',
  className = '',
  inputClassName = '',
  value,
  defaultValue,
  onValueChange,
  onChange,
  disabled,
  readOnly,
  type = 'text',
  ...rest
}: TextFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [internal, setInternal] = useState(defaultValue ?? '')
  const current = value !== undefined ? value : internal
  const showClear = clearable && current !== '' && !disabled && !readOnly
  const invalid = rest['aria-invalid'] === true || rest['aria-invalid'] === 'true'

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value
    if (value === undefined) setInternal(next)
    onValueChange?.(next)
    onChange?.(event)
  }

  const clear = () => {
    if (value === undefined) setInternal('')
    onValueChange?.('')
    inputRef.current?.focus()
  }

  return (
    <div
      className={`group relative inline-flex min-w-0 items-center gap-2 rounded-xl border bg-[var(--surface)] text-[var(--ink)] transition-colors focus-within:border-[var(--brand)] focus-within:ring-[3px] focus-within:ring-[var(--brand-soft)] ${
        invalid
          ? 'border-[var(--danger)]'
          : 'border-[var(--line-strong)] hover:border-[color-mix(in_srgb,var(--ink)_28%,transparent)]'
      } ${HEIGHTS[size]} ${className}`}
    >
      {start ? <span className="flex shrink-0 items-center text-[var(--muted)] select-none">{start}</span> : null}
      <input
        {...rest}
        ref={inputRef}
        type={type}
        value={current}
        disabled={disabled}
        readOnly={readOnly}
        onChange={handleChange}
        className={`h-full min-w-0 flex-1 bg-transparent font-medium outline-none placeholder:font-normal placeholder:text-[var(--faint)] disabled:cursor-not-allowed ${inputClassName}`}
      />
      {end ? <span className="flex shrink-0 items-center text-[var(--muted)] select-none">{end}</span> : null}
      {showClear ? (
        <button
          type="button"
          onClick={clear}
          aria-label={clearLabel}
          className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-full text-[var(--muted)] transition-colors hover:bg-[var(--soft-strong)] hover:text-[var(--ink)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none [&_svg]:size-3.5"
        >
          <Cross />
        </button>
      ) : null}
    </div>
  )
}
