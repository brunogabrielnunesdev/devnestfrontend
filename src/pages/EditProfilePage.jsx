import { useContext, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ErrorMessage } from '../components/app/ErrorMessage'
import { FormSection } from '../components/app/FormSection'
import { PageContainer } from '../components/app/PageContainer'
import { PageHeader } from '../components/app/PageHeader'
import { SuccessMessage } from '../components/app/SuccessMessage'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Textarea } from '../components/ui/Textarea'
import { updateProfileApi } from '../api/profileApi'
import { AuthContext } from '../auth/auth-context'

function getEditProfileErrorMessage(status, fallbackMessage) {
  if (status === 401) return 'Sessao expirada. Faca login novamente.'
  if (status === 403) return 'Acesso negado.'
  if (status === 404) return 'Perfil nao encontrado.'
  if (status >= 500) return 'Erro interno ao atualizar o perfil. Tente novamente em instantes.'
  return fallbackMessage || 'Nao foi possivel atualizar o perfil.'
}

export function EditProfilePage() {
  const navigate = useNavigate()
  const { loading: authLoading, profile, profileLoading, refreshProfile } = useContext(AuthContext)
  const [form, setForm] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const profileForm = useMemo(() => ({
    displayName: profile?.displayName ?? '',
    fullName: profile?.fullName ?? '',
    bio: profile?.bio ?? '',
    avatarUrl: profile?.avatarUrl ?? '',
    githubUrl: profile?.githubUrl ?? '',
    linkedinUrl: profile?.linkedinUrl ?? '',
    portfolioUrl: profile?.portfolioUrl ?? '',
    location: profile?.location ?? '',
  }), [profile])

  const currentForm = form ?? profileForm

  useEffect(() => {
    let active = true

    async function ensureProfile() {
      if (authLoading || profileLoading || profile) {
        return
      }

      try {
        setError('')
        await refreshProfile()
      } catch (requestError) {
        if (active) {
          setError(getEditProfileErrorMessage(requestError.status, requestError.message))
        }
      }
    }

    ensureProfile()

    return () => {
      active = false
    }
  }, [authLoading, profile, profileLoading, refreshProfile])

  function updateFormField(field, value) {
    setForm((current) => ({
      ...(current ?? profileForm),
      [field]: value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      setSubmitting(true)
      setError('')
      setSuccess('')
      await updateProfileApi(currentForm)
      await refreshProfile()
      setSuccess('Perfil atualizado com sucesso')
      navigate('/profile', { replace: true })
    } catch (requestError) {
      setError(getEditProfileErrorMessage(requestError.status, requestError.message))
    } finally {
      setSubmitting(false)
    }
  }

  if (authLoading || profileLoading) {
    return (
      <PageContainer>
        <div className="panel">Carregando perfil...</div>
      </PageContainer>
    )
  }

  if (!profile) {
    return (
      <PageContainer>
        <ErrorMessage>{error || 'Nao foi possivel carregar seu perfil.'}</ErrorMessage>
        <Link className="button secondary" to="/profile">
          Voltar para perfil
        </Link>
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      <PageHeader
        title="Editar perfil"
        description="Atualize suas informacoes publicas e links principais."
      />

      <FormSection title="Dados do perfil">
        <ErrorMessage>{error}</ErrorMessage>
        <SuccessMessage>{success}</SuccessMessage>
        <form className="stack" onSubmit={handleSubmit}>
          <Input label="Nome de exibicao" value={currentForm.displayName} onChange={(event) => updateFormField('displayName', event.target.value)} />
          <Input label="Nome completo" value={currentForm.fullName} onChange={(event) => updateFormField('fullName', event.target.value)} />
          <Textarea label="Bio" value={currentForm.bio} onChange={(event) => updateFormField('bio', event.target.value)} />
          <Input label="URL do avatar" value={currentForm.avatarUrl} onChange={(event) => updateFormField('avatarUrl', event.target.value)} />
          <Input label="URL do GitHub" value={currentForm.githubUrl} onChange={(event) => updateFormField('githubUrl', event.target.value)} />
          <Input label="URL do LinkedIn" value={currentForm.linkedinUrl} onChange={(event) => updateFormField('linkedinUrl', event.target.value)} />
          <Input label="URL do portfolio" value={currentForm.portfolioUrl} onChange={(event) => updateFormField('portfolioUrl', event.target.value)} />
          <Input label="Localizacao" value={currentForm.location} onChange={(event) => updateFormField('location', event.target.value)} />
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
