import { fakeToken } from '@/test/fixtures'
import { decodeJwt, isExpired } from './jwt'

describe('decodeJwt', () => {
  it('lê o payload do token (sub = id do usuário no back)', () => {
    expect(decodeJwt(fakeToken({ sub: '42', exp: 100 }))).toEqual({ sub: '42', exp: 100 })
  })

  it('devolve null para token malformado', () => {
    expect(decodeJwt('nao-e-jwt')).toBeNull()
    expect(decodeJwt(undefined)).toBeNull()
  })
})

describe('isExpired', () => {
  it('compara exp (segundos) com o horário atual', () => {
    const now = 1_000_000_000_000
    expect(isExpired({ exp: now / 1000 - 1 }, now)).toBe(true)
    expect(isExpired({ exp: now / 1000 + 60 }, now)).toBe(false)
  })

  it('trata payload ausente como expirado', () => {
    expect(isExpired(null)).toBe(true)
  })
})
