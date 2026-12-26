'use client'

import { Checkbox as CheckboxPrimitive, CheckboxIndicator } from '@ui-sdk/react/checkbox'

export type CheckboxProps = {
  checked?: boolean
  onChange?: (checked: boolean) => void
  label?: string
  description?: string
  theme?: 'light' | 'dark'
  color?: string
  shape?: 'rounded' | 'circle'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  name?: string
}

const BOX: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'size-[18px]',
  md: 'size-[22px]',
  lg: 'size-7',
}

function CheckMark() {
  return (
    <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3.2 8.4l3 3 6.6-7" />
    </svg>
  )
}

export function Checkbox({
  checked = false,
  onChange,
  label = '',
  description,
  color,
  shape = 'rounded',
  size = 'sm',
  disabled = false,
  name,
}: CheckboxProps) {
  const activeStyle = checked && color ? { backgroundColor: color, borderColor: color } : undefined

  return (
    <label
      className={`inline-flex cursor-pointer items-start gap-2.5 select-none ${
        disabled ? 'cursor-not-allowed opacity-55' : ''
      }`}
    >
      <CheckboxPrimitive
        checked={checked}
        onCheckedChange={(next) => onChange?.(next === true)}
        disabled={disabled}
        name={name}
        style={activeStyle}
        className={`mt-px grid shrink-0 cursor-pointer place-items-center border transition-colors focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 data-[checked]:border-[var(--brand)] data-[checked]:bg-[var(--brand)] data-[checked]:text-white data-[unchecked]:border-[var(--line-strong)] data-[unchecked]:bg-[var(--surface)] data-[unchecked]:text-transparent disabled:cursor-not-allowed ${BOX[size]} ${
          shape === 'circle' ? 'rounded-full' : 'rounded-[5px]'
        }`}
      >
        <CheckboxIndicator keepMounted className="grid place-items-center">
          <CheckMark />
        </CheckboxIndicator>
      </CheckboxPrimitive>
      <span className="min-w-0">
        <span className="block text-[12.5px] leading-snug font-medium text-[var(--ink)]">{label}</span>
        {description ? (
          <span className="mt-0.5 block text-[11.5px] leading-relaxed text-[var(--muted)]">{description}</span>
        ) : null}
      </span>
    </label>
  )
}
