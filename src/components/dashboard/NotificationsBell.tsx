'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import {
  AlertCircleIcon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  DocumentValidationIcon,
  InformationCircleIcon,
  Notification01Icon,
  Note01Icon,
  CancelCircleIcon,
  InboxIcon,
} from '@hugeicons/core-free-icons'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import {
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverContent,
  GlassPopoverDescription,
  GlassPopoverTitle,
  GlassPopoverTrigger,
} from '@/components/liquid-glass/glass-popover'
import { toast } from '@/components/liquid-glass/glass-toast'
import { useApp } from '@/components/providers/AppProvider'
import { initialsOf } from '@/lib/decfast/format'
import { notificationsFor } from '@/lib/decfast/service'
import type { AppNotification, NotificationType } from '@/lib/decfast/types'
import { timeAgo } from '@/lib/decfast/format'

const NOTIFICATION_ICONS: Record<NotificationType, typeof Notification01Icon> = {
  request_submitted: DocumentValidationIcon,
  request_taken: Clock01Icon,
  additional_info_required: AlertCircleIcon,
  request_accepted: CheckmarkCircle02Icon,
  request_rejected: CancelCircleIcon,
  document_available: DocumentValidationIcon,
  request_completed: CheckmarkCircle02Icon,
  document_revoked: AlertCircleIcon,
  staff_message: Note01Icon,
}

export function notificationIcon(type: NotificationType) {
  return NOTIFICATION_ICONS[type] ?? InformationCircleIcon
}

export function NotificationsBell() {
  const router = useRouter()
  const { state, session, markNotificationRead, markAllNotificationsRead } = useApp()
  const [busyId, setBusyId] = useState<string | null>(null)
  const [markingAll, setMarkingAll] = useState(false)

  const notifications = notificationsFor(state ?? undefined, session?.userId)
  const unread = notifications.filter((item) => !item.readAt)
  const unreadCount = unread.length
  const preview = notifications.slice(0, 6)
  const isCitizen = session?.role === 'citizen'

  const openNotification = async (notification: AppNotification) => {
    if (!notification.readAt) {
      setBusyId(notification.id)
      await markNotificationRead(notification.id)
      setBusyId(null)
    }
    if (notification.requestId) {
      router.push(isCitizen ? `/citoyen/demandes/${notification.requestId}` : `/admin/demandes/${notification.requestId}`)
    } else if (isCitizen) {
      router.push('/citoyen/notifications')
    }
  }

  const markAll = async () => {
    if (unreadCount === 0) return
    setMarkingAll(true)
    const result = await markAllNotificationsRead()
    setMarkingAll(false)
    if (result.ok) {
      toast.success('Notifications marquées comme lues', {
        description: result.value.count > 0 ? `${result.value.count} notification${result.value.count > 1 ? 's' : ''} mise${result.value.count > 1 ? 's' : ''} à jour.` : 'Votre centre de notifications est à jour.',
      })
    }
  }

  return (
    <GlassPopover>
      <GlassPopoverTrigger aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} non lue${unreadCount > 1 ? 's' : ''}` : 'Notifications'} className="!h-10 !w-10 shrink-0 !px-0">
        <span className="relative flex items-center justify-center">
          <HugeiconsIcon icon={Notification01Icon} />
          {unreadCount > 0 ? (
            <span
              aria-hidden
              className="absolute -top-1 -right-1 grid min-w-4 place-items-center rounded-full bg-[var(--brand)] px-1 text-[9px] leading-4 font-bold text-white ring-2 ring-[var(--header)]"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          ) : null}
        </span>
      </GlassPopoverTrigger>
      <GlassPopoverContent over="edge" side="bottom" align="end" sideOffset={10} className="w-[min(23rem,calc(100vw-2rem))]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <GlassPopoverTitle>Notifications</GlassPopoverTitle>
            <GlassPopoverDescription>
              {unreadCount > 0
                ? `${unreadCount} notification${unreadCount > 1 ? 's' : ''} non lue${unreadCount > 1 ? 's' : ''}.`
                : 'Vous êtes à jour.'}
            </GlassPopoverDescription>
          </div>
          {unreadCount > 0 ? (
            <span className="mt-1 rounded-full bg-[var(--brand-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--brand-ink)] tabular-nums">
              {unreadCount}
            </span>
          ) : null}
        </div>

        {preview.length === 0 ? (
          <div className="mt-4 flex flex-col items-center gap-2 rounded-2xl border border-dashed border-[var(--line-strong)] px-4 py-7 text-center">
            <span className="grid size-10 place-items-center rounded-full bg-[var(--soft-strong)] text-[var(--muted)]">
              <HugeiconsIcon icon={InboxIcon} className="size-5" />
            </span>
            <p className="text-[13px] font-semibold text-[var(--ink)]">Aucune notification</p>
            <p className="max-w-[230px] text-[12px] leading-relaxed text-[var(--muted)]">
              {isCitizen
                ? 'Les changements de statut et les documents disponibles apparaîtront ici.'
                : 'Les notifications sont destinées aux citoyens dans cette démonstration.'}
            </p>
          </div>
        ) : (
          <ul className="mt-4 flex max-h-[360px] flex-col gap-2 overflow-y-auto pr-0.5">
            {preview.map((notification) => (
              <li key={notification.id}>
                <button
                  type="button"
                  disabled={busyId === notification.id}
                  onClick={() => void openNotification(notification)}
                  className={`flex w-full items-start gap-3 rounded-2xl px-2.5 py-2.5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none ${
                    notification.readAt ? 'hover:bg-[var(--soft)]' : 'bg-[var(--brand-soft)]/60 hover:bg-[var(--brand-soft)]'
                  }`}
                >
                  <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-[var(--surface)] text-[var(--brand-ink)] ring-1 ring-[var(--line)]">
                    <HugeiconsIcon icon={notificationIcon(notification.type)} className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="text-[13px] leading-snug font-semibold text-[var(--ink)]">{notification.title}</span>
                      {!notification.readAt ? <span aria-label="Non lue" className="mt-1.5 size-2 shrink-0 rounded-full bg-[var(--brand)]" /> : null}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-[12px] leading-relaxed text-[var(--muted)]">{notification.body}</span>
                    <span className="mt-1 block text-[11px] font-medium text-[var(--faint)]">{timeAgo(notification.createdAt)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          {isCitizen ? (
            <GlassPopoverClose
              onClick={() => router.push('/citoyen/notifications')}
              className="!text-[12.5px] !font-semibold !text-[var(--brand-ink)]"
            >
              Tout voir
            </GlassPopoverClose>
          ) : (
            <span className="text-[11.5px] text-[var(--muted)]">Centre de notifications</span>
          )}
          {unreadCount > 0 ? (
            <GlassPopoverClose
              variant="solid"
              disabled={markingAll}
              onClick={() => void markAll()}
              className="!bg-[#2563eb] !text-[12.5px] !text-white hover:!bg-[#1d4ed8]"
            >
              {markingAll ? 'Mise à jour…' : 'Tout marquer comme lu'}
            </GlassPopoverClose>
          ) : null}
        </div>
      </GlassPopoverContent>
    </GlassPopover>
  )
}

export function AvatarBubble({ firstName, lastName, className = '' }: { firstName: string; lastName: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={`grid size-9 shrink-0 place-items-center rounded-full border border-[var(--line)] bg-[var(--soft-strong)] text-[11px] font-bold text-[var(--ink)] ${className}`}
    >
      {initialsOf(firstName, lastName)}
    </span>
  )
}
