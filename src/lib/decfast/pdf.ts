import { jsPDF } from 'jspdf'
import QRCode from 'qrcode'

import { formatDate, formatDateTime } from './format'
import type { AppState, IssuedDocument, RequestRecord } from './types'

export const PDF_MARGIN = 16
export const PDF_PAGE_WIDTH = 210
export const PDF_PAGE_HEIGHT = 297

export type DemoPdfRow = {
  label: string
  value: string
}

export type DemoPdfModel = {
  documentReference: string
  requestReference: string
  documentTypeName: string
  documentTypeCategory: string
  issuedAtLabel: string
  holderName: string
  rows: DemoPdfRow[]
  verificationUrl: string
  verificationToken: string
  demoNotice: string
  isRevoked: boolean
  revokedLabel?: string
}

export function buildVerificationUrl(origin: string, token: string): string {
  const base = origin.replace(/\/+$/, '')
  return `${base}/verification-document/${encodeURIComponent(token)}`
}

export function pdfFilenameFor(documentReference: string): string {
  const safe = documentReference.replace(/[^A-Za-z0-9_-]+/g, '-')
  return `${safe}-demonstration.pdf`
}

/**
 * Prépare le contenu du PDF de démonstration à partir de l'état de l'application.
 * Retourne null si la demande ou le type de document est introuvable.
 */
export function buildDemoPdfModel(
  state: AppState,
  request: RequestRecord,
  issued: IssuedDocument,
  origin: string,
): DemoPdfModel | null {
  const type = state.documentTypes.find((item) => item.id === request.documentTypeId)
  if (!type) return null

  const citizen = state.accounts.find((account) => account.id === request.citizenId)
  const data = request.submittedData
  const holderName =
    [data.firstNames, data.lastName].filter(Boolean).join(' ').trim() ||
    (citizen ? `${citizen.firstName} ${citizen.lastName}`.trim() : 'Titulaire fictif')

  const rows: DemoPdfRow[] = type.formFields
    .map((field) => ({
      label: field.label.replace(/\s*\(fictive?\)\s*$/i, '').trim(),
      value: (data[field.key] ?? '').trim(),
    }))
    .filter((row) => row.value.length > 0)

  return {
    documentReference: issued.documentReference,
    requestReference: request.reference,
    documentTypeName: type.name,
    documentTypeCategory: type.category,
    issuedAtLabel: formatDateTime(issued.issuedAt),
    holderName,
    rows,
    verificationUrl: buildVerificationUrl(origin, issued.verificationToken),
    verificationToken: issued.verificationToken,
    demoNotice: state.settings.demoNotice,
    isRevoked: Boolean(issued.revokedAt),
    revokedLabel: issued.revokedAt ? `Révoqué le ${formatDate(issued.revokedAt)}` : undefined,
  }
}

function normalizePdfText(value: string): string {
  return value
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2014/g, ' - ')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    .replace(/[\u2022]/g, '-')
}

const BLUE: [number, number, number] = [37, 99, 235]
const BLUE_DEEP: [number, number, number] = [29, 78, 216]
const INK: [number, number, number] = [11, 15, 25]
const MUTED: [number, number, number] = [91, 100, 114]
const FAINT: [number, number, number] = [139, 147, 161]
const LINE: [number, number, number] = [214, 220, 230]
const SOFT: [number, number, number] = [246, 248, 251]
const BLUE_SOFT: [number, number, number] = [239, 246, 255]
const WATERMARK: [number, number, number] = [228, 234, 245]
const DANGER: [number, number, number] = [185, 28, 28]

/**
 * Dessine le PDF de démonstration. Le QR code est fourni en data URL PNG pour que
 * le rendu reste testable et indépendant du navigateur.
 */
export function renderDemoPdf(model: DemoPdfModel, qrDataUrl: string): jsPDF {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' })
  const width = PDF_PAGE_WIDTH
  const margin = PDF_MARGIN
  const contentWidth = width - margin * 2

  const notice = normalizePdfText(model.demoNotice || 'DOCUMENT DE DÉMONSTRATION - SANS VALEUR OFFICIELLE')

  // Filigrane diagonal très clair, dessiné avant le contenu.
  doc.setTextColor(...WATERMARK)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(70)
  doc.text('DÉMONSTRATION', width / 2 + 8, 150, { angle: 34, align: 'center' })
  doc.setFontSize(40)
  doc.text('SANS VALEUR OFFICIELLE', width / 2 + 2, 210, { angle: 34, align: 'center' })

  // Bandeau d'en-tête bleu.
  doc.setFillColor(...BLUE)
  doc.rect(0, 0, width, 30, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(22)
  doc.text('DEC Fast', margin, 14.5)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.text('Espace de démonstration - diplômes et attestations', margin, 21.5)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  doc.text('DOCUMENT DE DÉMONSTRATION', width - margin, 13, { align: 'right' })
  doc.setFont('helvetica', 'normal')
  doc.text('Données fictives - aucun caractère officiel', width - margin, 19, { align: 'right' })

  // Bandeau de mention obligatoire.
  doc.setFillColor(...BLUE_SOFT)
  doc.setDrawColor(...BLUE)
  doc.setLineWidth(0.4)
  doc.roundedRect(margin, 36, contentWidth, 12, 2, 2, 'FD')
  doc.setTextColor(...BLUE_DEEP)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.text(notice, width / 2, 43.4, { align: 'center' })

  if (model.isRevoked) {
    doc.setDrawColor(...DANGER)
    doc.setFillColor(254, 242, 242)
    doc.roundedRect(margin, 51, contentWidth, 9, 2, 2, 'FD')
    doc.setTextColor(...DANGER)
    doc.setFontSize(9.5)
    doc.text(
      `DOCUMENT RÉVOQUÉ${model.revokedLabel ? ` - ${normalizePdfText(model.revokedLabel)}` : ''}`,
      width / 2,
      57,
      { align: 'center' },
    )
  }

  let y = model.isRevoked ? 68 : 60

  // Titre du document.
  doc.setTextColor(...MUTED)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  doc.text(normalizePdfText(model.documentTypeCategory.toUpperCase()), margin, y)
  y += 8
  doc.setTextColor(...INK)
  doc.setFontSize(21)
  const titleLines = doc.splitTextToSize(normalizePdfText(model.documentTypeName), contentWidth)
  doc.text(titleLines, margin, y)
  y += titleLines.length * 8.5 + 2

  // Bloc références.
  const refHeight = 20
  doc.setFillColor(...SOFT)
  doc.setDrawColor(...LINE)
  doc.setLineWidth(0.3)
  doc.roundedRect(margin, y, contentWidth, refHeight, 2.5, 2.5, 'FD')

  const cells: { label: string; value: string; width: number }[] = [
    { label: 'RÉFÉRENCE DU DOCUMENT', value: model.documentReference, width: 0.4 },
    { label: 'DEMANDE', value: model.requestReference, width: 0.29 },
    { label: 'ÉMIS LE', value: model.issuedAtLabel, width: 0.31 },
  ]
  let cellX = margin + 4
  cells.forEach((cell, index) => {
    const cellWidth = (contentWidth - 8) * cell.width
    doc.setTextColor(...MUTED)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(6.8)
    doc.text(cell.label, cellX, y + 7)
    doc.setTextColor(...INK)
    doc.setFontSize(index === 0 ? 11 : 9.5)
    const valueLines = doc.splitTextToSize(normalizePdfText(cell.value), cellWidth - 3)
    doc.text(valueLines.slice(0, 2), cellX, y + 13.5)
    cellX += cellWidth
  })
  y += refHeight + 10

  // Titulaire fictif.
  doc.setTextColor(...MUTED)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8)
  doc.text('TITULAIRE (DONNÉES FICTIVES)', margin, y)
  y += 6.5
  doc.setTextColor(...INK)
  doc.setFontSize(15)
  doc.text(normalizePdfText(model.holderName), margin, y)
  y += 4.5
  doc.setDrawColor(...LINE)
  doc.setLineWidth(0.3)
  doc.line(margin, y, width - margin, y)
  y += 7

  // Champs renseignés dans la demande.
  const labelWidth = 62
  const valueWidth = contentWidth - labelWidth - 6
  for (const row of model.rows) {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    const valueLines: string[] = doc.splitTextToSize(normalizePdfText(row.value), valueWidth)
    const rowHeight = Math.max(8.5, valueLines.length * 4.4 + 3.4)
    if (y + rowHeight > 247) break

    if (row.value.length > 0) {
      doc.setFillColor(...SOFT)
      doc.rect(margin, y, contentWidth, rowHeight, 'F')
    }
    doc.setTextColor(...MUTED)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.4)
    doc.text(normalizePdfText(row.label), margin + 3, y + 5.4)
    doc.setTextColor(...INK)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9.2)
    doc.text(valueLines, margin + labelWidth + 2, y + 5.4)
    y += rowHeight + 1.2
  }

  // Bloc de vérification et QR code.
  const verifyTop = 232
  doc.setFillColor(...BLUE_SOFT)
  doc.setDrawColor(...BLUE)
  doc.setLineWidth(0.35)
  doc.roundedRect(margin, verifyTop, contentWidth, 38, 2.5, 2.5, 'FD')

  const textLeft = margin + 5
  doc.setTextColor(...BLUE_DEEP)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9.5)
  doc.text('VÉRIFICATION DE DÉMONSTRATION', textLeft, verifyTop + 8)
  doc.setTextColor(...INK)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.6)
  const verifyText = doc.splitTextToSize(
    'Scannez le QR code ou saisissez la référence sur la page publique de vérification. Aucune donnée personnelle n’y est affichée.',
    contentWidth - 48,
  )
  doc.text(verifyText, textLeft, verifyTop + 14)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.2)
  doc.setTextColor(...MUTED)
  doc.text('Jeton de vérification', textLeft, verifyTop + 25.5)
  doc.setTextColor(...INK)
  doc.setFont('courier', 'normal')
  doc.setFontSize(7.6)
  doc.text(model.verificationToken, textLeft, verifyTop + 30)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7.4)
  doc.setTextColor(...MUTED)
  const urlLines: string[] = doc.splitTextToSize(normalizePdfText(model.verificationUrl), contentWidth - 48)
  doc.text(urlLines.slice(0, 2), textLeft, verifyTop + 34.2)

  if (qrDataUrl) {
    try {
      doc.addImage(qrDataUrl, 'PNG', width - margin - 36, verifyTop + 4, 30, 30)
    } catch {
      // Un QR code illisible ne doit pas empêcher la génération du document.
    }
  }

  // Pied de page.
  doc.setDrawColor(...LINE)
  doc.line(margin, 279, width - margin, 279)
  doc.setTextColor(...FAINT)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7.2)
  doc.text('DEC Fast - projet indépendant de démonstration - sans lien avec la DEC, l’ANIP ou l’État béninois.', margin, 284)
  doc.text(
    'Aucun SMS réel, aucun paiement, aucun document officiel. Toutes les données sont fictives.',
    margin,
    288.2,
  )
  doc.text('Page 1 / 1', width - margin, 284, { align: 'right' })

  return doc
}

/**
 * Génère le PDF côté navigateur, avec le QR code encodé vers la page de vérification.
 */
export async function generateDemoDocumentPdf(model: DemoPdfModel): Promise<Blob> {
  const qrDataUrl = await QRCode.toDataURL(model.verificationUrl, {
    errorCorrectionLevel: 'M',
    margin: 1,
    width: 360,
    color: { dark: '#0b0f19', light: '#ffffff' },
  })
  const doc = renderDemoPdf(model, qrDataUrl)
  return doc.output('blob')
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.rel = 'noopener'
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 4000)
}

/**
 * Télécharge le PDF de démonstration d'une demande à partir de l'état courant.
 * Lève une erreur explicite si le document n'est pas disponible ou est révoqué.
 */
export async function downloadDemoDocument(
  state: AppState,
  request: RequestRecord,
  issued: IssuedDocument,
): Promise<void> {
  if (issued.revokedAt) {
    throw new Error('Ce document de démonstration a été révoqué et ne peut plus être téléchargé.')
  }
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'
  const model = buildDemoPdfModel(state, request, issued, origin)
  if (!model) throw new Error('Impossible de préparer le document de démonstration.')
  const blob = await generateDemoDocumentPdf(model)
  downloadBlob(blob, pdfFilenameFor(issued.documentReference))
}
