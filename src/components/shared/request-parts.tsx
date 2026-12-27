'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import { CheckmarkCircle02Icon, Download04Icon, Loading03Icon } from '@hugeicons/core-free-icons'
import { useState } from 'react'

import { Button } from '@/components/controls'
import { toast } from '@/components/controls/toaster'
import { StatusPill, primaryButtonClass } from '@/components/layout/ui'
import { useApp } from '@/components/providers/AppProvider'
import { formatDate } from '@/lib/decfast/format'
import { downloadDemoDocument, pdfFilenameFor } from '@/lib/decfast/pdf'
import type { DocumentType, IssuedDocument, RequestRecord } from '@/lib/decfast/types'
import { CITIZEN_STEPS, STATUS_META } from '@/lib/decfast/workflow'

export function RequestStatusPill({ status }: { status: RequestRecord['status'] }) {
  const meta = STATUS_META[status]
  return <StatusPill tone={meta.tone}>{meta.label}</StatusPill>
}

export function CitizenProgress({ status }: { status: RequestRecord['status'] }) {
  const meta = STATUS_META[status]
  if (status === 'rejected') return null
  const currentStep = meta.step ?? 1
  return (
    <ol className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Étapes de traitement de la demande">
      {CITIZEN_STEPS.map((entry) => {
        const done = entry.step < currentStep || status === 'completed'
        const current = entry.step === currentStep && status !== 'completed'
        return (
          <li
            key={entry.step}
            aria-current={current ? 'step' : undefined}
            className={`flex items-center gap-3 rounded-[var(--control-radius)] border px-3.5 py-3 ${
              current
                ? 'border-[var(--brand)] bg-[var(--brand-soft)]'
                : done
                  ? 'border-[var(--line)] bg-[var(--soft)]'
                  : 'border-[var(--line)] bg-[var(--surface)]'
            }`}
          >
            <span
              className={`grid size-7 shrink-0 place-items-center rounded-[var(--control-radius)] text-[12px] font-semibold tabular-nums ${
                done
                  ? 'bg-[var(--brand)] text-white'
                  : current
                    ? 'border-2 border-[var(--brand)] bg-[var(--surface)] text-[var(--brand-ink)]'
                    : 'bg-[var(--soft-strong)] text-[var(--muted)]'
              }`}
            >
              {done ? <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4" /> : entry.step}
            </span>
            <span className="min-w-0">
              <span className={`block text-[13px] leading-snug font-semibold ${current ? 'text-[var(--brand-ink)]' : done ? 'text-[var(--ink)]' : 'text-[var(--muted)]'}`}>
                {entry.label}
              </span>
              <span className="block text-[11px] text-[var(--muted)]">
                {done ? 'Étape franchie' : current ? 'Étape en cours' : 'À venir'}
              </span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}

export function RequestDataGrid({ type, data }: { type: DocumentType; data: Record<string, string> }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2">
      {type.formFields.map((field) => {
        const raw = (data[field.key] ?? '').trim()
        const value = !raw ? '' : field.type === 'date' ? formatDate(`${raw}T00:00:00`) : raw
        return (
          <div
            key={field.key}
            className={`rounded-[var(--control-radius)] border border-[var(--line)] bg-[var(--soft)] px-4 py-3 ${field.type === 'textarea' ? 'sm:col-span-2' : ''}`}
          >
            <dt className="text-[11.5px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase">{field.label}</dt>
            <dd className={`mt-1 text-[14px] leading-relaxed font-medium whitespace-pre-line ${value ? 'text-[var(--ink)]' : 'text-[var(--faint)] italic'}`}>
              {value || 'Non renseigné'}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}

export function DownloadPdfButton({
  request,
  issued,
  className = '',
  compact = false,
}: {
  request: RequestRecord
  issued: IssuedDocument
  className?: string
  compact?: boolean
}) {
  const { state } = useApp()
  const [busy, setBusy] = useState(false)

  const handleDownload = async () => {
    if (!state || busy || issued.revokedAt) return
    setBusy(true)
    try {
      await downloadDemoDocument(state, request, issued)
      toast.success('PDF téléchargé', {
        description: pdfFilenameFor(issued.documentReference),
      })
    } catch (error) {
      toast.error('Téléchargement impossible', {
        description: error instanceof Error ? error.message : 'Une erreur inattendue est survenue.',
      })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Button
      onClick={() => void handleDownload()}
      disabled={busy || Boolean(issued.revokedAt)}
      className={`${primaryButtonClass} ${compact ? 'dec-btn-sm' : ''} ${className}`}
    >
      {busy ? (
        <HugeiconsIcon icon={Loading03Icon} className="size-4 animate-spin motion-reduce:animate-none" />
      ) : (
        <HugeiconsIcon icon={Download04Icon} className="size-4" />
      )}
      {busy ? 'Préparation du PDF' : compact ? 'PDF' : 'Télécharger le PDF'}
    </Button>
  )
}
