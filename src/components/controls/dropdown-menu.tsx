'use client'

import {
  Menu as MenuPrimitive,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from '@ui-sdk/react/menu'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

export function DropdownMenu({ children }: { children?: ReactNode }) {
  return <MenuPrimitive>{children}</MenuPrimitive>
}

export type DropdownMenuTriggerProps = {
  children?: ReactNode
  className?: string
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'>

export function DropdownMenuTrigger({ children, className = '', type = 'button', onClick, ...rest }: DropdownMenuTriggerProps) {
  return (
    <MenuTrigger
      {...rest}
      type={type}
      onClick={onClick}
      className={`dec-btn dec-btn-secondary px-3 [&_svg]:size-4 ${className}`}
    >
      {children}
    </MenuTrigger>
  )
}

export type DropdownMenuContentProps = {
  children?: ReactNode
  className?: string
  align?: 'start' | 'center' | 'end'
  sideOffset?: number
}

export function DropdownMenuContent({
  children,
  className = '',
  align = 'start',
  sideOffset = 8,
}: DropdownMenuContentProps) {
  return (
    <MenuContent
      side="bottom"
      align={align}
      sideOffset={sideOffset}
      className={`z-50 min-w-[12rem] rounded-[var(--card-radius)] border border-[var(--control-line)] bg-[var(--surface)] p-1.5 text-[var(--ink)] shadow-[var(--popover-shadow)] ${className}`}
    >
      {children}
    </MenuContent>
  )
}

export function DropdownMenuItem({
  children,
  onClick,
  destructive = false,
  className = '',
}: {
  children?: ReactNode
  onClick?: () => void
  destructive?: boolean
  className?: string
}) {
  return (
    <MenuItem
      destructive={destructive}
      onSelect={() => onClick?.()}
      className={`flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-[var(--control-radius)] px-3 py-2.5 text-left text-[13px] font-medium transition-colors outline-none [&_svg]:size-4 [&_svg]:shrink-0 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 ${
        destructive
          ? 'text-[var(--danger-ink)] data-[highlighted]:bg-[var(--danger-soft)]'
          : 'text-[var(--ink)] data-[highlighted]:bg-[var(--soft-strong)]'
      } ${className}`}
    >
      {children}
    </MenuItem>
  )
}

export function DropdownMenuSeparator() {
  return <MenuSeparator className="my-1.5 h-px bg-[var(--line)]" />
}
