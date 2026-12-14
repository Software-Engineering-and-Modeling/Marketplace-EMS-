import { HttpError } from '@/lib/http'

// Modo demonstração (VITE_USE_MOCK=true): usuários só em memória.
const users = []
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const encode = (obj) =>
  btoa(JSON.stringify(obj)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')

export const mockAuthApi = {
  register: async ({ nome, email, senha }) => {
    await delay(300)
    if (users.some((user) => user.email === email)) {
      throw new HttpError(409, { status: 409, mensagem: `Email já cadastrado: ${email}` })
    }
    const user = { id: users.length + 100, nome, email, senha }
    users.push(user)
    return { id: user.id, nome, email }
  },
  login: async ({ email, senha }) => {
    await delay(300)
    const user = users.find((u) => u.email === email && u.senha === senha)
    if (!user) throw new HttpError(401, { status: 401, mensagem: 'Email ou senha inválidos' })
    const exp = Math.floor(Date.now() / 1000) + 3600
    const token = `${encode({ alg: 'none' })}.${encode({ sub: String(user.id), exp })}.mock`
    return { token, user: { id: user.id, nome: user.nome, email: user.email } }
  },
}
