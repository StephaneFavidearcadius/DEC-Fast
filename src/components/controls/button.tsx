'use client'

import { Button as UiButton, type ButtonProps as UiButtonProps } from '@ui-sdk/react/button'

export type ButtonProps = Omit<UiButtonProps, 'pendingAnnouncement'> & {
  pendingAnnouncement?: string
}

const PENDING_CLASSES = 'data-[pending]:cursor-not-allowed data-[pending]:opacity-50'

function mergeClassName(className: UiButtonProps['className']): UiButtonProps['className'] {
  if (typeof className === 'function') {
    return (state) => [PENDING_CLASSES, className(state)].filter(Boolean).join(' ')
  }
  return className ? `${PENDING_CLASSES} ${className}` : PENDING_CLASSES
}

export function Button({ type = 'button', pendingAnnouncement = 'Chargement', className, ...props }: ButtonProps) {
  return (
    <UiButton
      {...props}
      type={type}
      pendingAnnouncement={pendingAnnouncement}
      className={mergeClassName(className)}
    />
  )
}
