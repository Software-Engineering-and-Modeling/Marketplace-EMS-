import { decodeJwt, isExpired } from './jwt'

const STORAGE_KEY = 'marketplace:auth'

// Sessão = { token, user: { id, nome, email } }. Token expirado conta como deslogado.
export function loadSession() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (!saved?.token || !saved?.user || isExpired(decodeJwt(saved.token))) return null
    return saved
  } catch {
    return null
  }
}

export function saveSession(session) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
  } catch {
    // armazenamento indisponível: a sessão vale só até recarregar a página
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // nada a limpar
  }
}
