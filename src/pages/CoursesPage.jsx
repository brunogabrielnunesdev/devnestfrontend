import { useContext, useEffect, useState } from 'react'
import { BookOpen, FolderPlus, GraduationCap, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getAdminCoursesApi } from '../api/adminCourseApi'
import { getCoursesApi } from '../api/courseApi'
import { AuthContext } from '../auth/auth-context'
import { CourseCover } from '../components/app/CourseCover'
import { EmptyState } from '../components/app/EmptyState'
import { ErrorMessage } from '../components/app/ErrorMessage'
import { PageContainer } from '../components/app/PageContainer'
import { PageHeader } from '../components/app/PageHeader'
import { StatCard } from '../components/app/StatCard'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { getCourseStatusLabel } from '../utils/courseLabels'

function getCoursesErrorMessage(status, fallbackMessage) {
  if (status === 403) {
    return 'Acesso negado. Apenas professores ou administradores podem gerenciar cursos.'
  }

  if (status === 401) {
    return 'Sessão expirada. Faça login novamente.'
  }

  return fallbackMessage || 'Não foi possível carregar os cursos.'
}

export function CoursesPage() {
  const { isAdmin, isTeacher, profileLoading } = useContext(AuthContext)
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadCourses() {
      if (profileLoading) {
        return
      }

      if (!isTeacher && !isAdmin) {
        setLoading(false)
        setCourses([])
        return
      }

      try {
        setLoading(true)
        setError('')
        const response = isAdmin ? await getAdminCoursesApi() : await getCoursesApi()

        if (active) {
          setCourses(Array.isArray(response) ? response : [])
        }
      } catch (requestError) {
        if (active) {
          setCourses([])
          setError(getCoursesErrorMessage(requestError.status, requestError.message))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadCourses()

    return () => {
      active = false
    }
  }, [isAdmin, isTeacher, profileLoading])

  const canManageCourses = isTeacher || isAdmin
  const detailsBasePath = isAdmin ? '/admin/courses' : '/courses'

  if (profileLoading) {
    return (
      <PageContainer>
        <div className="panel">Carregando cursos...</div>
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      <PageHeader
        title="Cursos"
        description={isAdmin ? 'Visão administrativa do catálogo completo da plataforma.' : 'Gerencie os cursos do professor autenticado.'}
        actions={(
          <>
            {isTeacher ? (
              <Link to="/courses/new">
                <Button><FolderPlus className="h-4 w-4" />Criar curso</Button>
              </Link>
            ) : null}
            <Link to={isAdmin ? '/admin' : '/profile'}>
              <Button variant="outline" tone="white">
                {isAdmin ? 'Voltar ao admin' : 'Voltar ao perfil'}
              </Button>
            </Link>
          </>
        )}
      />

      <ErrorMessage>{error}</ErrorMessage>

      {!canManageCourses ? (
        <EmptyState>Você não possui acesso ao gerenciamento de cursos.</EmptyState>
      ) : null}

      {canManageCourses ? (
        <div className="grid gap-4 md:grid-cols-3">
          <StatCard label="Cursos visíveis" value={courses.length} icon={BookOpen} helper="Resultado atual da listagem carregada." />
          <StatCard
            label={isAdmin ? 'Administrativo' : 'Professor'}
            value={isAdmin ? courses.filter((item) => item.archived).length : courses.filter((item) => item.status === 'PUBLISHED').length}
            icon={isAdmin ? ShieldCheck : GraduationCap}
            helper={isAdmin ? 'Cursos arquivados dentro da visão do admin.' : 'Cursos publicados pelo professor autenticado.'}
          />
          <StatCard
            label="Rascunhos"
            value={courses.filter((item) => item.status === 'DRAFT').length}
            icon={FolderPlus}
            helper="Cursos que ainda estão em preparação."
          />
        </div>
      ) : null}

      {canManageCourses && loading ? (
        <div className="panel">Carregando cursos...</div>
      ) : canManageCourses && courses.length ? (
        <div className="grid gap-5 xl:grid-cols-2">
          {courses.map((course) => (
            <Card key={course.id} interactive variant="secondary" className="overflow-hidden">
              <div className="p-5 pb-0">
                <CourseCover compact coverImageUrl={course.coverImageUrl} title={course.title} />
              </div>
              <CardHeader className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="blue">{course.level || 'Sem nível'}</Badge>
                  <Badge tone={course.status === 'PUBLISHED' ? 'green' : 'default'}>
                    {getCourseStatusLabel(course.status)}
                  </Badge>
                  {isAdmin && course.archived ? <Badge tone="destructive">Arquivado</Badge> : null}
                </div>
                <div>
                  <CardTitle className="text-xl">{course.title || 'Nenhum título disponível'}</CardTitle>
                  <p className="mt-3 text-sm leading-7 text-[var(--text-soft)]">
                    {course.description || 'Sem descrição cadastrada.'}
                  </p>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.025)] px-4 py-3 text-sm text-[var(--text-soft)]">
                    <span className="block text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]">Nível</span>
                    <span className="mt-2 block text-[var(--text-strong)]">{course.level || '-'}</span>
                  </div>
                  <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.025)] px-4 py-3 text-sm text-[var(--text-soft)]">
                    <span className="block text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]">Status</span>
                    <span className="mt-2 block text-[var(--text-strong)]">{getCourseStatusLabel(course.status)}</span>
                  </div>
                  {isAdmin ? (
                    <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.025)] px-4 py-3 text-sm text-[var(--text-soft)] sm:col-span-2">
                      <span className="block text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]">Professor</span>
                      <span className="mt-2 block text-[var(--text-strong)]">{course.teacherName || '-'}</span>
                    </div>
                  ) : null}
                </div>
                <div className="button-row">
                  <Link to={`${detailsBasePath}/${course.id}`}>
                    <Button variant="outline" tone="white">Ver detalhes</Button>
                  </Link>
                  {isTeacher ? (
                    <Link to={`/courses/${course.id}/edit`}>
                      <Button variant="outline" tone="white">Editar</Button>
                    </Link>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : canManageCourses ? (
        <EmptyState>
          Nenhum curso encontrado. {isTeacher ? 'Crie o primeiro curso para começar a estruturar o conteúdo.' : 'Ainda não há cursos visíveis para moderação.'}
        </EmptyState>
      ) : null}
    </PageContainer>
  )
}
