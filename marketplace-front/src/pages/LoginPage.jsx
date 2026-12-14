import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import styles from '@/components/ui/Form.module.css'
import { authApi } from '@/features/auth/api'
import { useAuth } from '@/features/auth/useAuth'
import { EMAIL_RE, focusFirstError } from '@/lib/forms'
import { getErrorMessage } from '@/lib/http'

function validate({ email, senha }) {
  const errors = {}
  if (!EMAIL_RE.test(email.trim())) errors.email = 'Informe um e-mail válido.'
  if (!senha) errors.senha = 'Informe a senha.'
  return errors
}

// Para onde voltar depois de entrar (a página que pediu login), sem voltar ao próprio login
function destinationFrom(state) {
  const from = state?.from
  if (!from?.pathname || ['/login', '/cadastro'].includes(from.pathname)) return '/'
  return `${from.pathname}${from.search ?? ''}`
}

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { signIn, isAuthenticated, expired } = useAuth()
  const [values, setValues] = useState({ email: location.state?.email ?? '', senha: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const destination = destinationFrom(location.state)

  if (isAuthenticated && !submitting) return <Navigate to={destination} replace />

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
      const session = await authApi.login({ email: values.email.trim(), senha: values.senha })
      signIn(session)
      navigate(destination, { replace: true })
    } catch (error) {
      setServerError(getErrorMessage(error, 'Não foi possível entrar.'))
      setSubmitting(false)
    }
  }

  return (
    <section className={styles.page}>
      <h1 className={styles.title}>Entrar</h1>
      <p className={styles.lead}>Use o e-mail e a senha da sua conta.</p>

      <form className={styles.form} onSubmit={handleSubmit} noValidate data-testid="login-form">
        {location.state?.registered && !serverError && (
          <p className={styles.notice} role="status">
            Conta criada. Agora é só entrar com sua senha.
          </p>
        )}
        {expired && !location.state?.registered && !serverError && (
          <p className={styles.notice} role="status">
            Sua sessão expirou. Entre novamente para continuar.
          </p>
        )}
        {serverError && (
          <p className={styles.alert} role="alert">
            {serverError}
          </p>
        )}
        <Field
          label="E-mail"
          type="email"
          autoComplete="email"
          spellCheck={false}
          {...bind('email')}
        />
        <Field label="Senha" type="password" autoComplete="current-password" {...bind('senha')} />
        <Button
          type="submit"
          className={styles.submit}
          disabled={submitting}
          aria-busy={submitting}
        >
          {submitting ? 'Entrando…' : 'Entrar'}
        </Button>
      </form>

      <p className={styles.footer}>
        Ainda não tem conta?{' '}
        <Link to="/cadastro" state={{ from: location.state?.from }}>
          Criar conta
        </Link>
      </p>
    </section>
  )
}
