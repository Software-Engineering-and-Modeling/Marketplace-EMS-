import { env } from '@/config/env'

export class HttpError extends Error {
  constructor(status, body) {
    super(body?.mensagem || `HTTP ${status}`)
    this.status = status
    this.body = body
  }
}

// A sessão (features/auth) se registra aqui: o cliente HTTP não conhece o login,
// só sabe pedir o token e avisar quando o back recusou o token (401).
let auth = { getToken: () => null, onUnauthorized: () => {} }

export function configureAuth(next) {
  auth = { ...auth, ...next }
}

// auth: true -> rota protegida: manda Authorization: Bearer e trata 401 como sessão expirada
async function request(path, { body, headers, auth: needsAuth = false, ...options } = {}) {
  const token = needsAuth ? auth.getToken() : null
  const response = await fetch(`${env.apiUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  const data = response.status === 204 ? null : await response.json().catch(() => null)
  if (!response.ok) {
    if (needsAuth && response.status === 401) auth.onUnauthorized()
    throw new HttpError(response.status, data)
  }
  return data
}

export const http = {
  get: (path, options) => request(path, { ...options, method: 'GET' }),
  post: (path, body, options) => request(path, { ...options, method: 'POST', body }),
  put: (path, body, options) => request(path, { ...options, method: 'PUT', body }),
  patch: (path, body, options) => request(path, { ...options, method: 'PATCH', body }),
  delete: (path, options) => request(path, { ...options, method: 'DELETE' }),
}

// Texto para mostrar ao usuário: a mensagem do ErroResponse do back
// ({ status, mensagem, timestamp }) ou uma explicação genérica.
export function getErrorMessage(error, fallback = 'Algo deu errado. Tente novamente.') {
  if (error instanceof HttpError) return error.body?.mensagem || fallback
  if (error instanceof TypeError) {
    return 'Não foi possível falar com o servidor. Confira se o back-end está no ar.'
  }
  return error?.message || fallback
}
