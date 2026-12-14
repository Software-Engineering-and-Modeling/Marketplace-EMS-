const PRODUCTS = [
  { id: 1, name: 'Camiseta básica de algodão', price: 49.9, category: 'Moda' },
  { id: 2, name: 'Tênis de corrida Veloz', price: 289.9, category: 'Esportes' },
  { id: 3, name: 'Fone de ouvido Bluetooth', price: 159, category: 'Eletrônicos' },
  { id: 4, name: 'Jarra de vidro 1,5 L', price: 39.9, category: 'Casa' },
  { id: 5, name: 'Jaqueta corta-vento', price: 219.9, category: 'Moda' },
  { id: 6, name: 'Smartwatch Fit', price: 399, category: 'Eletrônicos' },
  { id: 7, name: 'Kit 4 canecas de cerâmica', price: 89.9, category: 'Casa' },
  { id: 8, name: 'Bola de futsal oficial', price: 79.9, category: 'Esportes' },
  { id: 9, name: 'Carregador portátil 10.000 mAh', price: 99.9, category: 'Eletrônicos' },
  { id: 10, name: 'Bermuda de treino', price: 59.9, category: 'Esportes' },
  { id: 11, name: 'Luminária de mesa LED', price: 74.9, category: 'Casa' },
  { id: 12, name: 'Calça jeans slim', price: 129.9, category: 'Moda' },
]

const normalize = (text) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

const SORTERS = {
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  name: (a, b) => a.name.localeCompare(b.name, 'pt-BR'),
}

// Mesma lógica que o back-end deve aplicar quando receber estes parâmetros
export function filterProducts(list, { q, category, minPrice, maxPrice, sort } = {}) {
  const term = q ? normalize(q) : ''
  const min = minPrice ? Number(minPrice) : null
  const max = maxPrice ? Number(maxPrice) : null

  const result = list.filter((product) => {
    if (term && !normalize(product.name).includes(term)) return false
    if (category && product.category !== category) return false
    if (min !== null && product.price < min) return false
    if (max !== null && product.price > max) return false
    return true
  })

  return SORTERS[sort] ? [...result].sort(SORTERS[sort]) : result
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export const mockProductsApi = {
  list: async (params = {}) => {
    await delay(250)
    return filterProducts(PRODUCTS, params)
  },
  getById: async (id) => {
    await delay(150)
    return PRODUCTS.find((product) => String(product.id) === String(id)) ?? null
  },
  create: async ({ name, description, price, stock }) => {
    await delay(300)
    const product = { id: PRODUCTS.length + 1, name, description, price, stock }
    PRODUCTS.push(product)
    return product
  },
}
