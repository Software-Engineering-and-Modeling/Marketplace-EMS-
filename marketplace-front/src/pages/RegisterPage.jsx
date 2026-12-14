import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import styles from '@/components/ui/Form.module.css'
import { authApi } from '@/features/auth/api'
import { EMAIL_RE, focusFirstError } from '@/lib/forms'
import { getErrorMessage } from '@/lib/http'

const MIN_PASSWORD = 6

function validate({ nome, email, senha }) {
  const errors = {}
  if (!nome.trim()) errors.nome = 'Informe seu nome.'
  if (!EMAIL_RE.test(email.trim())) errors.email = 'Informe um e-mail válido.'
  if (senha.length < MIN_PASSWORD) {
    errors.senha = `A senha precisa ter pelo menos ${MIN_PASSWORD} caracteres.`
  }
  return errors
}

export function RegisterPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [values, setValues] = useState({ nome: '', email: '', senha: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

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

  async function handleSubmit(event) {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    setServerError('')
    if (Object.keys(found).length) {
      focusFirstError(event.currentTarget, found)
      return
    }

    setSubmitting(true)
    try {
      const user = await authApi.register({
        nome: values.nome.trim(),
        email: values.email.trim(),
        senha: values.senha,
      })
      // segue para o login com o e-mail pronto, mantendo a página de origem
      navigate('/login', {
        state: { email: user.email, registered: true, from: location.state?.from },
      })
    } catch (error) {
      setServerError(getErrorMessage(error, 'Não foi possível criar a conta.'))
      setSubmitting(false)
    }
  }

  return (
    <section className={styles.page}>
      <h1 className={styles.title}>Criar conta</h1>
      <p className={styles.lead}>Com uma conta você compra e anuncia produtos.</p>

      <form className={styles.form} onSubmit={handleSubmit} noValidate data-testid="register-form">
        {serverError && (
          <p className={styles.alert} role="alert">
            {serverError}
          </p>
        )}
        <Field label="Nome" autoComplete="name" {...bind('nome')} />
        <Field
          label="E-mail"
          type="email"
          autoComplete="email"
          spellCheck={false}
          {...bind('email')}
        />
        <Field
          label="Senha"
          type="password"
          autoComplete="new-password"
          hint={`Mínimo de ${MIN_PASSWORD} caracteres.`}
          {...bind('senha')}
        />
        <Button
          type="submit"
          className={styles.submit}
          disabled={submitting}
          aria-busy={submitting}
        >
          {submitting ? 'Criando conta…' : 'Criar conta'}
        </Button>
      </form>

      <p className={styles.footer}>
        Já tem conta?{' '}
        <Link to="/login" state={location.state}>
          Entrar
        </Link>
      </p>
    </section>
  )
}
