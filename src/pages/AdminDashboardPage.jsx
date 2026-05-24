import { useContext, useEffect, useState } from 'react'
import { BookOpen, MessageSquareText, Sparkles, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getAdminMetricsApi } from '../api/adminMetricsApi'
import { AuthContext } from '../auth/auth-context'
import { ActionTile } from '../components/app/ActionTile'
import { ErrorMessage } from '../components/app/ErrorMessage'
import { PageContainer } from '../components/app/PageContainer'
import { PageHeader } from '../components/app/PageHeader'
import { SectionCard } from '../components/app/SectionCard'
import { StatCard } from '../components/app/StatCard'

function getAdminDashboardErrorMessage(status, fallbackMessage) {
  if (status === 403) return 'Acesso negado.'
  if (status === 401) return 'Sessão expirada. Faça login novamente.'
  return fallbackMessage || 'Não foi possível carregar o painel administrativo.'
}

export function AdminDashboardPage() {
  const { isAdmin, profileLoading } = useContext(AuthContext)
  const [metrics, setMetrics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadMetrics() {
      if (profileLoading) return

      if (!isAdmin) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError('')
        const response = await getAdminMetricsApi()
        if (active) {
          setMetrics(response)
        }
      } catch (requestError) {
        if (active) {
          setMetrics(null)
          setError(getAdminDashboardErrorMessage(requestError.status, requestError.message))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadMetrics()

    return () => {
      active = false
    }
  }, [isAdmin, profileLoading])

  if (profileLoading || loading) {
    return (
      <PageContainer>
        <div className="panel">Carregando painel administrativo...</div>
      </PageContainer>
    )
  }

  if (!isAdmin) {
    return (
      <PageContainer>
        <div className="panel stack">
          <div className="message error">Você não possui acesso ao painel administrativo.</div>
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
        title="Administração"
        description="Visão geral da plataforma com acesso a usuários, cursos e comentários."
      />

      <ErrorMessage>{error}</ErrorMessage>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          label="Usuários"
          value={metrics?.totalUsers ?? '-'}
          icon={Users}
          helper="Contas registradas e prontas para moderação."
        />
        <StatCard
          label="Cursos"
          value={metrics?.totalCourses ?? '-'}
          icon={BookOpen}
          helper="Cursos que circulam entre publicação, revisão e arquivo."
        />
        <StatCard
          label="Comentários"
          value={metrics?.totalComments ?? '-'}
          icon={MessageSquareText}
          helper="Sinais da comunidade para revisão e acompanhamento."
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <SectionCard
          title="Operação do painel"
          description="Use este espaço para moderar contas, conteúdo e participação da comunidade."
        >
          <div className="grid gap-4 md:grid-cols-3">
            <ActionTile
              to="/admin/users"
              title="Usuários"
              description="Altere papéis, acompanhe status e identifique o seu próprio acesso."
              badge="Moderação"
              icon={Users}
            />
            <ActionTile
              to="/admin/courses"
              title="Cursos"
              description="Revise o catálogo completo sem entrar no fluxo do professor."
              badge="Conteúdo"
              icon={BookOpen}
            />
            <ActionTile
              to="/admin/comments"
              title="Comentários"
              description="Acompanhe interações públicas e aplique moderação quando necessário."
              badge="Comunidade"
              icon={MessageSquareText}
            />
          </div>
        </SectionCard>

        <SectionCard
          title="Estado geral"
          description="Leitura rápida para manter o workspace administrativo sob controle."
        >
          <div className="space-y-4">
            <div className="rounded-[var(--radius-md)] border border-[rgba(96,165,250,0.16)] bg-[rgba(59,130,246,0.08)] px-4 py-4">
              <div className="flex items-start gap-3">
                <div className="rounded-[14px] border border-[rgba(96,165,250,0.2)] bg-[rgba(255,255,255,0.04)] p-2 text-[var(--color-brand-200)]">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-[var(--text-strong)]">Workspace administrativo ativo</p>
                  <p className="mt-2 text-sm leading-6 text-[var(--text-soft)]">
                    O painel já está conectado aos fluxos reais de usuários, cursos e comentários.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-3">
              <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.025)] px-4 py-3 text-sm text-[var(--text-soft)]">
                Usuários registrados: <strong>{metrics?.totalUsers ?? '-'}</strong>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.025)] px-4 py-3 text-sm text-[var(--text-soft)]">
                Cursos monitorados: <strong>{metrics?.totalCourses ?? '-'}</strong>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.025)] px-4 py-3 text-sm text-[var(--text-soft)]">
                Comentários monitorados: <strong>{metrics?.totalComments ?? '-'}</strong>
              </div>
            </div>
          </div>
        </SectionCard>
      </div>
    </PageContainer>
  )
}
