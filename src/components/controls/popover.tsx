'use client'

import {
  Popover as PopoverPrimitive,
  PopoverClose as PopoverClosePrimitive,
  PopoverContent as PopoverContentPrimitive,
  PopoverDescription as PopoverDescriptionPrimitive,
  PopoverTitle as PopoverTitlePrimitive,
  PopoverTrigger as PopoverTriggerPrimitive,
} from '@ui-sdk/react/popover'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

export function Popover({ children }: { children?: ReactNode }) {
  return <PopoverPrimitive>{children}</PopoverPrimitive>
}

export type PopoverTriggerProps = {
  children?: ReactNode
  className?: string
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'>

export function PopoverTrigger({ children, className = '', type = 'button', onClick, ...rest }: PopoverTriggerProps) {
  return (
    <PopoverTriggerPrimitive
      {...rest}
      type={type}
      onClick={onClick}
      className={`dec-btn dec-btn-secondary dec-btn-icon [&_svg]:size-[18px] ${className}`}
    >
      {children}
    </PopoverTriggerPrimitive>
  )
}

export type PopoverContentProps = {
  children?: ReactNode
  className?: string
  align?: 'start' | 'center' | 'end'
  side?: 'top' | 'bottom'
  sideOffset?: number
  over?: 'center' | 'edge'
}

export function PopoverContent({
  children,
  className = '',
  align = 'end',
  side = 'bottom',
  sideOffset = 8,
}: PopoverContentProps) {
  return (
    <PopoverContentPrimitive
      side={side}
      align={align}
      sideOffset={sideOffset}
      className={`z-50 rounded-[var(--card-radius)] border border-[var(--control-line)] bg-[var(--surface)] p-4 text-[var(--ink)] shadow-[var(--popover-shadow)] ${className}`}
    >
      {children}
    </PopoverContentPrimitive>
  )
}

export function PopoverTitle({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return (
    <PopoverTitlePrimitive className={`text-[15px] leading-snug font-semibold tracking-[-0.01em] ${className}`}>
      {children}
    </PopoverTitlePrimitive>
  )
}

export function PopoverDescription({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return (
    <PopoverDescriptionPrimitive className={`mt-0.5 text-[12px] leading-relaxed text-[var(--muted)] ${className}`}>
      {children}
    </PopoverDescriptionPrimitive>
  )
}

export type PopoverCloseProps = {
  variant?: 'quiet' | 'solid'
  className?: string
  children?: ReactNode
  onClick?: ButtonHTMLAttributes<HTMLButtonElement>['onClick']
  disabled?: boolean
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children' | 'onClick'>

export function PopoverClose({
  variant = 'quiet',
  className = '',
  children,
  onClick,
  disabled,
  type = 'button',
  ...rest
}: PopoverCloseProps) {
  return (
    <PopoverClosePrimitive
      {...rest}
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`dec-btn dec-btn-sm ${variant === 'solid' ? 'dec-btn-primary' : 'dec-btn-ghost'} ${className}`}
    >
      {children}
    </PopoverClosePrimitive>
  )
}
