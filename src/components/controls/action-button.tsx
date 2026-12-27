import { Button } from '@ui-sdk/react/button'
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type MouseEvent, type ReactNode } from 'react'

export type ActionButtonProps = {
  children: ReactNode
  onAction: () => unknown
  onActionError?: (error: unknown) => void
  pendingLabel?: ReactNode
  successLabel?: ReactNode
  errorLabel?: ReactNode
  resetAfter?: number
  resetKey?: unknown
  size?: 'sm' | 'md' | 'lg'
  variant?: 'primary' | 'danger'
  className?: string
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className' | 'onClick'>

type ActionState = 'idle' | 'pending' | 'success' | 'error'

const SIZES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'dec-btn-sm',
  md: '',
  lg: 'dec-btn-lg',
}

export function ActionButton({
  children,
  onAction,
  onActionError,
  pendingLabel,
  successLabel,
  errorLabel,
  resetAfter = 0,
  resetKey,
  size = 'md',
  variant = 'primary',
  className = '',
  disabled,
  type = 'button',
  ...rest
}: ActionButtonProps) {
  const [state, setState] = useState<ActionState>('idle')
  const alive = useRef(true)
  const timer = useRef<number | null>(null)

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      if (timer.current !== null) window.clearTimeout(timer.current)
    }
  }, [])

  useEffect(() => {
    if (timer.current !== null) window.clearTimeout(timer.current)
    setState('idle')
  }, [resetKey])

  const run = async () => {
    if (state === 'pending' || disabled) return
    if (timer.current !== null) window.clearTimeout(timer.current)
    setState('pending')
    try {
      await onAction()
      if (!alive.current) return
      setState('success')
      if (resetAfter > 0) {
        timer.current = window.setTimeout(() => {
          if (alive.current) setState('idle')
        }, resetAfter)
      }
    } catch (error) {
      onActionError?.(error)
      if (alive.current) setState('error')
    }
  }

  const label =
    state === 'pending'
      ? (pendingLabel ?? children)
      : state === 'success'
        ? (successLabel ?? children)
        : state === 'error'
          ? (errorLabel ?? children)
          : children

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    if (type === 'submit') event.preventDefault()
    return run()
  }

  return (
    <Button
      {...rest}
      type={type}
      disabled={disabled}
      onClick={handleClick}
      className={`dec-btn ${variant === 'danger' ? 'dec-btn-danger' : 'dec-btn-primary'} data-[pending]:cursor-not-allowed data-[pending]:opacity-50 ${SIZES[size]} ${className}`}
    >
      {state === 'pending' ? (
        <span
          aria-hidden
          className="size-4 animate-spin rounded-none border-2 border-white/40 border-t-white motion-reduce:animate-none"
        />
      ) : null}
      <span>{label}</span>
    </Button>
  )
}
