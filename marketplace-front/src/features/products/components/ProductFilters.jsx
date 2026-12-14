import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { CATEGORIES, SORT_OPTIONS } from '../constants'
import styles from './ProductFilters.module.css'

function commitOnEnter(event) {
  if (event.key === 'Enter') event.currentTarget.blur()
}

export function ProductFilters({ filters, onChange, onClear, categories = CATEGORIES }) {
  const [query, setQuery] = useState(filters.q ?? '')
  const hasFilters = Object.keys(filters).length > 0

  // espera 300 ms sem digitar antes de atualizar a URL (evita uma busca por tecla)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.trim() !== (filters.q ?? '')) onChange('q', query.trim())
    }, 300)
    return () => clearTimeout(timer)
  }, [query, filters.q, onChange])

  function handleClear() {
    setQuery('')
    onClear()
  }

  return (
    <form className={styles.filters} role="search" onSubmit={(event) => event.preventDefault()}>
      <input
        type="search"
        className={styles.search}
        placeholder="Buscar produtos"
        aria-label="Buscar produtos"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />

      {categories.length > 0 && (
        <div className={styles.chips} role="group" aria-label="Categoria">
          <button
            type="button"
            className={`${styles.chip} ${filters.category ? '' : styles.active}`}
            aria-pressed={!filters.category}
            onClick={() => onChange('category', '')}
          >
            Todas
          </button>
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={`${styles.chip} ${filters.category === category ? styles.active : ''}`}
              aria-pressed={filters.category === category}
              onClick={() => onChange('category', category)}
            >
              {category}
            </button>
          ))}
        </div>
      )}

      <div className={styles.row}>
        <label className={styles.field}>
          Preço mínimo (R$)
          <input
            key={`min-${filters.minPrice ?? ''}`}
            type="number"
            min="0"
            inputMode="decimal"
            defaultValue={filters.minPrice ?? ''}
            onBlur={(event) => onChange('minPrice', event.target.value)}
            onKeyDown={commitOnEnter}
          />
        </label>
        <label className={styles.field}>
          Preço máximo (R$)
          <input
            key={`max-${filters.maxPrice ?? ''}`}
            type="number"
            min="0"
            inputMode="decimal"
            defaultValue={filters.maxPrice ?? ''}
            onBlur={(event) => onChange('maxPrice', event.target.value)}
            onKeyDown={commitOnEnter}
          />
        </label>
        <label className={styles.field}>
          Ordenar por
          <select
            value={filters.sort ?? ''}
            onChange={(event) => onChange('sort', event.target.value)}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        {hasFilters && (
          <Button type="button" variant="secondary" onClick={handleClear}>
            Limpar filtros
          </Button>
        )}
      </div>
    </form>
  )
}
