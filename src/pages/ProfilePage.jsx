import { useContext, useEffect, useState } from 'react'
import { ExternalLink, MapPin, ShieldCheck, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ErrorMessage } from '../components/app/ErrorMessage'
import { PageContainer } from '../components/app/PageContainer'
import { PageHeader } from '../components/app/PageHeader'
import { SectionCard } from '../components/app/SectionCard'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { AuthContext } from '../auth/auth-context'
import { formatDate } from '../utils/formatDate'

function getRoleLabel(role) {
  if (role === 'STUDENT') return 'Aluno'
  if (role === 'TEACHER') return 'Professor'
  if (role === 'ADMIN') return 'Administrador'
  return role || '-'
}

function ProfileLink({ href, children }) {
  if (!href) return <span>-</span>

  return (
    <a href={href} target="_blank" rel="noreferrer" className="text-[var(--accent)] underline-offset-4 hover:underline">
      {children || href}
    </a>
  )
}

export function ProfilePage() {
  const { loading: authLoading, profile, profileLoading, refreshProfile } = useContext(AuthContext)
  const [error, setError] = useState('')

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
          setError(requestError.message || 'Não foi possível carregar seu perfil.')
        }
      }
    }

    ensureProfile()

    return () => {
      active = false
    }
  }, [authLoading, profile, profileLoading, refreshProfile])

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
        <ErrorMessage>{error || 'Não foi possível carregar seu perfil.'}</ErrorMessage>
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      <PageHeader
        title="Perfil"
        description="Veja os dados atuais da sua conta no DevNest."
        actions={(
          <>
            <Link to="/profile/edit">
              <Button>Editar perfil</Button>
            </Link>
            <Link to="/profile/password">
              <Button variant="outline" tone="white">Alterar senha</Button>
            </Link>
          </>
        )}
      />

      <SectionCard
        title="Perfil atual"
        description="Seus dados de conta, presença pública e links profissionais."
      >
        <div className="grid gap-6 lg:grid-cols-[160px_minmax(0,1fr)]">
          <div>
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={`Avatar de ${profile.displayName || profile.email || 'usuario'}`}
                className="aspect-square w-32 rounded-[24px] border border-[rgba(96,165,250,0.18)] object-cover shadow-[var(--shadow-panel)]"
              />
            ) : (
              <div className="flex aspect-square w-32 items-center justify-center rounded-[24px] border border-[rgba(96,165,250,0.18)] bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.18),rgba(255,255,255,0.04))] text-3xl font-semibold text-[var(--text-strong)] shadow-[var(--shadow-panel)]">
                {(profile.displayName || profile.email || '?').slice(0, 1).toUpperCase()}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <div className="rounded-[var(--radius-md)] border border-[rgba(96,165,250,0.16)] bg-[rgba(59,130,246,0.08)] px-4 py-4">
                <p className="text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]">Nome de exibição</p>
                <p className="mt-3 text-sm font-medium text-[var(--text-strong)]">{profile.displayName || '-'}</p>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.03)] px-4 py-4">
                <p className="text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]">Nome completo</p>
                <p className="mt-3 text-sm font-medium text-[var(--text-strong)]">{profile.fullName || '-'}</p>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.03)] px-4 py-4">
                <p className="text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]">Email</p>
                <p className="mt-3 text-sm font-medium text-[var(--text-strong)]">{profile.email || '-'}</p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.03)] px-4 py-4">
                <div className="flex items-center gap-2 text-[var(--text-soft)]">
                  <UserRound className="h-4 w-4" />
                  <span className="text-xs uppercase tracking-[0.22em]">Perfil</span>
                </div>
                <div className="mt-3">
                  <Badge tone="blue">{getRoleLabel(profile.role)}</Badge>
                </div>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.03)] px-4 py-4">
                <div className="flex items-center gap-2 text-[var(--text-soft)]">
                  <ShieldCheck className="h-4 w-4" />
                  <span className="text-xs uppercase tracking-[0.22em]">Status</span>
                </div>
                <div className="mt-3">
                  <Badge tone="green">{profile.status || '-'}</Badge>
                </div>
              </div>
            </div>

            <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.025)] px-4 py-4">
              <p className="text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]">Bio</p>
              <p className="mt-3 text-sm leading-7 text-[var(--text-soft)]">{profile.bio || 'Sem bio cadastrada.'}</p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.03)] px-4 py-4">
                <p className="text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]">GitHub</p>
                <div className="mt-3 inline-flex items-center gap-2 text-sm text-[var(--color-brand-200)]">
                  <ProfileLink href={profile.githubUrl}>Abrir GitHub</ProfileLink>
                  {profile.githubUrl ? <ExternalLink className="h-4 w-4" /> : null}
                </div>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.03)] px-4 py-4">
                <p className="text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]">LinkedIn</p>
                <div className="mt-3 inline-flex items-center gap-2 text-sm text-[var(--color-brand-200)]">
                  <ProfileLink href={profile.linkedinUrl}>Abrir LinkedIn</ProfileLink>
                  {profile.linkedinUrl ? <ExternalLink className="h-4 w-4" /> : null}
                </div>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.03)] px-4 py-4">
                <p className="text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]">Portfólio</p>
                <div className="mt-3 inline-flex items-center gap-2 text-sm text-[var(--color-brand-200)]">
                  <ProfileLink href={profile.portfolioUrl}>Abrir portfólio</ProfileLink>
                  {profile.portfolioUrl ? <ExternalLink className="h-4 w-4" /> : null}
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.03)] px-4 py-4">
                <div className="flex items-center gap-2 text-[var(--text-soft)]">
                  <MapPin className="h-4 w-4" />
                  <span className="text-xs uppercase tracking-[0.22em]">Localização</span>
                </div>
                <p className="mt-3 text-sm text-[var(--text-strong)]">{profile.location || '-'}</p>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.03)] px-4 py-4">
                <p className="text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]">Criado em</p>
                <p className="mt-3 text-sm text-[var(--text-strong)]">{formatDate(profile.createdAt)}</p>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.03)] px-4 py-4">
                <p className="text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]">Atualizado em</p>
                <p className="mt-3 text-sm text-[var(--text-strong)]">{formatDate(profile.updatedAt)}</p>
              </div>
            </div>
          </div>
        </div>
      </SectionCard>
    </PageContainer>
  )
}
