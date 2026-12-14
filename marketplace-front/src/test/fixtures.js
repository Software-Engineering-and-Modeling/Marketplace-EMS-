// Token com payload legível (assinatura falsa: o front só lê, quem valida é o back)
export function fakeToken(payload) {
  const encode = (obj) =>
    btoa(JSON.stringify(obj)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')
  return `${encode({ alg: 'HS256' })}.${encode(payload)}.assinatura`
}

export const loggedSession = (overrides = {}) => ({
  token: fakeToken({ sub: '7', exp: Math.floor(Date.now() / 1000) + 3600 }),
  user: { id: 7, nome: 'Ana Souza', email: 'ana@exemplo.com' },
  ...overrides,
})
