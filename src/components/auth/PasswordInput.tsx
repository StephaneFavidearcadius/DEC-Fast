'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import { EyeIcon, EyeOffIcon, LockPasswordIcon } from '@hugeicons/core-free-icons'
import { useState } from 'react'

import { GlassInput, type GlassInputProps } from '@/components/liquid-glass/glass-input'

type PasswordInputProps = Omit<GlassInputProps, 'type' | 'start' | 'end'>

export function PasswordInput({ clearLabel = 'Effacer le mot de passe', ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false)

  return (
    <GlassInput
      {...props}
      type={visible ? 'text' : 'password'}
      start={<HugeiconsIcon icon={LockPasswordIcon} />}
      clearLabel={clearLabel}
      end={
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          aria-pressed={visible}
          className="grid size-7 shrink-0 place-items-center rounded-full opacity-70 transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
        >
          <HugeiconsIcon icon={visible ? EyeOffIcon : EyeIcon} className="size-4" />
        </button>
      }
    />
  )
}
