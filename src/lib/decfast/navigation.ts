export const INTENDED_TYPE_KEY = 'decfast-intended-type'

export function consumeIntendedType(): string | null {
  try {
    const value = window.sessionStorage.getItem(INTENDED_TYPE_KEY)
    if (value) window.sessionStorage.removeItem(INTENDED_TYPE_KEY)
    return value
  } catch {
    return null
  }
}
