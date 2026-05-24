import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ErrorMessage } from '../components/app/ErrorMessage'
import { FormSection } from '../components/app/FormSection'
import { PageContainer } from '../components/app/PageContainer'
import { SuccessMessage } from '../components/app/SuccessMessage'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { changePasswordApi } from '../api/profileApi'

export function ChangePasswordPage() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      setSubmitting(true)
      setError('')
      setSuccess('')
      await changePasswordApi(form)
      setForm({ currentPassword: '', newPassword: '' })
      setSuccess('Senha alterada com sucesso.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PageContainer className="max-w-[640px]">
      <FormSection title="Alterar senha" description="Atualize sua senha mantendo a sessão atual protegida.">
        <ErrorMessage>{error}</ErrorMessage>
        <SuccessMessage>{success}</SuccessMessage>
        <form className="stack" onSubmit={handleSubmit}>
          <Input
            label="Senha atual"
            type="password"
            value={form.currentPassword}
            onChange={(event) => setForm((current) => ({ ...current, currentPassword: event.target.value }))}
          />
          <Input
            label="Nova senha"
            type="password"
            value={form.newPassword}
            onChange={(event) => setForm((current) => ({ ...current, newPassword: event.target.value }))}
          />
          <div className="button-row">
            <Button type="submit" loading={submitting}>
              Salvar
            </Button>
            <Link className="button secondary" to="/profile">
              Voltar para perfil
            </Link>
          </div>
        </form>
      </FormSection>
    </PageContainer>
  )
}
