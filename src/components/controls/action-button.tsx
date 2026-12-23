'use client'

import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'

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
  className?: string
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className' | 'onClick'>

type ActionState = 'idle' | 'pending' | 'success' | 'error'

const SIZES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-8 px-4 text-[13px]',
  md: 'h-10 px-5 text-sm',
  lg: 'h-12 px-6 text-[15px]',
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

  const run = async (event: React.MouseEvent<HTMLButtonElement>) => {
    if (type === 'submit') event.preventDefault()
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

  return (
    <button
      {...rest}
      type={type}
      disabled={disabled || state === 'pending'}
      aria-busy={state === 'pending' || undefined}
      onClick={(event) => void run(event)}
      className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-[#1d4ed8] bg-[#2563eb] font-semibold text-white shadow-[0_1px_2px_rgba(37,99,235,0.28)] transition-colors hover:bg-[#1d4ed8] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:cursor-not-allowed disabled:opacity-50 ${SIZES[size]} ${className}`}
    >
      {state === 'pending' ? (
        <span
          aria-hidden
          className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white motion-reduce:animate-none"
        />
      ) : null}
      <span>{label}</span>
    </button>
  )
}
