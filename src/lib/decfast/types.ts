export type Role = 'citizen' | 'agent' | 'admin'

export type Permission =
  | 'requests.read'
  | 'requests.review'
  | 'requests.transition'
  | 'requests.comment'
  | 'documents.verify'
  | 'documents.issue'
  | 'documents.revoke'
  | 'document_types.manage'
  | 'agents.manage'
  | 'audit.read'
  | 'settings.manage'

export type RequestStatus =
  | 'submitted'
  | 'under_review'
  | 'additional_info_required'
  | 'processing'
  | 'document_preparation'
  | 'available'
  | 'completed'
  | 'rejected'

export type RetrievalMethod = 'digital' | 'physical_delivery' | 'physical_pickup'

export type FormFieldType = 'text' | 'date' | 'year' | 'select' | 'textarea'

export type FormField = {
  key: string
  label: string
  type: FormFieldType
  required: boolean
  placeholder?: string
  help?: string
  options?: string[]
}

export type RequiredDocumentDef = {
  code: string
  label: string
  description: string
  required: boolean
  accept: string[]
}

export type DocumentTypeIcon = 'school' | 'diploma' | 'certificate' | 'scroll'

export type DocumentType = {
  id: string
  code: string
  name: string
  shortName: string
  description: string
  category: 'Diplôme' | 'Attestation' | 'Relevé'
  icon: DocumentTypeIcon
  isActive: boolean
  processingDays: number
  demoFee: number
  feeNote: string
  allowedRetrievalMethods: RetrievalMethod[]
  conditions: string[]
  formFields: FormField[]
  requiredDocuments: RequiredDocumentDef[]
  createdAt: string
  updatedAt: string
}

export type CitizenAccount = {
  id: string
  role: 'citizen'
  firstName: string
  lastName: string
  npiDemo: string
  email: string
  phoneMasked: string
  birthYearDemo: number
  createdAt: string
  isActive: boolean
}

export type StaffAccount = {
  id: string
  role: 'agent' | 'admin'
  firstName: string
  lastName: string
  email: string
  password: string
  service: string
  createdAt: string
  isActive: boolean
}

export type Account = CitizenAccount | StaffAccount

export type RequestDocumentStatus = 'received' | 'verified' | 'to_replace' | 'non_compliant'

export type RequestDocument = {
  id: string
  requestId: string
  requirementCode: string
  requirementLabel: string
  originalFilename: string
  mimeType: string
  fileSize: number
  status: RequestDocumentStatus
  uploadedBy: string
  uploadedAt: string
  reviewNote?: string
}

export type StatusHistoryEntry = {
  id: string
  requestId: string
  fromStatus: RequestStatus | null
  toStatus: RequestStatus
  changedBy: string
  changedByName: string
  comment?: string
  createdAt: string
}

export type RequestComment = {
  id: string
  requestId: string
  authorId: string
  authorName: string
  authorRole: Role
  body: string
  visibility: 'citizen' | 'internal'
  createdAt: string
}

export type RequestRecord = {
  id: string
  reference: string
  citizenId: string
  documentTypeId: string
  status: RequestStatus
  submittedData: Record<string, string>
  retrievalMethod: RetrievalMethod
  submittedAt: string
  createdAt: string
  updatedAt: string
  assignedAgentId?: string
  documents: RequestDocument[]
  history: StatusHistoryEntry[]
  comments: RequestComment[]
}

export type IssuedDocument = {
  id: string
  requestId: string
  documentReference: string
  verificationToken: string
  storagePath: string
  isDemoDocument: true
  issuedAt: string
  issuedBy: string
  revokedAt?: string
  revokedBy?: string
  revocationReason?: string
}

export type NotificationType =
  | 'request_submitted'
  | 'request_taken'
  | 'additional_info_required'
  | 'request_accepted'
  | 'request_rejected'
  | 'document_available'
  | 'request_completed'
  | 'document_revoked'
  | 'staff_message'

export type AppNotification = {
  id: string
  userId: string
  type: NotificationType
  title: string
  body: string
  requestId?: string
  createdAt: string
  readAt?: string
}

export type AuditLog = {
  id: string
  actorId: string
  actorName: string
  actorRole: Role
  action: string
  resourceType: 'request' | 'document' | 'document_type' | 'account' | 'settings' | 'auth'
  resourceId: string
  metadata?: Record<string, string | number | boolean>
  createdAt: string
}

export type AppSettings = {
  demoOtpCode: string
  otpValidityMinutes: number
  maxFileSizeMb: number
  allowedExtensions: string[]
  referencePrefix: string
  demoNotice: string
}

export type Session = {
  userId: string
  role: Role
  signedInAt: string
}

export type OtpChallenge = {
  npiDemo: string
  accountId: string
  expiresAt: number
  attempts: number
}

export type OtpThrottle = {
  windowStart: number
  count: number
  lastRequestAt: number
}

export type StaffThrottle = Record<string, { failedAttempts: number; lockedUntil?: number }>

export type AppState = {
  schemaVersion: 1
  accounts: Account[]
  documentTypes: DocumentType[]
  requests: RequestRecord[]
  issuedDocuments: IssuedDocument[]
  notifications: AppNotification[]
  auditLogs: AuditLog[]
  settings: AppSettings
  session: Session | null
  otpChallenges: Record<string, OtpChallenge>
  otpThrottle: OtpThrottle
  staffThrottle: StaffThrottle
}

export type RequestDataInput = Record<string, string>

export type NewDocumentFile = {
  requirementCode: string
  requirementLabel: string
  originalFilename: string
  mimeType: string
  fileSize: number
}

export type CreateRequestInput = {
  documentTypeId: string
  submittedData: RequestDataInput
  retrievalMethod: RetrievalMethod
  files: NewDocumentFile[]
}

export type Result<T = undefined> =
  | { ok: true; value: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string> }

export type VerificationPayload = {
  v: 1
  r: string
  t: string
  d: string
  n: string
}
