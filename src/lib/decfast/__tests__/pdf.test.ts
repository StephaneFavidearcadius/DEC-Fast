import { describe, expect, it, vi } from 'vitest'

import {
  buildDemoPdfModel,
  buildVerificationUrl,
  downloadDemoDocument,
  generateDemoDocumentPdf,
  pdfFilenameFor,
  renderDemoPdf,
} from '../pdf'
import { createSeedState } from '../seed'
import type { AppState, IssuedDocument, RequestRecord } from '../types'

function seed(): AppState {
  return createSeedState(new Date('2026-06-15T10:00:00.000Z'))
}

function issuedSample(state: AppState): { request: RequestRecord; issued: IssuedDocument } {
  const issued = state.issuedDocuments.find((document) => document.requestId === 'req-001')
  const request = state.requests.find((item) => item.id === 'req-001')
  if (!issued || !request) throw new Error('Jeu de démonstration incomplet')
  return { request, issued }
}

describe('modèle du PDF de démonstration', () => {
  it('construit les références, le titulaire et les champs renseignés', () => {
    const state = seed()
    const { request, issued } = issuedSample(state)
    const model = buildDemoPdfModel(state, request, issued, 'https://decfast.demo/')
    expect(model).not.toBeNull()
    if (!model) return
    expect(model.documentReference).toBe(issued.documentReference)
    expect(model.requestReference).toBe(request.reference)
    expect(model.documentTypeName).toBe('Diplôme du BEPC')
    expect(model.demoNotice).toBe('DOCUMENT DE DÉMONSTRATION - SANS VALEUR OFFICIELLE')
    expect(model.verificationUrl).toBe(`https://decfast.demo/verification-document/${issued.verificationToken}`)
    expect(model.holderName.length).toBeGreaterThan(0)
    expect(model.rows.length).toBeGreaterThan(0)
    expect(model.rows.every((row) => row.value.length > 0)).toBe(true)
    expect(model.isRevoked).toBe(false)
    expect(model.revokedLabel).toBeUndefined()
  })

  it('signale un document révoqué dans le modèle', () => {
    const state = seed()
    const { request, issued } = issuedSample(state)
    issued.revokedAt = '2026-06-14T08:00:00.000Z'
    const model = buildDemoPdfModel(state, request, issued, 'http://localhost:3000')
    expect(model?.isRevoked).toBe(true)
    expect(model?.revokedLabel).toMatch(/Révoqué le/)
  })

  it('retourne null si le type de document n’existe plus', () => {
    const state = seed()
    const { request, issued } = issuedSample(state)
    state.documentTypes = state.documentTypes.filter((type) => type.id !== request.documentTypeId)
    expect(buildDemoPdfModel(state, request, issued, 'http://localhost:3000')).toBeNull()
  })

  it('normalise l’URL de vérification et le nom de fichier', () => {
    expect(buildVerificationUrl('https://exemple.test///', 'jeton 1')).toBe(
      'https://exemple.test/verification-document/jeton%201',
    )
    expect(pdfFilenameFor('DEC-DOC-2026-8K3M2P')).toBe('DEC-DOC-2026-8K3M2P-demonstration.pdf')
    expect(pdfFilenameFor('DEC/DOC 2026')).toBe('DEC-DOC-2026-demonstration.pdf')
  })
})

describe('rendu et téléchargement du PDF de démonstration', () => {
  it('produit un PDF non vide avec le QR code et la mention de démonstration', async () => {
    const state = seed()
    const { request, issued } = issuedSample(state)
    const model = buildDemoPdfModel(state, request, issued, 'http://localhost:3000')
    if (!model) throw new Error('Modèle PDF indisponible')

    const blob = await generateDemoDocumentPdf(model)
    expect(blob.size).toBeGreaterThan(5_000)
    expect(blob.type).toContain('pdf')

    const doc = renderDemoPdf(model, '')
    const bytes = new Uint8Array(doc.output('arraybuffer'))
    expect(bytes.length).toBeGreaterThan(5_000)
    const header = new TextDecoder('latin1').decode(bytes.slice(0, 5))
    expect(header).toBe('%PDF-')
  })

  it('ajoute un bandeau de révocation sans planter', () => {
    const state = seed()
    const { request, issued } = issuedSample(state)
    issued.revokedAt = '2026-06-14T08:00:00.000Z'
    const model = buildDemoPdfModel(state, request, issued, 'http://localhost:3000')
    if (!model) throw new Error('Modèle PDF indisponible')
    const doc = renderDemoPdf(model, 'data:image/png;base64,image-invalide')
    expect(doc.getNumberOfPages()).toBe(1)
  })

  it('refuse le téléchargement d’un document révoqué', async () => {
    const state = seed()
    const { request, issued } = issuedSample(state)
    issued.revokedAt = '2026-06-14T08:00:00.000Z'
    await expect(downloadDemoDocument(state, request, issued)).rejects.toThrow(/révoqué/i)
  })

  it('prépare un téléchargement pour un document valide', async () => {
    const state = seed()
    const { request, issued } = issuedSample(state)
    const createObjectURL = vi.fn().mockReturnValue('blob:demo')
    const revokeObjectURL = vi.fn()
    Object.defineProperty(URL, 'createObjectURL', { writable: true, value: createObjectURL })
    Object.defineProperty(URL, 'revokeObjectURL', { writable: true, value: revokeObjectURL })
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined)

    await downloadDemoDocument(state, request, issued)
    expect(createObjectURL).toHaveBeenCalledTimes(1)
    expect(click).toHaveBeenCalledTimes(1)
    click.mockRestore()
  })
})
