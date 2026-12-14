export const CATEGORIES = ['Casa', 'Eletrônicos', 'Esportes', 'Moda']

export const SORT_OPTIONS = [
  { value: '', label: 'Relevância' },
  { value: 'price-asc', label: 'Menor preço' },
  { value: 'price-desc', label: 'Maior preço' },
  { value: 'name', label: 'Nome (A-Z)' },
]

// Parâmetros de URL/API aceitos pelos filtros
export const FILTER_KEYS = ['q', 'category', 'minPrice', 'maxPrice', 'sort']
