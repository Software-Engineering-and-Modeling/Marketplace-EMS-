import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { FILTER_KEYS } from './constants'

// Os filtros vivem na URL (?q=camisa&category=Moda): dá para compartilhar o link,
// o botão "voltar" funciona e a página mantém os filtros ao recarregar.
export function useProductFilters() {
  const [searchParams, setSearchParams] = useSearchParams()

  const filters = useMemo(() => {
    const entries = FILTER_KEYS.filter((key) => searchParams.get(key)).map((key) => [
      key,
      searchParams.get(key),
    ])
    return Object.fromEntries(entries)
  }, [searchParams])

  const setFilter = useCallback(
    (key, value) => {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous)
          if (value === '' || value == null) next.delete(key)
          else next.set(key, value)
          return next
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  const clearFilters = useCallback(() => setSearchParams({}, { replace: true }), [setSearchParams])

  return { filters, setFilter, clearFilters }
}
