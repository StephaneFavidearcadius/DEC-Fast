'use client'

import { FileInput as UiFileInput } from '@ui-sdk/react/file-input'
import { useLayoutEffect, useRef, type ComponentProps } from 'react'

export {
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
  type FileInputDropzoneProps,
  type FileInputItemProps,
  type FileInputItemRemoveState,
  type FileInputItemState,
  type FileInputTriggerProps,
  type FileInputValueChangeDetails,
} from '@ui-sdk/react/file-input'

export type FileInputProps = Omit<ComponentProps<typeof UiFileInput>, 'className'> & {
  /** Accessible name given to the internal file input. */
  inputLabel: string
  className?: string
}

export function FileInput({ inputLabel, className = '', ...props }: FileInputProps) {
  const rootRef = useRef<HTMLDivElement | null>(null)

  useLayoutEffect(() => {
    const input = rootRef.current?.querySelector<HTMLInputElement>('input[type="file"]')
    if (!input) return
    input.setAttribute('aria-label', inputLabel)
    // The ui-sdk keeps the internal input out of pointer hit-testing; tests drive it directly.
    input.style.pointerEvents = 'auto'
  }, [inputLabel])

  return <UiFileInput {...props} ref={rootRef} className={className} />
}
