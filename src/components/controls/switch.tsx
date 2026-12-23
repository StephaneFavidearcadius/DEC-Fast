'use client'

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
  sm: { track: 'h-5 w-9', knob: 'size-4', on: 'translate-x-4' },
  md: { track: 'h-6 w-11', knob: 'size-5', on: 'translate-x-5' },
  lg: { track: 'h-7 w-12', knob: 'size-6', on: 'translate-x-[22px]' },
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
}: SwitchProps) {
  const sizing = TRACK[size]
  const activeStyle = checked && color ? { backgroundColor: color, borderColor: color } : undefined

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label || undefined}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      className={`flex max-w-full cursor-pointer items-start gap-3 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
        labelSide === 'left' ? 'flex-row-reverse justify-end text-right' : ''
      }`}
    >
      <span
        aria-hidden
        style={activeStyle}
        className={`relative mt-0.5 inline-flex shrink-0 items-center rounded-full border p-0.5 transition-colors ${
          sizing.track
        } ${checked ? 'border-[var(--brand)] bg-[var(--brand)]' : 'border-[var(--line-strong)] bg-[var(--soft-strong)]'}`}
      >
        <span
          className={`block rounded-full bg-white shadow-[0_1px_3px_rgba(11,15,25,0.22)] transition-transform ${sizing.knob} ${
            checked ? sizing.on : 'translate-x-0'
          }`}
        />
      </span>
      <span className="min-w-0">
        <span className="block text-[13px] leading-snug font-semibold text-[var(--ink)]">{label}</span>
        {description ? (
          <span className="mt-0.5 block text-[11.5px] leading-relaxed text-[var(--muted)]">{description}</span>
        ) : null}
      </span>
    </button>
  )
}
