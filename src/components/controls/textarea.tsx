'use client'

import { Textarea as UiTextarea } from '@ui-sdk/react/textarea'
import type { ComponentProps } from 'react'

export type TextareaProps = Omit<ComponentProps<typeof UiTextarea>, 'className'> & {
  className?: string
}

export function Textarea({ className = '', ...props }: TextareaProps) {
  return <UiTextarea {...props} className={`dec-field ${className}`.trim()} />
}
