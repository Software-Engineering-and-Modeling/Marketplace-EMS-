import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { env } from '@/config/env'
import { useAuth } from '@/features/auth/useAuth'
import { useCart } from '@/features/cart/useCart'
import { ProductCard } from '@/features/products/components/ProductCard'
import { CATEGORIES } from '@/features/products/constants'
import { ProductFilters } from '@/features/products/components/ProductFilters'
import { useProducts } from '@/features/products/hooks'
import { useProductFilters } from '@/features/products/useProductFilters'
import styles from './HomePage.module.css'

export function HomePage() {
  const { filters, setFilter, clearFilters } = useProductFilters()
  const { data, isPending, isError, refetch } = useProducts(filters)
  const { addItem } = useCart()
  const { user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  // aviso vindo de outra tela (ex.: "Produto publicado") e o card a destacar
  const [flash] = useState(location.state?.flash ?? '')
  const [highlightId] = useState(location.state?.highlightId)

  // tira o aviso do histórico: ao recarregar a página ele não reaparece
  useEffect(() => {
    if (location.state?.flash) {
      navigate({ pathname: location.pathname, search: location.search }, { replace: true })
    }
  }, [location, navigate])

  // aceita tanto [..] quanto { items: [..] } vindo da API
  const products = Array.isArray(data) ? data : (data?.items ?? [])

  return (
    <section>
      <h1>Produtos</h1>
      {flash && (
        <p className={styles.flash} role="status" data-testid="flash">
          {flash}
        </p>
      )}
      <ProductFilters
        filters={filters}
        onChange={setFilter}
        onClear={clearFilters}
        // o back ainda não tem categorias: os chips só aparecem no modo mock
        categories={env.useMock ? CATEGORIES : []}
      />

      {isPending && <p>Carregando produtos…</p>}

      {isError && (
        <div role="alert">
          <p>Não foi possível carregar os produtos.</p>
          <Button variant="secondary" onClick={() => refetch()}>
            Tentar novamente
          </Button>
        </div>
      )}

      {!isPending && !isError && products.length === 0 && (
        <div>
          <p>Nenhum produto encontrado com esses filtros.</p>
          <Button variant="secondary" onClick={clearFilters}>
            Limpar filtros
          </Button>
        </div>
      )}

      {products.length > 0 && (
        <>
          <p className={styles.count} aria-live="polite">
            {products.length} {products.length === 1 ? 'produto' : 'produtos'}
          </p>
          <ul className={styles.grid}>
            {products.map((product) => (
              <li key={product.id}>
                <ProductCard
                  product={product}
                  onAdd={addItem}
                  isOwn={user != null && String(product.sellerId) === String(user.id)}
                  highlighted={highlightId != null && product.id === highlightId}
                />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
