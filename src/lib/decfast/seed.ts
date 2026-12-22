import type {
  Account,
  AppNotification,
  AppSettings,
  AppState,
  AuditLog,
  DocumentType,
  IssuedDocument,
  RequestDocument,
  RequestRecord,
  RequestStatus,
  StatusHistoryEntry,
} from './types'

export const STATE_STORAGE_KEY = 'decfast-state-v1'
export const THEME_STORAGE_KEY = 'decfast-theme'
export const SIDEBAR_STORAGE_KEY = 'decfast-sidebar'
export const CITIZEN_DRAFT_KEY = 'decfast-request-draft-v1'

export const DEMO_OTP_CODE = '135790'
export const STAFF_DEMO_PASSWORD = 'DecFast2026!'
export const CITIZEN_DEMO_NPIS = ['9900000000001', '9900000000002'] as const

export const DEMO_SETTINGS: AppSettings = {
  demoOtpCode: DEMO_OTP_CODE,
  otpValidityMinutes: 10,
  maxFileSizeMb: 5,
  allowedExtensions: ['pdf', 'jpg', 'jpeg', 'png'],
  referencePrefix: 'DEC',
  demoNotice: 'DOCUMENT DE DÉMONSTRATION - SANS VALEUR OFFICIELLE',
}

export const DEFAULT_DOCUMENT_TYPES: DocumentType[] = [
  {
    id: 'dt-cep',
    code: 'CEP',
    name: 'Certificat d’Études Primaires',
    shortName: 'CEP',
    description:
      'Demande de copie du certificat d’Études Primaires (CEP) pour un usage de démonstration. Le document produit est un PDF fictif sans valeur officielle.',
    category: 'Diplôme',
    icon: 'school',
    isActive: true,
    processingDays: 5,
    demoFee: 0,
    feeNote: 'Aucun frais n’est demandé : la démonstration est entièrement gratuite et fictive.',
    allowedRetrievalMethods: ['digital'],
    conditions: [
      'Hypothèse de démonstration : être titulaire fictif du CEP de la session indiquée.',
      'Les informations saisies doivent correspondre aux pièces fictives transmises.',
      'Seul le téléchargement numérique du PDF de démonstration est opérationnel.',
    ],
    formFields: [
      { key: 'lastName', label: 'Nom', type: 'text', required: true, placeholder: 'Ex. KOFFI', help: 'Nom fictif tel qu’il figure sur le document.' },
      { key: 'firstNames', label: 'Prénoms', type: 'text', required: true, placeholder: 'Ex. Awa Nadège' },
      { key: 'birthDate', label: 'Date de naissance', type: 'date', required: true },
      { key: 'birthPlace', label: 'Lieu de naissance', type: 'text', required: true, placeholder: 'Ex. Abomey-Calavi' },
      { key: 'examYear', label: 'Année d’obtention', type: 'year', required: true, placeholder: 'Ex. 2019' },
      { key: 'school', label: 'École ou centre d’examen', type: 'text', required: true, placeholder: 'Ex. École primaire publique fictive de Calavi' },
      { key: 'notes', label: 'Informations complémentaires', type: 'textarea', required: false, placeholder: 'Précisions utiles pour le service (facultatif).', help: 'Champ facultatif, 600 caractères maximum.' },
    ],
    requiredDocuments: [
      { code: 'piece_identite', label: 'Pièce d’identité fictive', description: 'Copie d’une pièce d’identité de démonstration (PDF, JPG ou PNG).', required: true, accept: ['pdf', 'jpg', 'jpeg', 'png'] },
      { code: 'acte_naissance', label: 'Acte de naissance fictif', description: 'Extrait d’acte de naissance de démonstration.', required: true, accept: ['pdf', 'jpg', 'jpeg', 'png'] },
      { code: 'photo_identite', label: 'Photo d’identité fictive', description: 'Photographie récente de démonstration.', required: true, accept: ['jpg', 'jpeg', 'png'] },
    ],
    createdAt: '2026-01-08T09:00:00.000Z',
    updatedAt: '2026-01-08T09:00:00.000Z',
  },
  {
    id: 'dt-bepc',
    code: 'BEPC',
    name: 'Diplôme du BEPC',
    shortName: 'BEPC',
    description:
      'Demande de copie du diplôme du Brevet d’Études du Premier Cycle (BEPC). Parcours de démonstration avec pièces fictives et document PDF non officiel.',
    category: 'Diplôme',
    icon: 'diploma',
    isActive: true,
    processingDays: 10,
    demoFee: 0,
    feeNote: 'Aucun frais n’est demandé : la démonstration est entièrement gratuite et fictive.',
    allowedRetrievalMethods: ['digital', 'physical_pickup'],
    conditions: [
      'Hypothèse de démonstration : être titulaire fictif du BEPC de la session indiquée.',
      'La mention et le centre d’examen sont des informations fictives fournies à titre indicatif.',
      'Le retrait physique est configurable mais non opérationnel dans ce MVP.',
    ],
    formFields: [
      { key: 'lastName', label: 'Nom', type: 'text', required: true, placeholder: 'Ex. ADJOVI' },
      { key: 'firstNames', label: 'Prénoms', type: 'text', required: true, placeholder: 'Ex. Kossi Émile' },
      { key: 'birthDate', label: 'Date de naissance', type: 'date', required: true },
      { key: 'birthPlace', label: 'Lieu de naissance', type: 'text', required: true, placeholder: 'Ex. Parakou' },
      { key: 'examYear', label: 'Année d’obtention', type: 'year', required: true, placeholder: 'Ex. 2024' },
      { key: 'school', label: 'Établissement ou centre d’examen', type: 'text', required: true, placeholder: 'Ex. CEG fictif de Parakou' },
      {
        key: 'mention',
        label: 'Mention (fictive)',
        type: 'select',
        required: false,
        options: ['Sans mention', 'Assez bien', 'Bien', 'Très bien'],
        help: 'Information facultative utilisée uniquement pour la démonstration.',
      },
      { key: 'notes', label: 'Informations complémentaires', type: 'textarea', required: false, placeholder: 'Précisions utiles pour le service (facultatif).', help: 'Champ facultatif, 600 caractères maximum.' },
    ],
    requiredDocuments: [
      { code: 'piece_identite', label: 'Pièce d’identité fictive', description: 'Copie d’une pièce d’identité de démonstration (PDF, JPG ou PNG).', required: true, accept: ['pdf', 'jpg', 'jpeg', 'png'] },
      { code: 'attestation_cep', label: 'Attestation de réussite au CEP (fictive)', description: 'Justificatif fictif de réussite au CEP.', required: true, accept: ['pdf', 'jpg', 'jpeg', 'png'] },
      { code: 'certificat_scolarite', label: 'Certificat de scolarité (fictif)', description: 'Certificat fictif de la classe de troisième.', required: true, accept: ['pdf', 'jpg', 'jpeg', 'png'] },
    ],
    createdAt: '2026-01-08T09:10:00.000Z',
    updatedAt: '2026-01-08T09:10:00.000Z',
  },
  {
    id: 'dt-attestation',
    code: 'ATTESTATION_REUSSITE',
    name: 'Attestation de réussite',
    shortName: 'Attestation',
    description:
      'Demande d’attestation de réussite à un examen scolaire fictif (CEP ou BEPC). Le PDF généré porte la mention de démonstration.',
    category: 'Attestation',
    icon: 'certificate',
    isActive: true,
    processingDays: 3,
    demoFee: 0,
    feeNote: 'Aucun frais n’est demandé : la démonstration est entièrement gratuite et fictive.',
    allowedRetrievalMethods: ['digital'],
    conditions: [
      'Hypothèse de démonstration : avoir passé l’examen fictif indiqué lors de la session choisie.',
      'Le relevé de notes fictif transmis doit être lisible.',
      'L’attestation produite n’a aucune valeur administrative.',
    ],
    formFields: [
      { key: 'lastName', label: 'Nom', type: 'text', required: true, placeholder: 'Ex. KOFFI' },
      { key: 'firstNames', label: 'Prénoms', type: 'text', required: true, placeholder: 'Ex. Awa Nadège' },
      { key: 'birthDate', label: 'Date de naissance', type: 'date', required: true },
      { key: 'examName', label: 'Examen concerné', type: 'select', required: true, options: ['CEP', 'BEPC'] },
      { key: 'examYear', label: 'Année de la session', type: 'year', required: true, placeholder: 'Ex. 2024' },
      { key: 'school', label: 'Établissement ou centre d’examen', type: 'text', required: true, placeholder: 'Ex. CEG fictif de Parakou' },
      { key: 'notes', label: 'Informations complémentaires', type: 'textarea', required: false, placeholder: 'Précisions utiles pour le service (facultatif).', help: 'Champ facultatif, 600 caractères maximum.' },
    ],
    requiredDocuments: [
      { code: 'piece_identite', label: 'Pièce d’identité fictive', description: 'Copie d’une pièce d’identité de démonstration (PDF, JPG ou PNG).', required: true, accept: ['pdf', 'jpg', 'jpeg', 'png'] },
      { code: 'releve_notes', label: 'Relevé de notes fictif', description: 'Relevé de notes de l’examen concerné, lisible et fictif.', required: true, accept: ['pdf', 'jpg', 'jpeg', 'png'] },
    ],
    createdAt: '2026-01-08T09:20:00.000Z',
    updatedAt: '2026-01-08T09:20:00.000Z',
  },
  {
    id: 'dt-releve',
    code: 'RELEVE_NOTES',
    name: 'Relevé de notes',
    shortName: 'Relevé',
    description:
      'Demande de copie du relevé de notes d’un examen scolaire fictif. Le document produit est un PDF de démonstration sans valeur officielle.',
    category: 'Relevé',
    icon: 'scroll',
    isActive: true,
    processingDays: 4,
    demoFee: 0,
    feeNote: 'Aucun frais n’est demandé : la démonstration est entièrement gratuite et fictive.',
    allowedRetrievalMethods: ['digital'],
    conditions: [
      'Hypothèse de démonstration : avoir composé l’examen fictif à la session indiquée.',
      'Le numéro de candidat doit être fictif et cohérent avec l’attestation transmise.',
      'Le relevé produit est une reproduction de démonstration.',
    ],
    formFields: [
      { key: 'lastName', label: 'Nom', type: 'text', required: true, placeholder: 'Ex. ADJOVI' },
      { key: 'firstNames', label: 'Prénoms', type: 'text', required: true, placeholder: 'Ex. Kossi Émile' },
      { key: 'birthDate', label: 'Date de naissance', type: 'date', required: true },
      { key: 'examYear', label: 'Année de la session', type: 'year', required: true, placeholder: 'Ex. 2024' },
      { key: 'school', label: 'Établissement ou centre d’examen', type: 'text', required: true, placeholder: 'Ex. CEG fictif de Parakou' },
      { key: 'candidateNumber', label: 'Numéro de candidat (fictif)', type: 'text', required: true, placeholder: 'Ex. DEMO-2024-0421' },
      { key: 'notes', label: 'Informations complémentaires', type: 'textarea', required: false, placeholder: 'Précisions utiles pour le service (facultatif).', help: 'Champ facultatif, 600 caractères maximum.' },
    ],
    requiredDocuments: [
      { code: 'piece_identite', label: 'Pièce d’identité fictive', description: 'Copie d’une pièce d’identité de démonstration (PDF, JPG ou PNG).', required: true, accept: ['pdf', 'jpg', 'jpeg', 'png'] },
      { code: 'attestation_reussite', label: 'Attestation de réussite (fictive)', description: 'Attestation fictive de réussite à l’examen concerné.', required: true, accept: ['pdf', 'jpg', 'jpeg', 'png'] },
    ],
    createdAt: '2026-01-08T09:30:00.000Z',
    updatedAt: '2026-01-08T09:30:00.000Z',
  },
]

function seedDoc(
  id: string,
  requestId: string,
  code: string,
  label: string,
  filename: string,
  mimeType: string,
  fileSize: number,
  uploadedBy: string,
  uploadedAt: string,
  status: RequestDocument['status'],
  reviewNote?: string,
): RequestDocument {
  return {
    id,
    requestId,
    requirementCode: code,
    requirementLabel: label,
    originalFilename: filename,
    mimeType,
    fileSize,
    status,
    uploadedBy,
    uploadedAt,
    reviewNote,
  }
}

function seedHistory(
  requestId: string,
  entries: { from: RequestStatus | null; to: RequestStatus; by: string; byName: string; at: string; comment?: string }[],
): StatusHistoryEntry[] {
  return entries.map((entry, index) => ({
    id: `hist-${requestId}-${index + 1}`,
    requestId,
    fromStatus: entry.from,
    toStatus: entry.to,
    changedBy: entry.by,
    changedByName: entry.byName,
    comment: entry.comment,
    createdAt: entry.at,
  }))
}

export function createSeedState(now: Date = new Date()): AppState {
  const base = now.getTime()
  const at = (daysAgo: number, hoursAgo = 0): string =>
    new Date(base - daysAgo * 86_400_000 - hoursAgo * 3_600_000).toISOString()

  const accounts: Account[] = [
    {
      id: 'cit-001',
      role: 'citizen',
      firstName: 'Awa',
      lastName: 'KOFFI',
      npiDemo: CITIZEN_DEMO_NPIS[0],
      email: 'awa.koffi@demo.decfast.test',
      phoneMasked: '+229 •• •• •• 41',
      birthYearDemo: 2007,
      createdAt: at(120),
      isActive: true,
    },
    {
      id: 'cit-002',
      role: 'citizen',
      firstName: 'Kossi',
      lastName: 'ADJOVI',
      npiDemo: CITIZEN_DEMO_NPIS[1],
      email: 'kossi.adjovi@demo.decfast.test',
      phoneMasked: '+229 •• •• •• 78',
      birthYearDemo: 2004,
      createdAt: at(95),
      isActive: true,
    },
    {
      id: 'agt-001',
      role: 'agent',
      firstName: 'Bénédicte',
      lastName: 'HOUNSOU',
      email: 'agent@decfast.demo',
      password: STAFF_DEMO_PASSWORD,
      service: 'Service des diplômes (démonstration)',
      createdAt: at(110),
      isActive: true,
    },
    {
      id: 'adm-001',
      role: 'admin',
      firstName: 'Rachid',
      lastName: 'GBAGUIDI',
      email: 'admin@decfast.demo',
      password: STAFF_DEMO_PASSWORD,
      service: 'Direction du service numérique (démonstration)',
      createdAt: at(110),
      isActive: true,
    },
  ]

  const documentTypes = structuredClone(DEFAULT_DOCUMENT_TYPES)

  const cep = documentTypes.find((type) => type.code === 'CEP')!
  const bepc = documentTypes.find((type) => type.code === 'BEPC')!
  const attestation = documentTypes.find((type) => type.code === 'ATTESTATION_REUSSITE')!
  const releve = documentTypes.find((type) => type.code === 'RELEVE_NOTES')!

  const awa = accounts[0]
  const kossi = accounts[1]
  const agent = accounts[2]

  const requests: RequestRecord[] = []
  const issuedDocuments: IssuedDocument[] = []
  const notifications: AppNotification[] = []
  const auditLogs: AuditLog[] = []

  const addAudit = (entry: Omit<AuditLog, 'id'>) => {
    auditLogs.push({ ...entry, id: `aud-${String(auditLogs.length + 1).padStart(3, '0')}` })
  }

  // -------------------------------------------------------------------------
  // req-001 : Awa KOFFI, BEPC disponible (document de démonstration émis)
  // -------------------------------------------------------------------------
  const req1Id = 'req-001'
  const req1Submitted = at(18)
  requests.push({
    id: req1Id,
    reference: 'DEC-2026-8K3M2P',
    citizenId: awa.id,
    documentTypeId: bepc.id,
    status: 'available',
    submittedData: {
      lastName: 'KOFFI',
      firstNames: 'Awa Nadège',
      birthDate: '2009-04-12',
      birthPlace: 'Abomey-Calavi',
      examYear: '2024',
      school: 'CEG fictif de Calavi',
      mention: 'Bien',
      notes: 'Demande fictive de démonstration.',
    },
    retrievalMethod: 'digital',
    submittedAt: req1Submitted,
    createdAt: req1Submitted,
    updatedAt: at(2),
    assignedAgentId: agent.id,
    documents: [
      seedDoc('doc-101', req1Id, 'piece_identite', 'Pièce d’identité fictive', 'piece-identite-fictive-awa.pdf', 'application/pdf', 248_000, awa.id, req1Submitted, 'verified'),
      seedDoc('doc-102', req1Id, 'attestation_cep', 'Attestation de réussite au CEP (fictive)', 'attestation-cep-fictive-awa.pdf', 'application/pdf', 184_500, awa.id, req1Submitted, 'verified'),
      seedDoc('doc-103', req1Id, 'certificat_scolarite', 'Certificat de scolarité (fictif)', 'certificat-scolarite-fictif-awa.jpg', 'image/jpeg', 512_300, awa.id, req1Submitted, 'verified'),
    ],
    history: seedHistory(req1Id, [
      { from: null, to: 'submitted', by: awa.id, byName: 'Awa KOFFI', at: req1Submitted },
      { from: 'submitted', to: 'under_review', by: agent.id, byName: 'Bénédicte HOUNSOU', at: at(17), comment: 'Dossier reçu, pièces en cours de contrôle.' },
      { from: 'under_review', to: 'processing', by: agent.id, byName: 'Bénédicte HOUNSOU', at: at(15), comment: 'Pièces conformes, demande acceptée.' },
      { from: 'processing', to: 'document_preparation', by: agent.id, byName: 'Bénédicte HOUNSOU', at: at(5), comment: 'Préparation du document de démonstration lancée.' },
      { from: 'document_preparation', to: 'available', by: agent.id, byName: 'Bénédicte HOUNSOU', at: at(2), comment: 'Document de démonstration prêt.' },
    ]),
    comments: [
      {
        id: 'cmt-101',
        requestId: req1Id,
        authorId: agent.id,
        authorName: 'Bénédicte HOUNSOU',
        authorRole: 'agent',
        body: 'Votre document de démonstration est disponible dans la section « Document de démonstration » de ce dossier.',
        visibility: 'citizen',
        createdAt: at(2),
      },
    ],
  })
  issuedDocuments.push({
    id: 'iss-001',
    requestId: req1Id,
    documentReference: 'DEC-DOC-2026-8K3M2P',
    verificationToken: 'Vf9xK2mQ7pL4tR8sN3wZ6yB1',
    storagePath: 'demo/req-001/dec-doc-2026-8k3m2p.pdf',
    isDemoDocument: true,
    issuedAt: at(2),
    issuedBy: agent.id,
  })
  notifications.push({
    id: 'ntf-001',
    userId: awa.id,
    type: 'document_available',
    title: 'Document de démonstration disponible',
    body: 'Le document de démonstration de la demande DEC-2026-8K3M2P (Diplôme du BEPC) est disponible au téléchargement.',
    requestId: req1Id,
    createdAt: at(2),
  })
  addAudit({ actorId: awa.id, actorName: 'Awa KOFFI', actorRole: 'citizen', action: 'request.created', resourceType: 'request', resourceId: req1Id, metadata: { reference: 'DEC-2026-8K3M2P', documentType: 'BEPC' }, createdAt: req1Submitted })
  addAudit({ actorId: agent.id, actorName: 'Bénédicte HOUNSOU', actorRole: 'agent', action: 'request.status_changed', resourceType: 'request', resourceId: req1Id, metadata: { from: 'submitted', to: 'under_review' }, createdAt: at(17) })
  addAudit({ actorId: agent.id, actorName: 'Bénédicte HOUNSOU', actorRole: 'agent', action: 'request.status_changed', resourceType: 'request', resourceId: req1Id, metadata: { from: 'under_review', to: 'processing' }, createdAt: at(15) })
  addAudit({ actorId: agent.id, actorName: 'Bénédicte HOUNSOU', actorRole: 'agent', action: 'document.issued', resourceType: 'document', resourceId: 'iss-001', metadata: { request: 'DEC-2026-8K3M2P', documentReference: 'DEC-DOC-2026-8K3M2P' }, createdAt: at(2) })

  // -------------------------------------------------------------------------
  // req-002 : Awa KOFFI, CEP à vérifier
  // -------------------------------------------------------------------------
  const req2Id = 'req-002'
  const req2Submitted = at(2, 5)
  requests.push({
    id: req2Id,
    reference: 'DEC-2026-Q7M4T1',
    citizenId: awa.id,
    documentTypeId: cep.id,
    status: 'under_review',
    submittedData: {
      lastName: 'KOFFI',
      firstNames: 'Awa Nadège',
      birthDate: '2009-04-12',
      birthPlace: 'Abomey-Calavi',
      examYear: '2021',
      school: 'École primaire publique fictive de Calavi',
      notes: '',
    },
    retrievalMethod: 'digital',
    submittedAt: req2Submitted,
    createdAt: req2Submitted,
    updatedAt: at(1),
    assignedAgentId: agent.id,
    documents: [
      seedDoc('doc-201', req2Id, 'piece_identite', 'Pièce d’identité fictive', 'piece-identite-fictive-awa.pdf', 'application/pdf', 248_000, awa.id, req2Submitted, 'verified'),
      seedDoc('doc-202', req2Id, 'acte_naissance', 'Acte de naissance fictif', 'acte-naissance-fictif-awa.pdf', 'application/pdf', 156_000, awa.id, req2Submitted, 'received'),
      seedDoc('doc-203', req2Id, 'photo_identite', 'Photo d’identité fictive', 'photo-identite-fictive-awa.jpg', 'image/jpeg', 96_400, awa.id, req2Submitted, 'received'),
    ],
    history: seedHistory(req2Id, [
      { from: null, to: 'submitted', by: awa.id, byName: 'Awa KOFFI', at: req2Submitted },
      { from: 'submitted', to: 'under_review', by: agent.id, byName: 'Bénédicte HOUNSOU', at: at(1), comment: 'Dossier reçu, pièces en cours de contrôle.' },
    ]),
    comments: [],
  })
  notifications.push({
    id: 'ntf-002',
    userId: awa.id,
    type: 'request_taken',
    title: 'Dossier pris en charge',
    body: 'Votre demande DEC-2026-Q7M4T1 (Certificat d’Études Primaires) est en cours de vérification.',
    requestId: req2Id,
    createdAt: at(1),
  })
  addAudit({ actorId: awa.id, actorName: 'Awa KOFFI', actorRole: 'citizen', action: 'request.created', resourceType: 'request', resourceId: req2Id, metadata: { reference: 'DEC-2026-Q7M4T1', documentType: 'CEP' }, createdAt: req2Submitted })
  addAudit({ actorId: agent.id, actorName: 'Bénédicte HOUNSOU', actorRole: 'agent', action: 'request.status_changed', resourceType: 'request', resourceId: req2Id, metadata: { from: 'submitted', to: 'under_review' }, createdAt: at(1) })

  // -------------------------------------------------------------------------
  // req-003 : Awa KOFFI, attestation en attente de complément
  // -------------------------------------------------------------------------
  const req3Id = 'req-003'
  const req3Submitted = at(6)
  requests.push({
    id: req3Id,
    reference: 'DEC-2026-X2V9C5',
    citizenId: awa.id,
    documentTypeId: attestation.id,
    status: 'additional_info_required',
    submittedData: {
      lastName: 'KOFFI',
      firstNames: 'Awa Nadège',
      birthDate: '2009-04-12',
      examName: 'BEPC',
      examYear: '2024',
      school: 'CEG fictif de Calavi',
      notes: '',
    },
    retrievalMethod: 'digital',
    submittedAt: req3Submitted,
    createdAt: req3Submitted,
    updatedAt: at(3),
    assignedAgentId: agent.id,
    documents: [
      seedDoc('doc-301', req3Id, 'piece_identite', 'Pièce d’identité fictive', 'piece-identite-fictive-awa.pdf', 'application/pdf', 248_000, awa.id, req3Submitted, 'verified'),
      seedDoc('doc-302', req3Id, 'releve_notes', 'Relevé de notes fictif', 'releve-notes-fictif-awa.jpg', 'image/jpeg', 74_200, awa.id, req3Submitted, 'to_replace', 'Fichier trop sombre pour être vérifié.'),
    ],
    history: seedHistory(req3Id, [
      { from: null, to: 'submitted', by: awa.id, byName: 'Awa KOFFI', at: req3Submitted },
      { from: 'submitted', to: 'under_review', by: agent.id, byName: 'Bénédicte HOUNSOU', at: at(5), comment: 'Dossier reçu, pièces en cours de contrôle.' },
      { from: 'under_review', to: 'additional_info_required', by: agent.id, byName: 'Bénédicte HOUNSOU', at: at(3), comment: 'Le relevé de notes transmis est trop sombre pour être vérifié. Merci de joindre un fichier lisible (PDF ou image claire).' },
    ]),
    comments: [
      {
        id: 'cmt-301',
        requestId: req3Id,
        authorId: agent.id,
        authorName: 'Bénédicte HOUNSOU',
        authorRole: 'agent',
        body: 'Le relevé de notes transmis est trop sombre pour être vérifié. Merci de joindre un fichier lisible (PDF ou image claire).',
        visibility: 'citizen',
        createdAt: at(3),
      },
    ],
  })
  notifications.push({
    id: 'ntf-003',
    userId: awa.id,
    type: 'additional_info_required',
    title: 'Complément demandé',
    body: 'Un relevé de notes lisible est attendu pour la demande DEC-2026-X2V9C5 (Attestation de réussite).',
    requestId: req3Id,
    createdAt: at(3),
    readAt: at(2),
  })
  addAudit({ actorId: awa.id, actorName: 'Awa KOFFI', actorRole: 'citizen', action: 'request.created', resourceType: 'request', resourceId: req3Id, metadata: { reference: 'DEC-2026-X2V9C5', documentType: 'ATTESTATION_REUSSITE' }, createdAt: req3Submitted })
  addAudit({ actorId: agent.id, actorName: 'Bénédicte HOUNSOU', actorRole: 'agent', action: 'request.info_requested', resourceType: 'request', resourceId: req3Id, metadata: { from: 'under_review', to: 'additional_info_required' }, createdAt: at(3) })

  // -------------------------------------------------------------------------
  // req-004 : Awa KOFFI, relevé rejeté
  // -------------------------------------------------------------------------
  const req4Id = 'req-004'
  const req4Submitted = at(25)
  requests.push({
    id: req4Id,
    reference: 'DEC-2026-H5B8N3',
    citizenId: awa.id,
    documentTypeId: releve.id,
    status: 'rejected',
    submittedData: {
      lastName: 'KOFFI',
      firstNames: 'Awa Nadège',
      birthDate: '2009-04-12',
      examYear: '2021',
      school: 'École primaire publique fictive de Calavi',
      candidateNumber: 'DEMO-2021-7781',
      notes: '',
    },
    retrievalMethod: 'digital',
    submittedAt: req4Submitted,
    createdAt: req4Submitted,
    updatedAt: at(22),
    assignedAgentId: agent.id,
    documents: [
      seedDoc('doc-401', req4Id, 'piece_identite', 'Pièce d’identité fictive', 'piece-identite-fictive-awa.pdf', 'application/pdf', 248_000, awa.id, req4Submitted, 'verified'),
      seedDoc('doc-402', req4Id, 'attestation_reussite', 'Attestation de réussite (fictive)', 'attestation-reussite-fictive-awa.pdf', 'application/pdf', 131_200, awa.id, req4Submitted, 'non_compliant', 'Le numéro de candidat ne correspond pas.'),
    ],
    history: seedHistory(req4Id, [
      { from: null, to: 'submitted', by: awa.id, byName: 'Awa KOFFI', at: req4Submitted },
      { from: 'submitted', to: 'under_review', by: agent.id, byName: 'Bénédicte HOUNSOU', at: at(24), comment: 'Dossier reçu, pièces en cours de contrôle.' },
      { from: 'under_review', to: 'rejected', by: agent.id, byName: 'Bénédicte HOUNSOU', at: at(22), comment: 'Le numéro de candidat fictif indiqué ne correspond pas au relevé transmis.' },
    ]),
    comments: [
      {
        id: 'cmt-401',
        requestId: req4Id,
        authorId: agent.id,
        authorName: 'Bénédicte HOUNSOU',
        authorRole: 'agent',
        body: 'Le numéro de candidat fictif indiqué ne correspond pas au relevé transmis.',
        visibility: 'citizen',
        createdAt: at(22),
      },
    ],
  })
  notifications.push({
    id: 'ntf-004',
    userId: awa.id,
    type: 'request_rejected',
    title: 'Demande rejetée',
    body: 'La demande DEC-2026-H5B8N3 (Relevé de notes) a été rejetée. Le motif est disponible dans le dossier.',
    requestId: req4Id,
    createdAt: at(22),
    readAt: at(21),
  })
  addAudit({ actorId: awa.id, actorName: 'Awa KOFFI', actorRole: 'citizen', action: 'request.created', resourceType: 'request', resourceId: req4Id, metadata: { reference: 'DEC-2026-H5B8N3', documentType: 'RELEVE_NOTES' }, createdAt: req4Submitted })
  addAudit({ actorId: agent.id, actorName: 'Bénédicte HOUNSOU', actorRole: 'agent', action: 'request.rejected', resourceType: 'request', resourceId: req4Id, metadata: { from: 'under_review', to: 'rejected' }, createdAt: at(22) })

  // -------------------------------------------------------------------------
  // req-005 : Kossi ADJOVI, relevé soumis (non pris en charge)
  // -------------------------------------------------------------------------
  const req5Id = 'req-005'
  const req5Submitted = at(0, 4)
  requests.push({
    id: req5Id,
    reference: 'DEC-2026-K4P8R2',
    citizenId: kossi.id,
    documentTypeId: releve.id,
    status: 'submitted',
    submittedData: {
      lastName: 'ADJOVI',
      firstNames: 'Kossi Émile',
      birthDate: '2006-11-03',
      examYear: '2024',
      school: 'CEG fictif de Parakou',
      candidateNumber: 'DEMO-2024-0421',
      notes: 'Demande fictive de démonstration.',
    },
    retrievalMethod: 'digital',
    submittedAt: req5Submitted,
    createdAt: req5Submitted,
    updatedAt: req5Submitted,
    documents: [
      seedDoc('doc-501', req5Id, 'piece_identite', 'Pièce d’identité fictive', 'piece-identite-fictive-kossi.pdf', 'application/pdf', 221_800, kossi.id, req5Submitted, 'received'),
      seedDoc('doc-502', req5Id, 'attestation_reussite', 'Attestation de réussite (fictive)', 'attestation-reussite-fictive-kossi.pdf', 'application/pdf', 142_100, kossi.id, req5Submitted, 'received'),
    ],
    history: seedHistory(req5Id, [
      { from: null, to: 'submitted', by: kossi.id, byName: 'Kossi ADJOVI', at: req5Submitted },
    ]),
    comments: [],
  })
  notifications.push({
    id: 'ntf-005',
    userId: kossi.id,
    type: 'request_submitted',
    title: 'Demande enregistrée',
    body: 'Votre demande DEC-2026-K4P8R2 (Relevé de notes) a bien été reçue par le service de démonstration.',
    requestId: req5Id,
    createdAt: req5Submitted,
    readAt: at(0, 3),
  })
  addAudit({ actorId: kossi.id, actorName: 'Kossi ADJOVI', actorRole: 'citizen', action: 'request.created', resourceType: 'request', resourceId: req5Id, metadata: { reference: 'DEC-2026-K4P8R2', documentType: 'RELEVE_NOTES' }, createdAt: req5Submitted })

  // -------------------------------------------------------------------------
  // req-006 : Kossi ADJOVI, BEPC en traitement
  // -------------------------------------------------------------------------
  const req6Id = 'req-006'
  const req6Submitted = at(9)
  requests.push({
    id: req6Id,
    reference: 'DEC-2026-D9N3H6',
    citizenId: kossi.id,
    documentTypeId: bepc.id,
    status: 'processing',
    submittedData: {
      lastName: 'ADJOVI',
      firstNames: 'Kossi Émile',
      birthDate: '2006-11-03',
      birthPlace: 'Parakou',
      examYear: '2022',
      school: 'CEG fictif de Parakou',
      mention: 'Assez bien',
      notes: '',
    },
    retrievalMethod: 'digital',
    submittedAt: req6Submitted,
    createdAt: req6Submitted,
    updatedAt: at(4),
    assignedAgentId: agent.id,
    documents: [
      seedDoc('doc-601', req6Id, 'piece_identite', 'Pièce d’identité fictive', 'piece-identite-fictive-kossi.pdf', 'application/pdf', 221_800, kossi.id, req6Submitted, 'verified'),
      seedDoc('doc-602', req6Id, 'attestation_cep', 'Attestation de réussite au CEP (fictive)', 'attestation-cep-fictive-kossi.pdf', 'application/pdf', 167_400, kossi.id, req6Submitted, 'verified'),
      seedDoc('doc-603', req6Id, 'certificat_scolarite', 'Certificat de scolarité (fictif)', 'certificat-scolarite-fictif-kossi.png', 'image/png', 388_900, kossi.id, req6Submitted, 'verified'),
    ],
    history: seedHistory(req6Id, [
      { from: null, to: 'submitted', by: kossi.id, byName: 'Kossi ADJOVI', at: req6Submitted },
      { from: 'submitted', to: 'under_review', by: agent.id, byName: 'Bénédicte HOUNSOU', at: at(8), comment: 'Dossier reçu, pièces en cours de contrôle.' },
      { from: 'under_review', to: 'processing', by: agent.id, byName: 'Bénédicte HOUNSOU', at: at(4), comment: 'Pièces conformes, demande acceptée.' },
    ]),
    comments: [],
  })
  notifications.push({
    id: 'ntf-006',
    userId: kossi.id,
    type: 'request_accepted',
    title: 'Demande acceptée',
    body: 'Votre demande DEC-2026-D9N3H6 (Diplôme du BEPC) a été acceptée et est en traitement.',
    requestId: req6Id,
    createdAt: at(4),
  })
  addAudit({ actorId: kossi.id, actorName: 'Kossi ADJOVI', actorRole: 'citizen', action: 'request.created', resourceType: 'request', resourceId: req6Id, metadata: { reference: 'DEC-2026-D9N3H6', documentType: 'BEPC' }, createdAt: req6Submitted })
  addAudit({ actorId: agent.id, actorName: 'Bénédicte HOUNSOU', actorRole: 'agent', action: 'request.status_changed', resourceType: 'request', resourceId: req6Id, metadata: { from: 'under_review', to: 'processing' }, createdAt: at(4) })

  // -------------------------------------------------------------------------
  // req-007 : Kossi ADJOVI, CEP en préparation
  // -------------------------------------------------------------------------
  const req7Id = 'req-007'
  const req7Submitted = at(12)
  requests.push({
    id: req7Id,
    reference: 'DEC-2026-W1J5B7',
    citizenId: kossi.id,
    documentTypeId: cep.id,
    status: 'document_preparation',
    submittedData: {
      lastName: 'ADJOVI',
      firstNames: 'Kossi Émile',
      birthDate: '2006-11-03',
      birthPlace: 'Parakou',
      examYear: '2018',
      school: 'École primaire publique fictive de Parakou',
      notes: '',
    },
    retrievalMethod: 'digital',
    submittedAt: req7Submitted,
    createdAt: req7Submitted,
    updatedAt: at(2),
    assignedAgentId: agent.id,
    documents: [
      seedDoc('doc-701', req7Id, 'piece_identite', 'Pièce d’identité fictive', 'piece-identite-fictive-kossi.pdf', 'application/pdf', 221_800, kossi.id, req7Submitted, 'verified'),
      seedDoc('doc-702', req7Id, 'acte_naissance', 'Acte de naissance fictif', 'acte-naissance-fictif-kossi.pdf', 'application/pdf', 149_700, kossi.id, req7Submitted, 'verified'),
      seedDoc('doc-703', req7Id, 'photo_identite', 'Photo d’identité fictive', 'photo-identite-fictive-kossi.jpg', 'image/jpeg', 88_500, kossi.id, req7Submitted, 'verified'),
    ],
    history: seedHistory(req7Id, [
      { from: null, to: 'submitted', by: kossi.id, byName: 'Kossi ADJOVI', at: req7Submitted },
      { from: 'submitted', to: 'under_review', by: agent.id, byName: 'Bénédicte HOUNSOU', at: at(11), comment: 'Dossier reçu, pièces en cours de contrôle.' },
      { from: 'under_review', to: 'processing', by: agent.id, byName: 'Bénédicte HOUNSOU', at: at(9), comment: 'Pièces conformes, demande acceptée.' },
      { from: 'processing', to: 'document_preparation', by: agent.id, byName: 'Bénédicte HOUNSOU', at: at(2), comment: 'Préparation du document de démonstration lancée.' },
    ]),
    comments: [],
  })
  notifications.push({
    id: 'ntf-007',
    userId: kossi.id,
    type: 'request_accepted',
    title: 'Demande acceptée',
    body: 'Votre demande DEC-2026-W1J5B7 (Certificat d’Études Primaires) est en préparation.',
    requestId: req7Id,
    createdAt: at(9),
    readAt: at(8),
  })
  addAudit({ actorId: kossi.id, actorName: 'Kossi ADJOVI', actorRole: 'citizen', action: 'request.created', resourceType: 'request', resourceId: req7Id, metadata: { reference: 'DEC-2026-W1J5B7', documentType: 'CEP' }, createdAt: req7Submitted })
  addAudit({ actorId: agent.id, actorName: 'Bénédicte HOUNSOU', actorRole: 'agent', action: 'request.status_changed', resourceType: 'request', resourceId: req7Id, metadata: { from: 'processing', to: 'document_preparation' }, createdAt: at(2) })

  // -------------------------------------------------------------------------
  // req-008 : Kossi ADJOVI, attestation terminée (document émis)
  // -------------------------------------------------------------------------
  const req8Id = 'req-008'
  const req8Submitted = at(30)
  requests.push({
    id: req8Id,
    reference: 'DEC-2026-A6S2E8',
    citizenId: kossi.id,
    documentTypeId: attestation.id,
    status: 'completed',
    submittedData: {
      lastName: 'ADJOVI',
      firstNames: 'Kossi Émile',
      birthDate: '2006-11-03',
      examName: 'BEPC',
      examYear: '2022',
      school: 'CEG fictif de Parakou',
      notes: '',
    },
    retrievalMethod: 'digital',
    submittedAt: req8Submitted,
    createdAt: req8Submitted,
    updatedAt: at(20),
    assignedAgentId: agent.id,
    documents: [
      seedDoc('doc-801', req8Id, 'piece_identite', 'Pièce d’identité fictive', 'piece-identite-fictive-kossi.pdf', 'application/pdf', 221_800, kossi.id, req8Submitted, 'verified'),
      seedDoc('doc-802', req8Id, 'releve_notes', 'Relevé de notes fictif', 'releve-notes-fictif-kossi.pdf', 'application/pdf', 172_300, kossi.id, req8Submitted, 'verified'),
    ],
    history: seedHistory(req8Id, [
      { from: null, to: 'submitted', by: kossi.id, byName: 'Kossi ADJOVI', at: req8Submitted },
      { from: 'submitted', to: 'under_review', by: agent.id, byName: 'Bénédicte HOUNSOU', at: at(29), comment: 'Dossier reçu, pièces en cours de contrôle.' },
      { from: 'under_review', to: 'processing', by: agent.id, byName: 'Bénédicte HOUNSOU', at: at(27), comment: 'Pièces conformes, demande acceptée.' },
      { from: 'processing', to: 'document_preparation', by: agent.id, byName: 'Bénédicte HOUNSOU', at: at(25), comment: 'Préparation du document de démonstration lancée.' },
      { from: 'document_preparation', to: 'available', by: agent.id, byName: 'Bénédicte HOUNSOU', at: at(24), comment: 'Document de démonstration prêt.' },
      { from: 'available', to: 'completed', by: agent.id, byName: 'Bénédicte HOUNSOU', at: at(20), comment: 'Dossier clôturé.' },
    ]),
    comments: [
      {
        id: 'cmt-801',
        requestId: req8Id,
        authorId: agent.id,
        authorName: 'Bénédicte HOUNSOU',
        authorRole: 'agent',
        body: 'Attestation de démonstration disponible. Le dossier est désormais clôturé.',
        visibility: 'citizen',
        createdAt: at(20),
      },
    ],
  })
  issuedDocuments.push({
    id: 'iss-002',
    requestId: req8Id,
    documentReference: 'DEC-DOC-2026-5R7T1W',
    verificationToken: 'Kp3Lm8Rt2Xv6Qn9Zs4Hc7Jd1',
    storagePath: 'demo/req-008/dec-doc-2026-5r7t1w.pdf',
    isDemoDocument: true,
    issuedAt: at(24),
    issuedBy: agent.id,
  })
  notifications.push(
    {
      id: 'ntf-008',
      userId: kossi.id,
      type: 'document_available',
      title: 'Document de démonstration disponible',
      body: 'Le document de démonstration de la demande DEC-2026-A6S2E8 (Attestation de réussite) est disponible au téléchargement.',
      requestId: req8Id,
      createdAt: at(24),
      readAt: at(24),
    },
    {
      id: 'ntf-009',
      userId: kossi.id,
      type: 'request_completed',
      title: 'Dossier terminé',
      body: 'Le parcours de démonstration de la demande DEC-2026-A6S2E8 est terminé. Le document reste consultable.',
      requestId: req8Id,
      createdAt: at(20),
      readAt: at(20),
    },
  )
  addAudit({ actorId: kossi.id, actorName: 'Kossi ADJOVI', actorRole: 'citizen', action: 'request.created', resourceType: 'request', resourceId: req8Id, metadata: { reference: 'DEC-2026-A6S2E8', documentType: 'ATTESTATION_REUSSITE' }, createdAt: req8Submitted })
  addAudit({ actorId: agent.id, actorName: 'Bénédicte HOUNSOU', actorRole: 'agent', action: 'document.issued', resourceType: 'document', resourceId: 'iss-002', metadata: { request: 'DEC-2026-A6S2E8', documentReference: 'DEC-DOC-2026-5R7T1W' }, createdAt: at(24) })
  addAudit({ actorId: agent.id, actorName: 'Bénédicte HOUNSOU', actorRole: 'agent', action: 'request.closed', resourceType: 'request', resourceId: req8Id, metadata: { from: 'available', to: 'completed' }, createdAt: at(20) })

  auditLogs.sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  return {
    schemaVersion: 1,
    accounts,
    documentTypes,
    requests,
    issuedDocuments,
    notifications,
    auditLogs,
    settings: { ...DEMO_SETTINGS },
    session: null,
    otpChallenges: {},
    otpThrottle: { windowStart: 0, count: 0, lastRequestAt: 0 },
    staffThrottle: {},
  }
}
