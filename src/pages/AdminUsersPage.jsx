import { useContext, useEffect, useMemo, useState } from 'react'
import { Crown, ShieldCheck, UserRound, WandSparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getAdminUsersApi, updateAdminUserRoleApi } from '../api/adminUserApi'
import { AuthContext } from '../auth/auth-context'
import { EmptyState } from '../components/app/EmptyState'
import { ErrorMessage } from '../components/app/ErrorMessage'
import { PageContainer } from '../components/app/PageContainer'
import { PageHeader } from '../components/app/PageHeader'
import { StatCard } from '../components/app/StatCard'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { formatDate } from '../utils/formatDate'

const AVAILABLE_ROLES = ['STUDENT', 'TEACHER', 'ADMIN']

function getAdminUsersErrorMessage(status, fallbackMessage) {
  if (status === 403) return 'Acesso negado.'
  if (status === 401) return 'Sessão expirada. Faça login novamente.'
  return fallbackMessage || 'Não foi possível carregar os usuários.'
}

function getRoleTone(role) {
  if (role === 'ADMIN') return 'destructive'
  if (role === 'TEACHER') return 'blue'
  return 'green'
}

function getStatusTone(status) {
  if (status === 'ACTIVE') return 'green'
  if (status === 'BLOCKED') return 'destructive'
  return 'default'
}

export function AdminUsersPage() {
  const { isAdmin, profileLoading, profile } = useContext(AuthContext)
  const [response, setResponse] = useState({ content: [], page: 0, size: 10, totalElements: 0, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  useEffect(() => {
    let active = true

    async function loadUsers() {
      if (profileLoading) return

      if (!isAdmin) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError('')
        const result = await getAdminUsersApi({ page: 0, size: 20 })
        if (active) {
          setResponse(result)
        }
      } catch (requestError) {
        if (active) {
          setResponse({ content: [], page: 0, size: 10, totalElements: 0, totalPages: 0 })
          setError(getAdminUsersErrorMessage(requestError.status, requestError.message))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadUsers()

    return () => {
      active = false
    }
  }, [isAdmin, profileLoading])

  const currentUserId = useMemo(() => profile?.userId ?? null, [profile])

  async function handleRoleChange(userId, role) {
    try {
      setUpdatingId(userId)
      setError('')
      const updatedUser = await updateAdminUserRoleApi(userId, role)
      setResponse((current) => ({
        ...current,
        content: current.content.map((item) => (item.id === userId ? updatedUser : item)),
      }))
    } catch (requestError) {
      setError(getAdminUsersErrorMessage(requestError.status, requestError.message))
    } finally {
      setUpdatingId(null)
    }
  }

  if (profileLoading || loading) {
    return (
      <PageContainer>
        <div className="panel">Carregando usuários...</div>
      </PageContainer>
    )
  }

  if (!isAdmin) {
    return (
      <PageContainer>
        <div className="panel stack">
          <div className="message error">Você não possui acesso à administração de usuários.</div>
          <Link className="button secondary" to="/profile">
            Voltar para o perfil
          </Link>
        </div>
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      <PageHeader
        title="Usuários"
        description="Altere papéis e acompanhe os dados principais das contas cadastradas."
      />

      <ErrorMessage>{error}</ErrorMessage>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          label="Usuários"
          value={response.totalElements}
          icon={UserRound}
          helper="Base total recebida pelo fluxo administrativo."
        />
        <StatCard
          label="Administradores"
          value={response.content.filter((item) => item.role === 'ADMIN').length}
          icon={Crown}
          tone="destructive"
          helper="Contas com maior nível de permissão."
        />
        <StatCard
          label="Ativos"
          value={response.content.filter((item) => item.status === 'ACTIVE').length}
          icon={ShieldCheck}
          tone="green"
          helper="Usuários em condição normal de acesso."
        />
      </div>

      <div className="panel stack">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-[var(--text-muted)]">Moderação</p>
            <h2 className="mt-2 text-xl font-semibold tracking-[-0.03em] text-[var(--text-strong)]">
              Total de usuários: {response.totalElements}
            </h2>
          </div>
          <div className="hidden rounded-[18px] border border-[rgba(96,165,250,0.16)] bg-[rgba(59,130,246,0.08)] p-3 text-[var(--color-brand-200)] md:block">
            <WandSparkles className="h-5 w-5" />
          </div>
        </div>

        {response.totalElements > 0 && !response.content.length ? (
          <ErrorMessage>
            A API informou usuários cadastrados, mas não enviou os registros desta página. Isso indica uma inconsistência entre total e conteúdo retornado.
          </ErrorMessage>
        ) : null}

        {response.content.length ? (
          <div className="grid gap-4 xl:grid-cols-2">
            {response.content.map((user) => {
              const isCurrentUser = currentUserId === user.id
              const displayName = user.displayName || user.fullName || 'Sem nome cadastrado'

              return (
                <Card
                  key={user.id}
                  interactive
                  variant={isCurrentUser ? 'primary' : 'secondary'}
                  className={isCurrentUser ? 'border-[rgba(96,165,250,0.22)]' : ''}
                >
                  <CardHeader className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone={getRoleTone(user.role)}>{user.role}</Badge>
                          <Badge tone={getStatusTone(user.status)}>{user.status || 'SEM STATUS'}</Badge>
                          {isCurrentUser ? <Badge tone="blue">Sua conta</Badge> : null}
                        </div>
                        <div>
                          <CardTitle className="text-lg">{displayName}</CardTitle>
                          <p className="mt-2 text-sm text-[var(--text-soft)]">{user.email}</p>
                        </div>
                      </div>
                      <div className="flex h-12 w-12 items-center justify-center rounded-[18px] border border-[rgba(96,165,250,0.18)] bg-[rgba(59,130,246,0.1)] text-lg font-semibold text-[var(--color-brand-200)]">
                        {displayName.slice(0, 1).toUpperCase()}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.025)] px-4 py-3">
                        <p className="text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]">Criado em</p>
                        <p className="mt-2 text-sm text-[var(--text-strong)]">{formatDate(user.createdAt)}</p>
                      </div>
                      <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.025)] px-4 py-3">
                        <p className="text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]">Atualizado em</p>
                        <p className="mt-2 text-sm text-[var(--text-strong)]">{formatDate(user.updatedAt)}</p>
                      </div>
                    </div>
                    <div className="button-row">
                      {AVAILABLE_ROLES.map((role) => (
                        <Button
                          key={role}
                          variant={user.role === role ? 'glow' : 'outline'}
                          tone={role === 'ADMIN' ? 'destructive' : role === 'TEACHER' ? 'blue' : 'green'}
                          disabled={updatingId === user.id || user.role === role || isCurrentUser}
                          onClick={() => handleRoleChange(user.id, role)}
                        >
                          {updatingId === user.id && role !== user.role ? 'Salvando...' : `Tornar ${role}`}
                        </Button>
                      ))}
                    </div>
                    {isCurrentUser ? (
                      <div className="text-sm text-[var(--text-muted)]">
                        Sua própria role não pode ser alterada por esta tela.
                      </div>
                    ) : null}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : (
          <EmptyState>Nenhum usuário encontrado.</EmptyState>
        )}
      </div>
    </PageContainer>
  )
}
