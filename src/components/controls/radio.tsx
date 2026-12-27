'use client'

import {
  Radio as UiRadio,
  RadioIndicator as UiRadioIndicator,
  type RadioIndicatorState,
  type RadioState,
} from '@ui-sdk/react/radio'
import type { ComponentProps } from 'react'

export { RadioGroup, type RadioGroupOptions } from '@ui-sdk/react/radio'

type UiRadioProps = ComponentProps<typeof UiRadio>
type UiRadioIndicatorProps = ComponentProps<typeof UiRadioIndicator>

export type RadioProps = Omit<UiRadioProps, 'className'> & {
  className?: string | ((state: RadioState) => string | undefined)
}

export type RadioIndicatorProps = Omit<UiRadioIndicatorProps, 'className'> & {
  className?: string | ((state: RadioIndicatorState) => string | undefined)
}

const RADIO_CLASSES =
  'mt-1 grid size-4 shrink-0 cursor-pointer place-items-center rounded-none border border-[var(--control-line)] bg-[var(--surface)] p-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 data-[checked]:border-[var(--brand)] data-[checked]:bg-[var(--brand)] data-[disabled]:cursor-not-allowed'

const INDICATOR_CLASSES = 'block size-1.5 rounded-none bg-[var(--surface)] data-[unchecked]:opacity-0'

export function Radio({ className = '', ...props }: RadioProps) {
  return (
    <UiRadio
      {...props}
      className={
        typeof className === 'function'
          ? (state) => `${RADIO_CLASSES} ${className(state) ?? ''}`.trim()
          : `${RADIO_CLASSES} ${className}`.trim()
      }
    />
  )
}

export function RadioIndicator({ className = '', ...props }: RadioIndicatorProps) {
  return (
    <UiRadioIndicator
      aria-hidden
      {...props}
      className={
        typeof className === 'function'
          ? (state) => `${INDICATOR_CLASSES} ${className(state) ?? ''}`.trim()
          : `${INDICATOR_CLASSES} ${className}`.trim()
      }
    />
  )
}
