'use client'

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
      <input
        type="checkbox"
        name={name}
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange?.(event.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        style={activeStyle}
        className={`mt-px grid shrink-0 place-items-center border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--brand)] peer-focus-visible:ring-offset-2 ${BOX[size]} ${
          shape === 'circle' ? 'rounded-full' : 'rounded-[5px]'
        } ${checked ? 'border-[var(--brand)] bg-[var(--brand)] text-white' : 'border-[var(--line-strong)] bg-[var(--surface)] text-transparent'}`}
      >
        <CheckMark />
      </span>
      <span className="min-w-0">
        <span className="block text-[12.5px] leading-snug font-medium text-[var(--ink)]">{label}</span>
        {description ? (
          <span className="mt-0.5 block text-[11.5px] leading-relaxed text-[var(--muted)]">{description}</span>
        ) : null}
      </span>
    </label>
  )
}
