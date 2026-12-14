export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Foca o primeiro campo com erro (campos identificados pelo atributo name)
export function focusFirstError(form, errors) {
  const first = Object.keys(errors)[0]
  if (first) form.elements.namedItem(first)?.focus()
}

// Aceita "74,90", "74.90" e "1.234,56"
export function parsePrice(text) {
  const clean = text.trim().replace(/\s|R\$/g, '')
  if (!clean) return NaN
  const normalized = clean.includes(',') ? clean.replace(/\./g, '').replace(',', '.') : clean
  return /^\d+(\.\d{1,2})?$/.test(normalized) ? Number(normalized) : NaN
}
