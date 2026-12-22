import { hasPermission, isStaffRole } from './permissions'
import type {
  Account,
  AppNotification,
  AppSettings,
  AppState,
  AuditLog,
  CitizenAccount,
  DocumentType,
  IssuedDocument,
  NotificationType,
  RequestComment,
  RequestDocument,
  RequestRecord,
  Result,
  Role,
  Session,
  StaffAccount,
} from './types'
import {
  commentSchema,
  createRequestSchema,
  documentReviewSchema,
  documentTypeInputSchema,
  npiSchema,
  otpCodeSchema,
  reasonSchema,
  settingsSchema,
  staffAccountInputSchema,
  staffLoginSchema,
  transitionInputSchema,
  validateFilesForType,
  validateSubmittedData,
  zodFieldErrors,
} from './validation'
import { STATUS_META, WORKFLOW_ACTIONS, canRunAction, type WorkflowActionId } from './workflow'

const OTP_REQUEST_WINDOW_MS = 10 * 60_000
const OTP_REQUEST_COOLDOWN_MS = 30_000
const OTP_MAX_REQUESTS_PER_WINDOW = 5
const OTP_MAX_ATTEMPTS = 5
const STAFF_MAX_ATTEMPTS = 5
const STAFF_LOCK_MS = 5 * 60_000

export const NEUTRAL_OTP_MESSAGE =
  'Si ce NPI fictif correspond à un compte de démonstration, un code OTP de test a été préparé. Aucun SMS réel n’est envoyé.'

function ok<T>(value: T): Result<T> {
  return { ok: true, value }
}

function fail<T>(error: string, fieldErrors?: Record<string, string>): Result<T> {
  return fieldErrors ? { ok: false, error, fieldErrors } : { ok: false, error }
}

function uid(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function randomFromAlphabet(length: number): string {
  const bytes = new Uint8Array(length)
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes)
  } else {
    for (let i = 0; i < length; i += 1) bytes[i] = Math.floor(Math.random() * 256)
  }
  let out = ''
  for (let i = 0; i < length; i += 1) out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length]
  return out
}

const TOKEN_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'

function randomToken(length = 24): string {
  const bytes = new Uint8Array(length)
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes)
  } else {
    for (let i = 0; i < length; i += 1) bytes[i] = Math.floor(Math.random() * 256)
  }
  let out = ''
  for (let i = 0; i < length; i += 1) out += TOKEN_ALPHABET[bytes[i] % TOKEN_ALPHABET.length]
  return out
}

function uniqueReference(prefix: string, year: number, taken: Set<string>): string {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const candidate = `${prefix}-${year}-${randomFromAlphabet(6)}`
    if (!taken.has(candidate)) return candidate
  }
  return `${prefix}-${year}-${randomFromAlphabet(8)}`
}

function findAccount(state: AppState, id: string | undefined | null): Account | undefined {
  if (!id) return undefined
  return state.accounts.find((account) => account.id === id)
}

function activeSessionAccount(state: AppState | null | undefined, session: Session | null): Account | null {
  if (!state || !session) return null
  const account = findAccount(state, session.userId)
  if (!account || !account.isActive || account.role !== session.role) return null
  return account
}

function actorName(actor: Account): string {
  return `${actor.firstName} ${actor.lastName}`.trim()
}

function requireStaff(
  state: AppState,
  session: Session | null,
  permission?: Parameters<typeof hasPermission>[1],
): { ok: true; actor: StaffAccount } | { ok: false; error: string } {
  const account = activeSessionAccount(state, session)
  if (!account || (account.role !== 'agent' && account.role !== 'admin')) {
    return { ok: false, error: 'Accès refusé : authentification agent requise.' }
  }
  if (permission && !hasPermission(account.role, permission)) {
    return { ok: false, error: 'Accès refusé : votre rôle ne permet pas cette action.' }
  }
  return { ok: true, actor: account }
}

function pushAudit(
  state: AppState,
  actor: Account | { id: string; firstName: string; lastName: string; role: Role },
  action: string,
  resourceType: AuditLog['resourceType'],
  resourceId: string,
  metadata?: AuditLog['metadata'],
  at: string = new Date().toISOString(),
): void {
  state.auditLogs.unshift({
    id: uid('aud'),
    actorId: actor.id,
    actorName: actorName(actor as Account),
    actorRole: actor.role,
    action,
    resourceType,
    resourceId,
    metadata,
    createdAt: at,
  })
}

function pushNotification(
  state: AppState,
  userId: string,
  type: NotificationType,
  title: string,
  body: string,
  requestId: string | undefined,
  at: string,
): void {
  const notification: AppNotification = {
    id: uid('ntf'),
    userId,
    type,
    title,
    body,
    requestId,
    createdAt: at,
  }
  state.notifications.unshift(notification)
}

function findRequest(state: AppState, requestId: string): RequestRecord | undefined {
  return state.requests.find((request) => request.id === requestId)
}

function findType(state: AppState, documentTypeId: string): DocumentType | undefined {
  return state.documentTypes.find((type) => type.id === documentTypeId)
}

function getCitizenAccount(state: AppState, session: Session | null): CitizenAccount | null {
  const account = activeSessionAccount(state, session)
  if (!account || account.role !== 'citizen' || session?.role !== 'citizen') return null
  return account
}

export function typeOfRequest(state: AppState, request: RequestRecord): DocumentType | undefined {
  return findType(state, request.documentTypeId)
}

export function issuedDocumentForRequest(state: AppState, requestId: string): IssuedDocument | undefined {
  return state.issuedDocuments.find((document) => document.requestId === requestId)
}

export function issuedDocumentById(state: AppState, id: string): IssuedDocument | undefined {
  return state.issuedDocuments.find((document) => document.id === id)
}

export function accountById(state: AppState, id: string): Account | undefined {
  return findAccount(state, id)
}

export function currentAccount(state: AppState | null | undefined, session: Session | null): Account | null {
  return activeSessionAccount(state, session)
}

// ---------------------------------------------------------------------------
// Authentification de démonstration (NPI + OTP de test, sans SMS)
// ---------------------------------------------------------------------------

export function startCitizenOtp(
  draft: AppState,
  rawNpi: string,
  now: number = Date.now(),
): Result<{ expiresAt: string }> {
  const parsed = npiSchema.safeParse(rawNpi)
  if (!parsed.success) {
    return fail('Le NPI fictif doit contenir exactement 13 chiffres.', { npi: '13 chiffres attendus (NPI fictif).' })
  }
  const npi = parsed.data

  const throttle = draft.otpThrottle
  if (now - throttle.windowStart > OTP_REQUEST_WINDOW_MS) {
    throttle.windowStart = now
    throttle.count = 0
  }
  if (throttle.count >= OTP_MAX_REQUESTS_PER_WINDOW) {
    return fail('Trop de demandes de code. Réessayez dans quelques minutes.')
  }
  if (throttle.lastRequestAt > 0 && now - throttle.lastRequestAt < OTP_REQUEST_COOLDOWN_MS) {
    return fail('Veuillez patienter quelques secondes avant de demander un nouveau code.')
  }
  throttle.count += 1
  throttle.lastRequestAt = now

  for (const [key, challenge] of Object.entries(draft.otpChallenges)) {
    if (challenge.expiresAt <= now) delete draft.otpChallenges[key]
  }

  const account = draft.accounts.find(
    (candidate): candidate is CitizenAccount =>
      candidate.role === 'citizen' && candidate.isActive && candidate.npiDemo === npi,
  )
  const expiresAt = now + draft.settings.otpValidityMinutes * 60_000
  if (account) {
    draft.otpChallenges[npi] = { npiDemo: npi, accountId: account.id, expiresAt, attempts: 0 }
    pushAudit(draft, account, 'auth.otp_requested', 'auth', account.id, { method: 'npi_otp_demo' }, new Date(now).toISOString())
  }
  return ok({ expiresAt: new Date(expiresAt).toISOString() })
}

export function verifyCitizenOtp(
  draft: AppState,
  rawNpi: string,
  rawCode: string,
  now: number = Date.now(),
): Result<{ session: Session }> {
  const npiParsed = npiSchema.safeParse(rawNpi)
  const codeParsed = otpCodeSchema.safeParse(rawCode)
  if (!npiParsed.success || !codeParsed.success) {
    return fail('Code invalide ou expiré. Demandez un nouveau code.')
  }
  const npi = npiParsed.data
  const code = codeParsed.data
  const challenge = draft.otpChallenges[npi]
  const neutralError = 'Code invalide ou expiré. Demandez un nouveau code.'
  if (!challenge) return fail(neutralError)

  if (challenge.expiresAt <= now || challenge.attempts >= OTP_MAX_ATTEMPTS) {
    delete draft.otpChallenges[npi]
    return fail(neutralError)
  }

  if (code !== draft.settings.demoOtpCode) {
    challenge.attempts += 1
    if (challenge.attempts >= OTP_MAX_ATTEMPTS) delete draft.otpChallenges[npi]
    return fail(neutralError)
  }

  const account = draft.accounts.find(
    (candidate): candidate is CitizenAccount =>
      candidate.id === challenge.accountId && candidate.role === 'citizen' && candidate.isActive,
  )
  if (!account) {
    delete draft.otpChallenges[npi]
    return fail(neutralError)
  }

  delete draft.otpChallenges[npi]
  const session: Session = { userId: account.id, role: 'citizen', signedInAt: new Date(now).toISOString() }
  draft.session = session
  pushAudit(draft, account, 'auth.citizen_signed_in', 'auth', account.id, { method: 'npi_otp_demo' }, session.signedInAt)
  return ok({ session })
}

export function signInStaff(
  draft: AppState,
  rawEmail: string,
  rawPassword: string,
  now: number = Date.now(),
): Result<{ session: Session }> {
  const parsed = staffLoginSchema.safeParse({ email: rawEmail, password: rawPassword })
  if (!parsed.success) {
    return fail('Identifiants incorrects.', zodFieldErrors(parsed.error))
  }
  const { email, password } = parsed.data
  const key = email.toLowerCase()
  const attempt = draft.staffThrottle[key] ?? { failedAttempts: 0 }
  if (attempt.lockedUntil && now < attempt.lockedUntil) {
    const minutes = Math.max(1, Math.ceil((attempt.lockedUntil - now) / 60_000))
    return fail(`Trop de tentatives. Réessayez dans ${minutes} min.`)
  }

  const account = draft.accounts.find(
    (candidate): candidate is StaffAccount =>
      isStaffRole(candidate.role) && candidate.isActive && candidate.email.toLowerCase() === key,
  )

  if (!account || account.password !== password) {
    const failedAttempts = attempt.failedAttempts + 1
    if (failedAttempts >= STAFF_MAX_ATTEMPTS) {
      draft.staffThrottle[key] = { failedAttempts: 0, lockedUntil: now + STAFF_LOCK_MS }
      return fail('Trop de tentatives. Réessayez dans 5 min.')
    }
    draft.staffThrottle[key] = { failedAttempts }
    return fail('Identifiants incorrects.')
  }

  delete draft.staffThrottle[key]
  const session: Session = { userId: account.id, role: account.role, signedInAt: new Date(now).toISOString() }
  draft.session = session
  pushAudit(draft, account, 'auth.staff_signed_in', 'auth', account.id, { role: account.role }, session.signedInAt)
  return ok({ session })
}

export function signOut(draft: AppState, session: Session | null, now: Date = new Date()): Result<{ signedOut: true }> {
  const account = activeSessionAccount(draft, session)
  if (account) {
    pushAudit(draft, account, 'auth.signed_out', 'auth', account.id, undefined, now.toISOString())
  }
  draft.session = null
  return ok({ signedOut: true as const })
}

// ---------------------------------------------------------------------------
// Citoyen : demandes et pièces
// ---------------------------------------------------------------------------

function canonicalMimeType(ext: string): string {
  if (ext === 'pdf') return 'application/pdf'
  if (ext === 'png') return 'image/png'
  return 'image/jpeg'
}

export function createRequest(
  draft: AppState,
  session: Session | null,
  rawInput: unknown,
  now: Date = new Date(),
): Result<{ request: RequestRecord }> {
  const citizen = getCitizenAccount(draft, session)
  if (!citizen) return fail('Action réservée aux citoyens connectés.')

  const parsed = createRequestSchema.safeParse(rawInput)
  if (!parsed.success) {
    return fail('Vérifiez les informations saisies.', zodFieldErrors(parsed.error))
  }
  const input = parsed.data

  const type = findType(draft, input.documentTypeId)
  if (!type || !type.isActive) {
    return fail('Ce type de document n’est pas disponible.', { documentTypeId: 'Type de document indisponible.' })
  }
  if (!type.allowedRetrievalMethods.includes(input.retrievalMethod)) {
    return fail('Ce mode de récupération n’est pas proposé pour ce document.', { retrievalMethod: 'Mode de récupération non autorisé.' })
  }
  if (input.retrievalMethod !== 'digital') {
    return fail('Seul le téléchargement numérique est opérationnel dans ce MVP. Choisissez le téléchargement numérique.', {
      retrievalMethod: 'Mode non opérationnel dans ce MVP.',
    })
  }

  const { data, errors: dataErrors } = validateSubmittedData(type.formFields, input.submittedData, now)
  if (Object.keys(dataErrors).length > 0) {
    return fail('Corrigez les champs signalés.', dataErrors)
  }

  const fileErrors = validateFilesForType(type, input.files, draft.settings)
  if (Object.keys(fileErrors).length > 0) {
    return fail('Vérifiez les pièces justificatives transmises.', fileErrors)
  }

  const iso = now.toISOString()
  const year = now.getFullYear()
  const takenRefs = new Set(draft.requests.map((request) => request.reference))
  const reference = uniqueReference(draft.settings.referencePrefix, year, takenRefs)
  const requestId = uid('req')

  const documents: RequestDocument[] = input.files.map((file) => {
    const requirement = type.requiredDocuments.find((item) => item.code === file.requirementCode)!
    const ext = file.originalFilename.split('.').pop()!.toLowerCase()
    return {
      id: uid('doc'),
      requestId,
      requirementCode: requirement.code,
      requirementLabel: requirement.label,
      originalFilename: file.originalFilename.replace(/^.*[\\/]/, '').trim(),
      mimeType: canonicalMimeType(ext),
      fileSize: file.fileSize,
      status: 'received',
      uploadedBy: citizen.id,
      uploadedAt: iso,
    }
  })

  const request: RequestRecord = {
    id: requestId,
    reference,
    citizenId: citizen.id,
    documentTypeId: type.id,
    status: 'submitted',
    submittedData: data,
    retrievalMethod: input.retrievalMethod,
    submittedAt: iso,
    createdAt: iso,
    updatedAt: iso,
    documents,
    history: [
      {
        id: uid('hist'),
        requestId,
        fromStatus: null,
        toStatus: 'submitted',
        changedBy: citizen.id,
        changedByName: actorName(citizen),
        createdAt: iso,
      },
    ],
    comments: [],
  }

  draft.requests.unshift(request)
  pushNotification(
    draft,
    citizen.id,
    'request_submitted',
    'Demande enregistrée',
    `Votre demande ${reference} (${type.name}) a bien été reçue par le service de démonstration.`,
    requestId,
    iso,
  )
  pushAudit(draft, citizen, 'request.created', 'request', requestId, {
    reference,
    documentType: type.code,
    fileCount: documents.length,
  }, iso)
  return ok({ request })
}

export function addRequestFiles(
  draft: AppState,
  session: Session | null,
  requestId: string,
  rawFiles: unknown,
  now: Date = new Date(),
): Result<{ request: RequestRecord }> {
  const citizen = getCitizenAccount(draft, session)
  if (!citizen) return fail('Action réservée aux citoyens connectés.')
  const request = findRequest(draft, requestId)
  if (!request) return fail('Demande introuvable.', undefined)
  if (request.citizenId !== citizen.id) return fail('Vous n’avez pas accès à cette demande.')

  const allowedStatuses: RequestRecord['status'][] = ['submitted', 'under_review', 'additional_info_required']
  if (!allowedStatuses.includes(request.status)) {
    return fail('Cette demande n’accepte plus de nouvelles pièces.')
  }

  const type = findType(draft, request.documentTypeId)
  if (!type) return fail('Type de document introuvable.')

  const filesSchema = createRequestSchema.shape.files.safeParse(rawFiles)
  if (!filesSchema.success) {
    return fail('Vérifiez les pièces justificatives transmises.', zodFieldErrors(filesSchema.error))
  }
  const files = filesSchema.data

  const replacedCodes = new Set(files.map((file) => file.requirementCode))
  const kept = request.documents
    .filter((doc) => !replacedCodes.has(doc.requirementCode))
    .map((doc) => ({
      requirementCode: doc.requirementCode,
      originalFilename: doc.originalFilename,
      fileSize: doc.fileSize,
    }))
  const merged = [...kept, ...files]
  const errors = validateFilesForType(type, merged, draft.settings)
  if (Object.keys(errors).length > 0) {
    return fail('Vérifiez les pièces justificatives transmises.', errors)
  }

  const iso = now.toISOString()
  const added: RequestDocument[] = files.map((file) => {
    const requirement = type.requiredDocuments.find((item) => item.code === file.requirementCode)!
    const ext = file.originalFilename.split('.').pop()!.toLowerCase()
    return {
      id: uid('doc'),
      requestId,
      requirementCode: requirement.code,
      requirementLabel: requirement.label,
      originalFilename: file.originalFilename.replace(/^.*[\\/]/, '').trim(),
      mimeType: canonicalMimeType(ext),
      fileSize: file.fileSize,
      status: 'received',
      uploadedBy: citizen.id,
      uploadedAt: iso,
    }
  })

  request.documents = [...request.documents.filter((doc) => !replacedCodes.has(doc.requirementCode)), ...added]
  request.updatedAt = iso
  pushAudit(draft, citizen, 'request.document_added', 'request', requestId, {
    reference: request.reference,
    requirementCodes: [...replacedCodes].sort().join(','),
    replaced: kept.length !== request.documents.length - added.length,
  }, iso)
  return ok({ request })
}

// ---------------------------------------------------------------------------
// Administration : workflow, commentaires, pièces, documents
// ---------------------------------------------------------------------------

const ACTION_PERMISSION: Record<WorkflowActionId, 'requests.review' | 'requests.transition' | 'documents.issue'> = {
  take_charge: 'requests.review',
  resume_review: 'requests.review',
  request_info: 'requests.transition',
  accept: 'requests.transition',
  start_preparation: 'requests.transition',
  make_available: 'documents.issue',
  close: 'requests.transition',
  reject: 'requests.transition',
}

function excerpt(text: string, max = 180): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean
}

export function transitionRequest(
  draft: AppState,
  session: Session | null,
  requestId: string,
  rawInput: unknown,
  now: Date = new Date(),
): Result<{ request: RequestRecord; issuedDocument?: IssuedDocument }> {
  const parsed = transitionInputSchema.safeParse(rawInput)
  if (!parsed.success) {
    return fail('Action invalide.', zodFieldErrors(parsed.error))
  }
  const { actionId, comment, commentVisibility } = parsed.data
  const action = WORKFLOW_ACTIONS[actionId]

  const guard = requireStaff(draft, session, ACTION_PERMISSION[actionId])
  if (!guard.ok) return fail(guard.error)
  const actor = guard.actor

  const request = findRequest(draft, requestId)
  if (!request) return fail('Demande introuvable.')
  const type = findType(draft, request.documentTypeId)
  if (!type) return fail('Type de document introuvable.')

  if (!canRunAction(request.status, actionId)) {
    return fail(
      `Action « ${action.label} » impossible depuis le statut « ${STATUS_META[request.status].label} ».`,
    )
  }

  if (action.requiresComment) {
    const reasonParsed = reasonSchema.safeParse(comment)
    if (!reasonParsed.success) {
      return fail(reasonParsed.error.issues[0]?.message ?? 'Un motif est obligatoire.', {
        comment: reasonParsed.error.issues[0]?.message ?? 'Un motif est obligatoire.',
      })
    }
  }

  const trimmedComment = comment.trim()
  const iso = now.toISOString()
  const fromStatus = request.status
  const toStatus = action.to
  const visibility = action.requiresComment ? 'citizen' : (commentVisibility ?? 'internal')

  let issuedDocument: IssuedDocument | undefined
  if (actionId === 'make_available') {
    const existing = draft.issuedDocuments.find((doc) => doc.requestId === request.id && !doc.revokedAt)
    if (existing) {
      return fail('Un document de démonstration actif existe déjà pour cette demande.')
    }
    const year = now.getFullYear()
    const takenDocs = new Set(draft.issuedDocuments.map((doc) => doc.documentReference))
    const documentReference = uniqueReference(`${draft.settings.referencePrefix}-DOC`, year, takenDocs)
    issuedDocument = {
      id: uid('iss'),
      requestId: request.id,
      documentReference,
      verificationToken: randomToken(24),
      storagePath: `demo/${request.id}/${documentReference.toLowerCase()}.pdf`,
      isDemoDocument: true,
      issuedAt: iso,
      issuedBy: actor.id,
    }
    draft.issuedDocuments.unshift(issuedDocument)
  }

  request.status = toStatus
  request.updatedAt = iso
  if (actionId === 'take_charge') request.assignedAgentId = actor.id
  request.history.push({
    id: uid('hist'),
    requestId: request.id,
    fromStatus,
    toStatus,
    changedBy: actor.id,
    changedByName: actorName(actor),
    comment: trimmedComment || undefined,
    createdAt: iso,
  })

  if (trimmedComment) {
    const entry: RequestComment = {
      id: uid('cmt'),
      requestId: request.id,
      authorId: actor.id,
      authorName: actorName(actor),
      authorRole: actor.role,
      body: trimmedComment,
      visibility,
      createdAt: iso,
    }
    request.comments.push(entry)
  }

  switch (actionId) {
    case 'take_charge':
      pushNotification(draft, request.citizenId, 'request_taken', 'Dossier pris en charge', `Votre demande ${request.reference} (${type.name}) est en cours de vérification.`, request.id, iso)
      break
    case 'request_info':
      pushNotification(draft, request.citizenId, 'additional_info_required', 'Complément demandé', `Un complément est attendu pour la demande ${request.reference} (${type.name}) : ${excerpt(trimmedComment)}`, request.id, iso)
      break
    case 'accept':
      pushNotification(draft, request.citizenId, 'request_accepted', 'Demande acceptée', `Votre demande ${request.reference} (${type.name}) a été acceptée et est en traitement.`, request.id, iso)
      break
    case 'make_available':
      pushNotification(draft, request.citizenId, 'document_available', 'Document de démonstration disponible', `Le document de démonstration de la demande ${request.reference} (${type.name}) est disponible au téléchargement.`, request.id, iso)
      break
    case 'close':
      pushNotification(draft, request.citizenId, 'request_completed', 'Dossier terminé', `Le parcours de démonstration de la demande ${request.reference} est terminé. Le document reste consultable.`, request.id, iso)
      break
    case 'reject':
      pushNotification(draft, request.citizenId, 'request_rejected', 'Demande rejetée', `La demande ${request.reference} (${type.name}) a été rejetée. Motif : ${excerpt(trimmedComment)}`, request.id, iso)
      break
    case 'resume_review':
    case 'start_preparation':
      break
  }

  const auditAction: Record<WorkflowActionId, string> = {
    take_charge: 'request.taken_charge',
    request_info: 'request.info_requested',
    resume_review: 'request.review_resumed',
    accept: 'request.accepted',
    start_preparation: 'request.preparation_started',
    make_available: 'document.issued',
    close: 'request.closed',
    reject: 'request.rejected',
  }

  if (actionId === 'make_available' && issuedDocument) {
    pushAudit(draft, actor, auditAction[actionId], 'document', issuedDocument.id, {
      reference: request.reference,
      documentReference: issuedDocument.documentReference,
      from: fromStatus,
      to: toStatus,
    }, iso)
  } else {
    pushAudit(draft, actor, auditAction[actionId], 'request', request.id, {
      reference: request.reference,
      from: fromStatus,
      to: toStatus,
    }, iso)
  }

  return ok({ request, issuedDocument })
}

export function addStaffComment(
  draft: AppState,
  session: Session | null,
  requestId: string,
  rawInput: unknown,
  now: Date = new Date(),
): Result<{ request: RequestRecord }> {
  const guard = requireStaff(draft, session, 'requests.comment')
  if (!guard.ok) return fail(guard.error)
  const parsed = commentSchema.safeParse(rawInput)
  if (!parsed.success) return fail('Commentaire invalide.', zodFieldErrors(parsed.error))
  const request = findRequest(draft, requestId)
  if (!request) return fail('Demande introuvable.')

  const iso = now.toISOString()
  request.comments.push({
    id: uid('cmt'),
    requestId: request.id,
    authorId: guard.actor.id,
    authorName: actorName(guard.actor),
    authorRole: guard.actor.role,
    body: parsed.data.body,
    visibility: parsed.data.visibility,
    createdAt: iso,
  })
  request.updatedAt = iso

  if (parsed.data.visibility === 'citizen') {
    pushNotification(draft, request.citizenId, 'staff_message', 'Nouvelle observation du service', `Le service a ajouté une observation sur la demande ${request.reference} : ${excerpt(parsed.data.body)}`, request.id, iso)
  }
  pushAudit(draft, guard.actor, 'request.comment_added', 'request', request.id, {
    reference: request.reference,
    visibility: parsed.data.visibility,
  }, iso)
  return ok({ request })
}

export function reviewRequestDocument(
  draft: AppState,
  session: Session | null,
  requestId: string,
  rawInput: unknown,
  now: Date = new Date(),
): Result<{ request: RequestRecord }> {
  const guard = requireStaff(draft, session, 'documents.verify')
  if (!guard.ok) return fail(guard.error)
  const parsed = documentReviewSchema.safeParse(rawInput)
  if (!parsed.success) return fail('Vérification invalide.', zodFieldErrors(parsed.error))
  const request = findRequest(draft, requestId)
  if (!request) return fail('Demande introuvable.')
  const document = request.documents.find((doc) => doc.id === parsed.data.documentId)
  if (!document || document.requestId !== request.id) return fail('Pièce introuvable pour cette demande.')

  const iso = now.toISOString()
  const previous = document.status
  document.status = parsed.data.status
  document.reviewNote = parsed.data.note ? parsed.data.note : undefined
  request.updatedAt = iso
  pushAudit(draft, guard.actor, 'request.document_reviewed', 'request', request.id, {
    reference: request.reference,
    requirementCode: document.requirementCode,
    from: previous,
    to: document.status,
  }, iso)
  return ok({ request })
}

export function revokeIssuedDocument(
  draft: AppState,
  session: Session | null,
  issuedDocumentId: string,
  rawReason: string,
  now: Date = new Date(),
): Result<{ issuedDocument: IssuedDocument }> {
  const guard = requireStaff(draft, session, 'documents.revoke')
  if (!guard.ok) return fail(guard.error)
  const parsed = reasonSchema.safeParse(rawReason)
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? 'Motif obligatoire.', {
      reason: parsed.error.issues[0]?.message ?? 'Motif obligatoire.',
    })
  }
  const issued = issuedDocumentById(draft, issuedDocumentId)
  if (!issued) return fail('Document de démonstration introuvable.')
  if (issued.revokedAt) return fail('Ce document de démonstration est déjà révoqué.')
  const request = findRequest(draft, issued.requestId)
  if (!request) return fail('Demande associée introuvable.')

  const iso = now.toISOString()
  issued.revokedAt = iso
  issued.revokedBy = guard.actor.id
  issued.revocationReason = parsed.data
  request.updatedAt = iso
  pushNotification(draft, request.citizenId, 'document_revoked', 'Document de démonstration révoqué', `Le document de démonstration ${issued.documentReference} de la demande ${request.reference} a été révoqué. Motif : ${excerpt(parsed.data)}`, request.id, iso)
  pushAudit(draft, guard.actor, 'document.revoked', 'document', issued.id, {
    documentReference: issued.documentReference,
    reference: request.reference,
    reason: excerpt(parsed.data, 120),
  }, iso)
  return ok({ issuedDocument: issued })
}

// ---------------------------------------------------------------------------
// Administration : comptes agents, types de documents, paramètres
// ---------------------------------------------------------------------------

export function createStaffAccount(
  draft: AppState,
  session: Session | null,
  rawInput: unknown,
  now: Date = new Date(),
): Result<{ account: StaffAccount }> {
  const guard = requireStaff(draft, session, 'agents.manage')
  if (!guard.ok) return fail(guard.error)
  const parsed = staffAccountInputSchema.safeParse(rawInput)
  if (!parsed.success) return fail('Vérifiez les informations du compte.', zodFieldErrors(parsed.error))
  const input = parsed.data
  const exists = draft.accounts.some((account) => account.email.toLowerCase() === input.email.toLowerCase())
  if (exists) {
    return fail('Cette adresse e-mail est déjà utilisée.', { email: 'Adresse e-mail déjà utilisée.' })
  }
  const account: StaffAccount = {
    id: uid('stf'),
    role: input.role,
    firstName: input.firstName,
    lastName: input.lastName,
    email: input.email,
    password: input.password,
    service: input.service,
    createdAt: now.toISOString(),
    isActive: true,
  }
  draft.accounts.push(account)
  pushAudit(draft, guard.actor, 'account.created', 'account', account.id, {
    role: account.role,
    service: account.service,
  }, now.toISOString())
  return ok({ account })
}

export function updateStaffAccount(
  draft: AppState,
  session: Session | null,
  accountId: string,
  patch: { role?: 'agent' | 'admin'; service?: string; isActive?: boolean },
  now: Date = new Date(),
): Result<{ account: StaffAccount }> {
  const guard = requireStaff(draft, session, 'agents.manage')
  if (!guard.ok) return fail(guard.error)
  const target = findAccount(draft, accountId)
  if (!target || (target.role !== 'agent' && target.role !== 'admin')) return fail('Compte agent introuvable.')

  const nextRole = patch.role ?? target.role
  if (nextRole !== 'agent' && nextRole !== 'admin') return fail('Rôle invalide.')
  const nextActive = patch.isActive ?? target.isActive
  const nextService = patch.service !== undefined ? patch.service.trim() : target.service
  if (nextService.length < 3) return fail('Indiquez le service de rattachement.', { service: 'Service requis.' })

  if (target.id === guard.actor.id && (!nextActive || nextRole !== 'admin')) {
    return fail('Vous ne pouvez pas désactiver votre propre compte ni retirer vos droits administrateur.')
  }

  target.role = nextRole
  target.isActive = nextActive
  target.service = nextService
  pushAudit(draft, guard.actor, 'account.updated', 'account', target.id, {
    role: target.role,
    isActive: target.isActive,
  }, now.toISOString())
  return ok({ account: target })
}

function normalizeDocumentTypeInput(input: Record<string, unknown>) {
  const fields = (input.formFields as DocumentType['formFields']).map((field) => ({
    key: field.key.trim(),
    label: field.label.trim(),
    type: field.type,
    required: field.required,
    placeholder: field.placeholder?.trim() || undefined,
    help: field.help?.trim() || undefined,
    options: field.type === 'select' ? (field.options ?? []).map((option) => option.trim()).filter(Boolean) : undefined,
  }))
  const requiredDocuments = (input.requiredDocuments as DocumentType['requiredDocuments']).map((doc) => ({
    code: doc.code.trim(),
    label: doc.label.trim(),
    description: doc.description.trim(),
    required: doc.required,
    accept: [...new Set(doc.accept)],
  }))
  return {
    code: String(input.code).trim().toUpperCase(),
    name: String(input.name).trim(),
    shortName: String(input.shortName).trim(),
    description: String(input.description).trim(),
    category: input.category as DocumentType['category'],
    icon: input.icon as DocumentType['icon'],
    isActive: Boolean(input.isActive),
    processingDays: Number(input.processingDays),
    demoFee: Number(input.demoFee),
    feeNote: String(input.feeNote).trim(),
    allowedRetrievalMethods: [...new Set(input.allowedRetrievalMethods as DocumentType['allowedRetrievalMethods'])],
    conditions: (input.conditions as string[]).map((condition) => condition.trim()).filter(Boolean),
    formFields: fields,
    requiredDocuments,
  }
}

export function saveDocumentType(
  draft: AppState,
  session: Session | null,
  rawInput: unknown,
  now: Date = new Date(),
): Result<{ documentType: DocumentType }> {
  const guard = requireStaff(draft, session, 'document_types.manage')
  if (!guard.ok) return fail(guard.error)
  const parsed = documentTypeInputSchema.safeParse(rawInput)
  if (!parsed.success) return fail('Vérifiez la configuration du type de document.', zodFieldErrors(parsed.error))

  const normalized = normalizeDocumentTypeInput(parsed.data as unknown as Record<string, unknown>)
  const duplicate = draft.documentTypes.find(
    (type) => type.code === normalized.code && type.id !== parsed.data.id,
  )
  if (duplicate) {
    return fail('Ce code est déjà utilisé par un autre type de document.', { code: 'Code déjà utilisé.' })
  }

  const iso = now.toISOString()
  const existing = parsed.data.id ? draft.documentTypes.find((type) => type.id === parsed.data.id) : undefined
  if (parsed.data.id && !existing) return fail('Type de document introuvable.')

  if (existing) {
    const wasActive = existing.isActive
    Object.assign(existing, normalized, { updatedAt: iso })
    pushAudit(draft, guard.actor, 'document_type.updated', 'document_type', existing.id, {
      code: existing.code,
      name: existing.name,
      isActive: existing.isActive,
    }, iso)
    if (wasActive !== existing.isActive) {
      pushAudit(draft, guard.actor, existing.isActive ? 'document_type.activated' : 'document_type.deactivated', 'document_type', existing.id, {
        code: existing.code,
      }, iso)
    }
    return ok({ documentType: existing })
  }

  const created: DocumentType = {
    id: uid('dt'),
    ...normalized,
    createdAt: iso,
    updatedAt: iso,
  }
  draft.documentTypes.push(created)
  pushAudit(draft, guard.actor, 'document_type.created', 'document_type', created.id, {
    code: created.code,
    name: created.name,
    isActive: created.isActive,
  }, iso)
  return ok({ documentType: created })
}

export function toggleDocumentTypeActive(
  draft: AppState,
  session: Session | null,
  documentTypeId: string,
  now: Date = new Date(),
): Result<{ documentType: DocumentType }> {
  const guard = requireStaff(draft, session, 'document_types.manage')
  if (!guard.ok) return fail(guard.error)
  const type = findType(draft, documentTypeId)
  if (!type) return fail('Type de document introuvable.')
  const iso = now.toISOString()
  type.isActive = !type.isActive
  type.updatedAt = iso
  pushAudit(draft, guard.actor, type.isActive ? 'document_type.activated' : 'document_type.deactivated', 'document_type', type.id, {
    code: type.code,
    name: type.name,
  }, iso)
  return ok({ documentType: type })
}

export function updateSettings(
  draft: AppState,
  session: Session | null,
  rawPatch: Partial<AppSettings>,
  now: Date = new Date(),
): Result<{ settings: AppSettings }> {
  const guard = requireStaff(draft, session, 'settings.manage')
  if (!guard.ok) return fail(guard.error)
  const parsed = settingsSchema.safeParse({ ...draft.settings, ...rawPatch })
  if (!parsed.success) return fail('Vérifiez les paramètres.', zodFieldErrors(parsed.error))

  const next: AppSettings = {
    demoOtpCode: parsed.data.demoOtpCode,
    otpValidityMinutes: parsed.data.otpValidityMinutes,
    maxFileSizeMb: parsed.data.maxFileSizeMb,
    allowedExtensions: [...new Set(parsed.data.allowedExtensions)],
    referencePrefix: parsed.data.referencePrefix,
    demoNotice: parsed.data.demoNotice,
  }
  draft.settings = next
  pushAudit(draft, guard.actor, 'settings.updated', 'settings', 'app-settings', {
    changedKeys: Object.keys(rawPatch).sort().join(','),
  }, now.toISOString())
  return ok({ settings: next })
}

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------

export function markNotificationRead(
  draft: AppState,
  session: Session | null,
  notificationId: string,
  now: Date = new Date(),
): Result<{ notification: AppNotification }> {
  const account = activeSessionAccount(draft, session)
  if (!account) return fail('Session expirée.')
  const notification = draft.notifications.find((item) => item.id === notificationId && item.userId === account.id)
  if (!notification) return fail('Notification introuvable.')
  if (!notification.readAt) notification.readAt = now.toISOString()
  return ok({ notification })
}

export function markAllNotificationsRead(
  draft: AppState,
  session: Session | null,
  now: Date = new Date(),
): Result<{ count: number }> {
  const account = activeSessionAccount(draft, session)
  if (!account) return fail('Session expirée.')
  const iso = now.toISOString()
  let count = 0
  for (const notification of draft.notifications) {
    if (notification.userId === account.id && !notification.readAt) {
      notification.readAt = iso
      count += 1
    }
  }
  return ok({ count })
}

// ---------------------------------------------------------------------------
// Sélecteurs (contrôle d'accès en lecture)
// ---------------------------------------------------------------------------

export function canViewRequest(state: AppState, session: Session | null, request: RequestRecord): boolean {
  const account = activeSessionAccount(state, session)
  if (!account) return false
  if (account.role === 'citizen') return request.citizenId === account.id
  return hasPermission(account.role, 'requests.read')
}

export function visibleRequests(state: AppState | null | undefined, session: Session | null): RequestRecord[] {
  if (!state) return []
  const account = activeSessionAccount(state, session)
  if (!account) return []
  if (account.role === 'citizen') {
    return state.requests.filter((request) => request.citizenId === account.id)
  }
  if (!hasPermission(account.role, 'requests.read')) return []
  return state.requests
}

export function notificationsFor(state: AppState | null | undefined, userId: string | undefined): AppNotification[] {
  if (!state || !userId) return []
  return state.notifications
    .filter((notification) => notification.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function citizenVisibleComments(request: RequestRecord): RequestComment[] {
  return request.comments.filter((comment) => comment.visibility === 'citizen')
}

export type VerificationOutcome = {
  status: 'valid' | 'revoked' | 'not_found'
  documentReference?: string
  documentTypeName?: string
  documentTypeCategory?: string
  requestReference?: string
  issuedAt?: string
  revokedAt?: string
  demoNotice?: string
}

/**
 * Informations strictement non sensibles pour la page publique de vérification :
 * aucune identité, date de naissance, NPI ou coordonnée n'est exposée.
 */
export function buildVerificationOutcome(state: AppState, token: string): VerificationOutcome {
  const cleaned = token.trim()
  if (!cleaned) return { status: 'not_found' }
  const issued = state.issuedDocuments.find((document) => document.verificationToken === cleaned)
  if (!issued || !issued.isDemoDocument) return { status: 'not_found' }
  const request = state.requests.find((item) => item.id === issued.requestId)
  const type = request ? typeOfRequest(state, request) : undefined
  return {
    status: issued.revokedAt ? 'revoked' : 'valid',
    documentReference: issued.documentReference,
    documentTypeName: type?.name,
    documentTypeCategory: type?.category,
    requestReference: request?.reference,
    issuedAt: issued.issuedAt,
    revokedAt: issued.revokedAt,
    demoNotice: state.settings.demoNotice,
  }
}

export function findIssuedDocumentByReference(state: AppState, query: string): IssuedDocument | undefined {
  const cleaned = query.trim().toUpperCase()
  if (!cleaned) return undefined
  return state.issuedDocuments.find(
    (document) => document.documentReference.toUpperCase() === cleaned || document.verificationToken === query.trim(),
  )
}

export function statsForRequests(requests: RequestRecord[]) {
  const counts: Record<string, number> = {
    total: requests.length,
    submitted: 0,
    under_review: 0,
    additional_info_required: 0,
    processing: 0,
    document_preparation: 0,
    available: 0,
    completed: 0,
    rejected: 0,
  }
  for (const request of requests) {
    counts[request.status] = (counts[request.status] ?? 0) + 1
  }
  return counts as Record<RequestRecord['status'] | 'total', number>
}
