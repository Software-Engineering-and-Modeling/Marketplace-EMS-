import { useCallback, useEffect, useMemo, useState } from 'react'
import { configureAuth } from '@/lib/http'
import { AuthContext } from './AuthContext'
import { decodeJwt } from './jwt'
import { clearSession, loadSession, saveSession } from './session'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession)
  // "expired" faz a tela de login explicar por que o usuário saiu
  const [expired, setExpired] = useState(false)

  const signIn = useCallback((next) => {
    saveSession(next)
    setExpired(false)
    setSession(next)
  }, [])

  const signOut = useCallback(({ expired: wasExpired = false } = {}) => {
    clearSession()
    setExpired(wasExpired)
    setSession(null)
  }, [])

  // O cliente HTTP pega o token daqui e avisa quando o back responde 401:
  // a sessão cai e as rotas protegidas (RequireAuth) mandam para o login.
  useEffect(() => {
    configureAuth({
      // lê do armazenamento: token vencido já volta como null
      getToken: () => loadSession()?.token ?? null,
      onUnauthorized: () => signOut({ expired: true }),
    })
  }, [signOut])

  // Desloga sozinho quando o token vence (o back emite tokens de 1 hora)
  useEffect(() => {
    const exp = decodeJwt(session?.token)?.exp
    if (!exp) return undefined
    const timer = setTimeout(() => signOut({ expired: true }), Math.max(exp * 1000 - Date.now(), 0))
    return () => clearTimeout(timer)
  }, [session, signOut])

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      isAuthenticated: Boolean(session),
      expired,
      signIn,
      signOut,
    }),
    [session, expired, signIn, signOut],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
