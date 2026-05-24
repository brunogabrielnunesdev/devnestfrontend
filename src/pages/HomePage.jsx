import { useContext, useEffect, useState } from 'react'
import { BookOpen, FolderKanban, GraduationCap, Shield, UserCircle2 } from 'lucide-react'
import { ActionTile } from '../components/app/ActionTile'
import { PageContainer } from '../components/app/PageContainer'
import { PageHeader } from '../components/app/PageHeader'
import { SectionCard } from '../components/app/SectionCard'
import { StatCard } from '../components/app/StatCard'
import { AuthContext } from '../auth/auth-context'
import { getStudentMetricsApi } from '../api/studentMetricsApi'

export function HomePage() {
  const { isStudent, isTeacher, isAdmin, loading, profileLoading } = useContext(AuthContext)
  const [studentMetrics, setStudentMetrics] = useState(null)
  const roleLoading = loading || profileLoading

  useEffect(() => {
    let active = true

    async function loadStudentMetrics() {
      if (roleLoading || !isStudent) {
        return
      }

      try {
        const response = await getStudentMetricsApi()
        if (active) {
          setStudentMetrics(response)
        }
      } catch {
        if (active) {
          setStudentMetrics(null)
        }
      }
    }

    loadStudentMetrics()

    return () => {
      active = false
    }
  }, [isStudent, roleLoading])

  if (roleLoading) {
    return (
      <PageContainer>
        <div className="panel">Carregando...</div>
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      <PageHeader
        title="Home"
        description="Resumo rápido para retomar o fluxo principal do seu perfil no DevNest."
      />

      {isStudent ? (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <ActionTile to="/my-courses" title="Continuar aprendendo" description="Abra seus cursos matriculados e retome a próxima aula." badge="Aluno" icon={GraduationCap} />
            <ActionTile to="/catalog" title="Ver catálogo" description="Explore cursos publicados disponíveis para matrícula." badge="Descoberta" icon={BookOpen} />
            <ActionTile to="/projects" title="Projetos" description="Registre projetos e acompanhe evoluções práticas." badge="Prática" icon={FolderKanban} />
            <ActionTile to="/profile" title="Perfil" description="Atualize dados de conta e preferências sem sair do workspace." badge="Conta" icon={UserCircle2} />
          </div>

          <SectionCard
            title="Resumo do aluno"
            description="Indicadores retornados pela API de métricas do aluno."
          >
            {studentMetrics ? (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                <StatCard label="Cursos matriculados" value={studentMetrics.totalCoursesEnrolled} icon={GraduationCap} helper="Base ativa do seu aprendizado." />
                <StatCard label="Aulas concluídas" value={studentMetrics.totalLessonsCompleted} icon={BookOpen} helper="Avanço consolidado no estudo." />
                <StatCard label="Progresso médio" value={`${studentMetrics.averageCourseProgress}%`} icon={Shield} helper="Leitura média de progresso por curso." />
                <StatCard label="Quizzes concluídos" value={studentMetrics.totalQuizzesCompleted} icon={BookOpen} helper="Tentativas já finalizadas." />
                <StatCard label="Precisão média" value={`${studentMetrics.averageQuizAccuracy}%`} icon={Shield} helper="Aproveitamento médio nas respostas." />
                <StatCard label="Comentários" value={studentMetrics.totalCommentsMade} icon={UserCircle2} helper="Participação nas aulas e discussões." />
              </div>
            ) : (
              <p>Métricas ainda não disponíveis.</p>
            )}
          </SectionCard>
        </>
      ) : null}

      {isTeacher ? (
        <div className="grid gap-4 md:grid-cols-3">
          <ActionTile to="/courses" title="Gerenciar cursos" description="Liste, publique e acompanhe seus cursos." badge="Professor" icon={BookOpen} />
          <ActionTile to="/courses/new" title="Criar curso" description="Comece um novo curso com estrutura mínima." badge="Produção" icon={GraduationCap} />
          <ActionTile to="/catalog" title="Ver catálogo" description="Confira como os cursos publicados aparecem para o aluno." badge="Visão pública" icon={FolderKanban} />
        </div>
      ) : null}

      {isAdmin ? (
        <div className="grid gap-4 md:grid-cols-3">
          <ActionTile to="/admin" title="Painel admin" description="Acesse métricas, usuários, cursos e comentários da plataforma." badge="Administração" icon={Shield} />
          <ActionTile to="/admin/users" title="Usuários" description="Revise contas cadastradas e altere papéis quando necessário." badge="Permissões" icon={UserCircle2} />
          <ActionTile to="/profile" title="Conta" description="Revise seus dados e gerencie a sessão no mesmo workspace." badge="Conta" icon={FolderKanban} />
        </div>
      ) : null}
    </PageContainer>
  )
}
