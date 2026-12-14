import { filterProducts } from './mock'

const list = [
  { id: 1, name: 'Camiseta básica', price: 50, category: 'Moda' },
  { id: 2, name: 'Tênis', price: 300, category: 'Esportes' },
  { id: 3, name: 'Calça jeans', price: 130, category: 'Moda' },
]

describe('filterProducts', () => {
  it('busca ignorando acentos e maiúsculas', () => {
    expect(filterProducts(list, { q: 'CALCA' }).map((p) => p.id)).toEqual([3])
  })

  it('filtra por categoria e faixa de preço', () => {
    const result = filterProducts(list, { category: 'Moda', minPrice: '100', maxPrice: '200' })
    expect(result.map((p) => p.id)).toEqual([3])
  })

  it('ordena por menor e maior preço', () => {
    expect(filterProducts(list, { sort: 'price-asc' }).map((p) => p.id)).toEqual([1, 3, 2])
    expect(filterProducts(list, { sort: 'price-desc' }).map((p) => p.id)).toEqual([2, 3, 1])
  })

  it('sem filtros devolve tudo', () => {
    expect(filterProducts(list)).toHaveLength(3)
  })
})
