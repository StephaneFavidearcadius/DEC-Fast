'use client'

import {
  Dialog as DialogPrimitive,
  DialogBackdrop,
  DialogClose as DialogClosePrimitive,
  DialogContent as DialogContentPrimitive,
  DialogDescription as DialogDescriptionPrimitive,
  DialogTitle as DialogTitlePrimitive,
} from '@ui-sdk/react/dialog'
import type { ComponentProps, HTMLAttributes, ReactNode } from 'react'

export type DialogProps = {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children?: ReactNode
}

export function Dialog({ open = false, onOpenChange, children }: DialogProps) {
  return (
    <DialogPrimitive
      open={open}
      onOpenChange={(next) => {
        onOpenChange?.(next)
      }}
    >
      {children}
    </DialogPrimitive>
  )
}

export type DialogContentProps = HTMLAttributes<HTMLDivElement> & {
  children?: ReactNode
  className?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

const WIDTHS: Record<'sm' | 'md' | 'lg' | 'xl', string> = {
  sm: 'w-[min(28rem,calc(100vw-2rem))]',
  md: 'w-[min(32rem,calc(100vw-2rem))]',
  lg: 'w-[min(36rem,calc(100vw-2rem))]',
  xl: 'w-[min(58rem,calc(100vw-2rem))]',
}

export function DialogContent({ children, className = '', size = 'sm', ...rest }: DialogContentProps) {
  return (
    <>
      <DialogBackdrop className="fixed inset-0 z-50 bg-[var(--overlay)]" />
      <DialogContentPrimitive
        {...rest}
        className={`fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[var(--panel-radius)] border border-[var(--control-line)] bg-[var(--surface)] p-6 text-[var(--ink)] shadow-[var(--dialog-shadow)] focus:outline-none sm:p-7 ${WIDTHS[size]} ${className}`}
      >
        {children}
      </DialogContentPrimitive>
    </>
  )
}

export function DialogIcon({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return (
    <span className={`mb-4 grid size-12 shrink-0 place-items-center rounded-[var(--control-radius)] [&_svg]:size-5 ${className}`}>
      {children}
    </span>
  )
}

export function DialogTitle({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return (
    <DialogTitlePrimitive className={`text-[20px] leading-tight font-semibold tracking-[-0.02em] text-[var(--ink)] ${className}`}>
      {children}
    </DialogTitlePrimitive>
  )
}

export function DialogDescription({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return (
    <DialogDescriptionPrimitive className={`mt-2 text-[13px] leading-relaxed text-[var(--muted)] ${className}`}>
      {children}
    </DialogDescriptionPrimitive>
  )
}

export function DialogFooter({
  stack = true,
  className = '',
  children,
}: {
  stack?: boolean
  className?: string
  children?: ReactNode
}) {
  return (
    <div
      className={`mt-5 flex gap-2.5 ${stack ? 'flex-col-reverse' : 'flex-col-reverse sm:flex-row sm:items-center sm:justify-end'} ${className}`}
    >
      {children}
    </div>
  )
}

const CLOSE_VARIANTS: Record<'quiet' | 'solid' | 'destructive', string> = {
  quiet: 'dec-btn dec-btn-secondary',
  solid: 'dec-btn dec-btn-primary',
  destructive: 'dec-btn dec-btn-outline-danger',
}

export type DialogCloseProps = ComponentProps<typeof DialogClosePrimitive> & {
  variant?: 'quiet' | 'solid' | 'destructive'
  className?: string
}

export function DialogClose({
  variant = 'quiet',
  className = '',
  children,
  type = 'button',
  ...rest
}: DialogCloseProps) {
  return (
    <DialogClosePrimitive
      {...rest}
      type={type}
      className={`${CLOSE_VARIANTS[variant]} ${className}`}
    >
      {children}
    </DialogClosePrimitive>
  )
}
