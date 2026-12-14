// Lê o payload do JWT (sem validar a assinatura: quem valida é o back).
// O back põe o id do usuário em "sub" e a validade em "exp" (segundos).
export function decodeJwt(token) {
  try {
    const payload = token.split('.')[1]
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
        .join(''),
    )
    return JSON.parse(json)
  } catch {
    return null
  }
}

export function isExpired(payload, now = Date.now()) {
  if (!payload?.exp) return true
  return payload.exp * 1000 <= now
}
