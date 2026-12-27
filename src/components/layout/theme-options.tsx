export function Brand({
  compact = false,
  tone = 'default',
}: {
  compact?: boolean
  tone?: 'default' | 'on-brand'
}) {
  const onBrand = tone === 'on-brand'

  return (
    <div className={`flex min-w-0 items-center gap-2.5 ${compact ? 'justify-center' : ''}`}>
      <img
        src="/brand/dec-fast-logo.png"
        alt=""
        width={36}
        height={36}
        draggable={false}
        className="block size-9 shrink-0 rounded-[var(--control-radius)] bg-[var(--surface)] object-contain select-none"
      />
      {!compact && (
        <span className="flex min-w-0 flex-col">
          <span
            className={`text-[17px] leading-none font-semibold tracking-[-0.02em] ${
              onBrand ? 'text-[var(--on-brand)]' : ''
            }`}
          >
            DEC Fast
          </span>
          <span
            className={`mt-1 text-[11px] leading-none ${
              onBrand ? 'text-[var(--on-brand-muted)]' : 'text-[var(--muted)]'
            }`}
          >
            Diplômes et attestations
          </span>
        </span>
      )}
    </div>
  )
}
