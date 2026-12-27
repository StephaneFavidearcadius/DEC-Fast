'use client'

import { Switch as SwitchPrimitive, SwitchThumb } from '@ui-sdk/react/switch'

export type SwitchProps = {
  checked?: boolean
  onChange?: (checked: boolean) => void
  label?: string
  description?: string
  theme?: 'light' | 'dark'
  color?: string
  size?: 'sm' | 'md' | 'lg'
  labelSide?: 'left' | 'right'
  disabled?: boolean
  name?: string
}

const TRACK: Record<'sm' | 'md' | 'lg', { track: string; knob: string; on: string }> = {
  sm: { track: 'h-5 w-9', knob: 'size-4', on: 'data-[checked]:translate-x-4' },
  md: { track: 'h-6 w-11', knob: 'size-5', on: 'data-[checked]:translate-x-5' },
  lg: { track: 'h-7 w-12', knob: 'size-6', on: 'data-[checked]:translate-x-[22px]' },
}

export function Switch({
  checked = false,
  onChange,
  label = '',
  description,
  color,
  size = 'md',
  labelSide = 'right',
  disabled = false,
  name,
}: SwitchProps) {
  const sizing = TRACK[size]
  const activeStyle = checked && color ? { backgroundColor: color, borderColor: color } : undefined

  return (
    <label
      className={`flex min-h-11 max-w-full items-start gap-3 rounded-[var(--control-radius)] py-2 text-left ${
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
      } ${labelSide === 'left' ? 'flex-row-reverse justify-end text-right' : ''}`}
    >
      <SwitchPrimitive
        checked={checked}
        onCheckedChange={(next) => onChange?.(next === true)}
        disabled={disabled}
        name={name}
        aria-label={label || undefined}
        style={activeStyle}
        className={`relative mt-0.5 inline-flex shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:outline-none data-[checked]:border-[var(--brand)] data-[checked]:bg-[var(--brand)] data-[unchecked]:border-[var(--control-line)] data-[unchecked]:bg-[var(--soft-strong)] disabled:cursor-not-allowed ${sizing.track}`}
      >
        <SwitchThumb
          className={`block rounded-full bg-[var(--surface)] shadow-[var(--knob-shadow)] transition-transform data-[unchecked]:translate-x-0 ${sizing.knob} ${sizing.on}`}
        />
      </SwitchPrimitive>
      <span className="min-w-0">
        <span className="block text-[13px] leading-snug font-semibold text-[var(--ink)]">{label}</span>
        {description ? (
          <span className="mt-0.5 block text-[11.5px] leading-relaxed text-[var(--muted)]">{description}</span>
        ) : null}
      </span>
    </label>
  )
}
