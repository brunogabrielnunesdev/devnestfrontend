import { useContext, useState } from 'react'
import { Link } from 'react-router-dom'
import { ErrorMessage } from '../components/app/ErrorMessage'
import { FormSection } from '../components/app/FormSection'
import { PageContainer } from '../components/app/PageContainer'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { AuthContext } from '../auth/auth-context'

export function RegisterPage() {
  const { register } = useContext(AuthContext)
  const [form, setForm] = useState({ email: '', password: '', displayName: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      setSubmitting(true)
      setError('')
      await register(form.email, form.password, form.displayName)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PageContainer className="max-w-[640px]">
      <FormSection title="Criar conta" description="Cadastre-se para acessar cursos e trilhas de aprendizado.">
        <ErrorMessage>{error}</ErrorMessage>
        <form className="stack" onSubmit={handleSubmit}>
          <Input
            label="Nome de exibição"
            type="text"
            value={form.displayName}
            onChange={(event) => setForm((current) => ({ ...current, displayName: event.target.value }))}
          />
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
              Criar conta
            </Button>
            <Link className="button secondary" to="/login">
              Voltar
            </Link>
          </div>
        </form>
      </FormSection>
    </PageContainer>
  )
}
