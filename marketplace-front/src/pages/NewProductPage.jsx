import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import styles from '@/components/ui/Form.module.css'
import { RequireAuth } from '@/features/auth/components/RequireAuth'
import { useCreateProduct } from '@/features/products/hooks'
import { focusFirstError, parsePrice } from '@/lib/forms'
import { getErrorMessage } from '@/lib/http'

function validate({ name, price, stock }) {
  const errors = {}
  if (!name.trim()) errors.name = 'Informe o nome do produto.'
  const value = parsePrice(price)
  if (!(value > 0)) errors.price = 'Informe um preço maior que zero.'
  if (!/^\d+$/.test(stock.trim()) || Number(stock) < 1) {
    errors.stock = 'Informe um número inteiro de unidades, a partir de 1.'
  }
  return errors
}

function NewProductForm() {
  const navigate = useNavigate()
  const createProduct = useCreateProduct()
  const [values, setValues] = useState({ name: '', description: '', price: '', stock: '' })
  const [errors, setErrors] = useState({})

  const bind = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (event) => {
      setValues((prev) => ({ ...prev, [name]: event.target.value }))
      // o erro some assim que a pessoa mexe no campo; volta a ser checado no envio
      if (errors[name]) setErrors(({ [name]: _removed, ...rest }) => rest)
    },
  })

  function handleSubmit(event) {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length) {
      focusFirstError(event.currentTarget, found)
      return
    }

    createProduct.mutate(
      {
        name: values.name.trim(),
        description: values.description.trim(),
        price: parsePrice(values.price),
        stock: Number(values.stock),
      },
      {
        onSuccess: (product) =>
          navigate('/', {
            state: { flash: `Produto “${product.name}” publicado.`, highlightId: product.id },
          }),
      },
    )
  }

  const submitting = createProduct.isPending

  return (
    <section className={`${styles.page} ${styles.wide}`}>
      <h1 className={styles.title}>Anunciar produto</h1>
      <p className={styles.lead}>O anúncio fica visível para todos assim que for publicado.</p>

      <form className={styles.form} onSubmit={handleSubmit} noValidate data-testid="product-form">
        {createProduct.isError && (
          <p className={styles.alert} role="alert">
            {getErrorMessage(createProduct.error, 'Não foi possível publicar o produto.')}
          </p>
        )}
        <Field label="Nome do produto" maxLength={120} autoComplete="off" {...bind('name')} />
        <Field
          label="Descrição (opcional)"
          as="textarea"
          maxLength={1000}
          {...bind('description')}
        />
        <div className={styles.row}>
          <Field
            label="Preço (R$)"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0,00"
            {...bind('price')}
          />
          <Field
            label="Estoque"
            inputMode="numeric"
            autoComplete="off"
            placeholder="1"
            hint="Unidades disponíveis."
            {...bind('stock')}
          />
        </div>
        <Button
          type="submit"
          className={styles.submit}
          disabled={submitting}
          aria-busy={submitting}
        >
          {submitting ? 'Publicando…' : 'Publicar produto'}
        </Button>
      </form>

      <p className={styles.footer}>
        <Link to="/">Voltar para os produtos</Link>
      </p>
    </section>
  )
}

export function NewProductPage() {
  return (
    <RequireAuth>
      <NewProductForm />
    </RequireAuth>
  )
}
