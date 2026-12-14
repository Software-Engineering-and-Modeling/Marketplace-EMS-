import { env } from '@/config/env'
import { http } from '@/lib/http'
import { decodeJwt } from './jwt'
import { mockAuthApi } from './mock'

export const realAuthApi = {
  // POST /usuarios { nome, email, senha } -> { id, nome, email }
  register: (input) => http.post('/usuarios', input),

  // POST /auth/login -> { token, tipo, expiraEmSegundos }. O id do usuário é o "sub"
  // do JWT; nome e e-mail vêm de GET /usuarios/{id} (rota protegida, só a própria conta).
  login: async ({ email, senha }) => {
    const { token } = await http.post('/auth/login', { email, senha })
    const id = decodeJwt(token)?.sub
    const user = await http.get(`/usuarios/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    return { token, user: { id: user.id, nome: user.nome, email: user.email } }
  },
}

export const authApi = env.useMock ? mockAuthApi : realAuthApi
