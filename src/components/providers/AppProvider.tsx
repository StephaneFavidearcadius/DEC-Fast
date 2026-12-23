'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

import { Toaster } from '@/components/controls/toaster'

import * as service from '@/lib/decfast/service'
import { STATE_STORAGE_KEY, createSeedState } from '@/lib/decfast/seed'
import type {
  AppNotification,
  AppSettings,
  AppState,
  DocumentType,
  IssuedDocument,
  RequestRecord,
  Result,
  Session,
  StaffAccount,
} from '@/lib/decfast/types'

export type AppContextValue = {
  ready: boolean
  state: AppState | null
  session: Session | null
  startCitizenOtp: (npi: string) => Promise<Result<{ expiresAt: string }>>
  verifyCitizenOtp: (npi: string, code: string) => Promise<Result<{ session: Session }>>
  signInStaff: (email: string, password: string) => Promise<Result<{ session: Session }>>
  signOut: () => Promise<Result<{ signedOut: true }>>
  createRequest: (input: unknown) => Promise<Result<{ request: RequestRecord }>>
  addRequestFiles: (requestId: string, files: unknown) => Promise<Result<{ request: RequestRecord }>>
  transitionRequest: (requestId: string, input: unknown) => Promise<Result<{ request: RequestRecord; issuedDocument?: IssuedDocument }>>
  addStaffComment: (requestId: string, input: unknown) => Promise<Result<{ request: RequestRecord }>>
  reviewRequestDocument: (requestId: string, input: unknown) => Promise<Result<{ request: RequestRecord }>>
  revokeIssuedDocument: (issuedDocumentId: string, reason: string) => Promise<Result<{ issuedDocument: IssuedDocument }>>
  createStaffAccount: (input: unknown) => Promise<Result<{ account: StaffAccount }>>
  updateStaffAccount: (accountId: string, patch: { role?: 'agent' | 'admin'; service?: string; isActive?: boolean }) => Promise<Result<{ account: StaffAccount }>>
  saveDocumentType: (input: unknown) => Promise<Result<{ documentType: DocumentType }>>
  toggleDocumentType: (documentTypeId: string) => Promise<Result<{ documentType: DocumentType }>>
  updateSettings: (patch: Partial<AppSettings>) => Promise<Result<{ settings: AppSettings }>>
  markNotificationRead: (notificationId: string) => Promise<Result<{ notification: AppNotification }>>
  markAllNotificationsRead: () => Promise<Result<{ count: number }>>
  resetDemo: () => void
}

const AppContext = createContext<AppContextValue | null>(null)

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))

function isAppState(value: unknown): value is AppState {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<AppState>
  return (
    candidate.schemaVersion === 1 &&
    Array.isArray(candidate.accounts) &&
    Array.isArray(candidate.documentTypes) &&
    Array.isArray(candidate.requests) &&
    Array.isArray(candidate.issuedDocuments) &&
    Array.isArray(candidate.notifications) &&
    Array.isArray(candidate.auditLogs) &&
    !!candidate.settings &&
    typeof candidate.settings.demoOtpCode === 'string' &&
    !!candidate.otpChallenges &&
    typeof candidate.otpChallenges === 'object' &&
    !!candidate.otpThrottle &&
    !!candidate.staffThrottle
  )
}

function loadState(): AppState {
  if (typeof window === 'undefined') return createSeedState()
  try {
    const raw = window.localStorage.getItem(STATE_STORAGE_KEY)
    if (raw) {
      const parsed: unknown = JSON.parse(raw)
      if (isAppState(parsed)) return parsed
    }
  } catch {
    // Stockage local illisible ou indisponible : on repart des données initiales.
  }
  return createSeedState()
}

function persistState(state: AppState): void {
  try {
    window.localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Le quota peut être dépassé : l'état reste en mémoire pour la session.
  }
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp doit être utilisé dans AppProvider')
  return context
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState | null>(null)
  const stateRef = useRef<AppState | null>(null)

  useEffect(() => {
    const initial = loadState()
    stateRef.current = initial
    setState(initial)
  }, [])

  const mutate = useCallback(<T,>(apply: (draft: AppState) => Result<T>): Result<T> => {
    const current = stateRef.current
    if (!current) return { ok: false, error: 'Application en cours de chargement. Réessayez dans un instant.' }
    const draft = structuredClone(current)
    const result = apply(draft)
    if (result.ok) {
      stateRef.current = draft
      setState(draft)
      persistState(draft)
    }
    return result
  }, [])

  const run = useCallback(
    async <T,>(fn: (draft: AppState) => Result<T>): Promise<Result<T>> => {
      await wait(320)
      return mutate(fn)
    },
    [mutate],
  )

  const value = useMemo<AppContextValue>(() => {
    const session = state?.session ?? null
    return {
      ready: state !== null,
      state,
      session,
      startCitizenOtp: (npi) => run((draft) => service.startCitizenOtp(draft, npi)),
      verifyCitizenOtp: (npi, code) => run((draft) => service.verifyCitizenOtp(draft, npi, code)),
      signInStaff: (email, password) => run((draft) => service.signInStaff(draft, email, password)),
      signOut: () => run((draft) => service.signOut(draft, draft.session)),
      createRequest: (input) => run((draft) => service.createRequest(draft, draft.session, input)),
      addRequestFiles: (requestId, files) => run((draft) => service.addRequestFiles(draft, draft.session, requestId, files)),
      transitionRequest: (requestId, input) => run((draft) => service.transitionRequest(draft, draft.session, requestId, input)),
      addStaffComment: (requestId, input) => run((draft) => service.addStaffComment(draft, draft.session, requestId, input)),
      reviewRequestDocument: (requestId, input) => run((draft) => service.reviewRequestDocument(draft, draft.session, requestId, input)),
      revokeIssuedDocument: (issuedDocumentId, reason) => run((draft) => service.revokeIssuedDocument(draft, draft.session, issuedDocumentId, reason)),
      createStaffAccount: (input) => run((draft) => service.createStaffAccount(draft, draft.session, input)),
      updateStaffAccount: (accountId, patch) => run((draft) => service.updateStaffAccount(draft, draft.session, accountId, patch)),
      saveDocumentType: (input) => run((draft) => service.saveDocumentType(draft, draft.session, input)),
      toggleDocumentType: (documentTypeId) => run((draft) => service.toggleDocumentTypeActive(draft, draft.session, documentTypeId)),
      updateSettings: (patch) => run((draft) => service.updateSettings(draft, draft.session, patch)),
      markNotificationRead: (notificationId) => run((draft) => service.markNotificationRead(draft, draft.session, notificationId)),
      markAllNotificationsRead: () => run((draft) => service.markAllNotificationsRead(draft, draft.session)),
      resetDemo: () => {
        const fresh = createSeedState()
        stateRef.current = fresh
        setState(fresh)
        persistState(fresh)
      },
    }
  }, [state, run])

  return (
    <AppContext.Provider value={value}>
      {children}
      <Toaster side="bottom" align="end" aria-label="Notifications de l’application" />
    </AppContext.Provider>
  )
}
