import { useContext, useState } from 'react'
import { Link } from 'react-router-dom'
import { ErrorMessage } from '../components/app/ErrorMessage'
import { FormSection } from '../components/app/FormSection'
import { PageContainer } from '../components/app/PageContainer'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { AuthContext } from '../auth/auth-context'

export function LoginPage() {
  const { login } = useContext(AuthContext)
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      setSubmitting(true)
      setError('')
      await login(form.email, form.password)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PageContainer className="max-w-[640px]">
      <FormSection title="Entrar" description="Acesse sua conta para continuar no DevNest.">
        <ErrorMessage>{error}</ErrorMessage>
        <form className="stack" onSubmit={handleSubmit}>
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
          />
          <Input
            label="Senha"
            type="password"
            value={form.password}
            onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
          />
          <div className="button-row">
            <Button type="submit" loading={submitting}>
              Entrar
            </Button>
            <Link className="button secondary" to="/register">
              Criar conta
            </Link>
          </div>
        </form>
      </FormSection>
    </PageContainer>
  )
}
