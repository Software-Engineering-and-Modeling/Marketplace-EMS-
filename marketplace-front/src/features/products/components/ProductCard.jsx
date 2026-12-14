import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import styles from './ProductCard.module.css'

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

// onAdd é opcional: sem ele o card só exibe o produto (ex.: nos testes).
// isOwn: o produto é do usuário logado (o back não deixa o vendedor comprar o próprio produto).
export function ProductCard({ product, onAdd, isOwn = false, highlighted = false }) {
  const [added, setAdded] = useState(false)
  const outOfStock = product.stock === 0

  function handleAdd() {
    onAdd(product)
    setAdded(true)
    setTimeout(() => setAdded(false), 1200)
  }

  return (
    <article
      className={`${styles.card} ${highlighted ? styles.highlighted : ''}`}
      data-testid={`product-card-${product.id}`}
    >
      {product.category && <span className={styles.category}>{product.category}</span>}
      <h3 className={styles.name}>{product.name}</h3>
      {product.description && <p className={styles.description}>{product.description}</p>}
      <p className={styles.price}>{currency.format(product.price)}</p>
      {(product.sellerName || product.stock != null) && (
        <p className={styles.meta}>
          {product.stock != null && (outOfStock ? 'Esgotado' : `${product.stock} em estoque`)}
          {product.sellerName && <span>Vendido por {isOwn ? 'você' : product.sellerName}</span>}
        </p>
      )}
      {onAdd && (
        <div className={styles.footer}>
          {isOwn ? (
            <p className={styles.own}>Seu anúncio</p>
          ) : (
            <Button
              onClick={handleAdd}
              disabled={outOfStock}
              aria-label={`Adicionar ${product.name} ao carrinho`}
            >
              {outOfStock ? 'Esgotado' : added ? 'Adicionado ✓' : 'Adicionar ao carrinho'}
            </Button>
          )}
        </div>
      )}
    </article>
  )
}
