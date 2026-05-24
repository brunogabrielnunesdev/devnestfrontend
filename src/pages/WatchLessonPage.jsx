import { useContext, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CheckCircle2, MessageSquareText, NotebookPen, PlaySquare } from 'lucide-react'
import { getStudentLessonCommentsApi } from '../api/studentCommentApi'
import { getCourseApi } from '../api/courseApi'
import { getLessonApi, getLessonsApi } from '../api/lessonApi'
import { getCourseModuleApi } from '../api/moduleApi'
import { ErrorMessage } from '../components/app/ErrorMessage'
import { PageContainer } from '../components/app/PageContainer'
import { PageHeader } from '../components/app/PageHeader'
import { StatCard } from '../components/app/StatCard'
import { SuccessMessage } from '../components/app/SuccessMessage'
import { LessonInfo } from '../components/watch/LessonInfo'
import { LessonSidebar } from '../components/watch/LessonSidebar'
import { LessonTabs } from '../components/watch/LessonTabs'
import { VideoPlayer } from '../components/watch/VideoPlayer'
import { AuthContext } from '../auth/auth-context'
import {
  getMockLessonMaterials,
  getWatchLessonLocalState,
  saveWatchLessonCompletion,
  saveWatchLessonNotes,
} from '../mocks/watchLessonLocalState'

function getWatchLessonErrorMessage(status, fallbackMessage) {
  if (status === 404) return 'Aula não encontrada.'
  if (status === 403) return 'Acesso negado.'
  if (status === 401) return 'Sessão expirada. Faça login novamente.'
  return fallbackMessage || 'Não foi possível carregar a aula.'
}

function sortLessons(lessons) {
  return [...lessons].sort((left, right) => {
    const leftPosition = Number(left.position ?? 0)
    const rightPosition = Number(right.position ?? 0)
    return leftPosition - rightPosition
  })
}

export function WatchLessonPage() {
  const { courseId, moduleId, lessonId } = useParams()
  const { isTeacher, profileLoading } = useContext(AuthContext)
  const [course, setCourse] = useState(null)
  const [module, setModule] = useState(null)
  const [lesson, setLesson] = useState(null)
  const [lessons, setLessons] = useState([])
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [completedIds, setCompletedIds] = useState(() => new Set())
  const [notes, setNotes] = useState('')
  const [notesUpdatedAt, setNotesUpdatedAt] = useState(null)
  const [savingNotes, setSavingNotes] = useState(false)
  const [completingLesson, setCompletingLesson] = useState(false)

  useEffect(() => {
    let active = true

    async function loadWatchLesson() {
      if (profileLoading) return

      if (!isTeacher) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError('')
        setSuccess('')

        const [courseResponse, moduleResponse, lessonResponse, lessonsResponse, commentsResponse] = await Promise.all([
          getCourseApi(courseId),
          getCourseModuleApi(courseId, moduleId),
          getLessonApi(courseId, moduleId, lessonId),
          getLessonsApi(courseId, moduleId),
          getStudentLessonCommentsApi(courseId, lessonId).catch((requestError) => {
            if (requestError.status === 404) return []
            throw requestError
          }),
        ])

        if (!active) return

        const localState = getWatchLessonLocalState(lessonId)
        const orderedLessons = sortLessons(Array.isArray(lessonsResponse) ? lessonsResponse : [])
        const completedSet = new Set(
          orderedLessons
            .filter((item) => getWatchLessonLocalState(item.id).completed)
            .map((item) => item.id),
        )

        setCourse(courseResponse)
        setModule(moduleResponse)
        setLesson(lessonResponse)
        setLessons(orderedLessons)
        setComments(Array.isArray(commentsResponse) ? commentsResponse : [])
        setCompletedIds(completedSet)
        setNotes(localState.notes)
        setNotesUpdatedAt(localState.notesUpdatedAt)
      } catch (requestError) {
        if (active) {
          setError(getWatchLessonErrorMessage(requestError.status, requestError.message))
          setCourse(null)
          setModule(null)
          setLesson(null)
          setLessons([])
          setComments([])
          setNotes('')
          setNotesUpdatedAt(null)
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadWatchLesson()

    return () => {
      active = false
    }
  }, [courseId, isTeacher, lessonId, moduleId, profileLoading])

  const currentLessonIndex = useMemo(
    () => lessons.findIndex((item) => item.id === lessonId),
    [lessonId, lessons],
  )

  const previousLesson = currentLessonIndex > 0 ? lessons[currentLessonIndex - 1] : null
  const nextLesson = currentLessonIndex >= 0 && currentLessonIndex < lessons.length - 1 ? lessons[currentLessonIndex + 1] : null
  const isCompleted = completedIds.has(lessonId)
  const materials = useMemo(() => getMockLessonMaterials(lesson), [lesson])
  const completedCount = completedIds.size

  async function handleCompleteLesson() {
    try {
      setCompletingLesson(true)
      setError('')
      setSuccess('')
      saveWatchLessonCompletion(lessonId, true)
      setCompletedIds((current) => new Set([...current, lessonId]))
      setSuccess('Aula marcada como concluída com sucesso.')
    } catch {
      setError('Não foi possível atualizar a conclusão desta aula.')
    } finally {
      setCompletingLesson(false)
    }
  }

  async function handleSaveNotes() {
    try {
      setSavingNotes(true)
      setError('')
      setSuccess('')
      saveWatchLessonNotes(lessonId, notes)
      const updatedAt = new Date().toISOString()
      setNotesUpdatedAt(updatedAt)
      setSuccess('Anotações salvas localmente.')
    } catch {
      setError('Não foi possível salvar as anotações.')
    } finally {
      setSavingNotes(false)
    }
  }

  if (profileLoading || loading) {
    return (
      <PageContainer className="max-w-none">
        <div className="panel">Carregando aula...</div>
      </PageContainer>
    )
  }

  if (!isTeacher) {
    return (
      <PageContainer className="max-w-none">
        <div className="panel stack">
          <div className="message error">Você não possui acesso ao modo de assistir desta área.</div>
          <Link className="button secondary" to="/profile">
            Voltar para o perfil
          </Link>
        </div>
      </PageContainer>
    )
  }

  if (!course || !module || !lesson) {
    return (
      <PageContainer className="max-w-none">
        <div className="stack">
          <ErrorMessage>{error || 'Aula não encontrada.'}</ErrorMessage>
          <div className="button-row">
            <Link className="button secondary" to={`/courses/${courseId}/modules/${moduleId}/lessons`}>
              Voltar para aulas
            </Link>
          </div>
        </div>
      </PageContainer>
    )
  }

  return (
    <PageContainer className="max-w-none">
      <PageHeader
        title="Assistir aula"
        description="Vídeo em destaque, contexto lateral e áreas de apoio distribuídas de forma mais horizontal."
        actions={
          <Link className="button secondary" to={`/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}`}>
            Ver detalhe
          </Link>
        }
      />

      <ErrorMessage>{error}</ErrorMessage>
      <SuccessMessage>{success}</SuccessMessage>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Aula atual"
          value={`${currentLessonIndex + 1}/${lessons.length || 1}`}
          icon={PlaySquare}
          helper="Posição desta aula dentro do módulo."
        />
        <StatCard
          label="Concluídas"
          value={`${completedCount}/${lessons.length || 0}`}
          icon={CheckCircle2}
          tone="green"
          helper="Acompanhamento local do progresso."
        />
        <StatCard
          label="Comentários"
          value={comments.length}
          icon={MessageSquareText}
          helper="Discussões já associadas a esta aula."
        />
        <StatCard
          label="Anotações"
          value={notes.trim() ? 'Salvas' : 'Vazias'}
          icon={NotebookPen}
          helper="Área pessoal para revisão e observações."
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_400px]">
        <div className="space-y-6">
          <VideoPlayer lessonTitle={lesson.title} videoUrl={lesson.videoUrl} />
          <LessonTabs
            comments={comments}
            materials={materials}
            notes={notes}
            notesUpdatedAt={notesUpdatedAt}
            onNotesChange={setNotes}
            onSaveNotes={handleSaveNotes}
            savingNotes={savingNotes}
          />
        </div>

        <aside className="space-y-6 xl:sticky xl:top-24 xl:self-start">
          <LessonInfo
            completed={isCompleted}
            completing={completingLesson}
            course={course}
            lesson={lesson}
            module={module}
            nextLesson={nextLesson}
            previousLesson={previousLesson}
            onComplete={handleCompleteLesson}
          />
          <LessonSidebar
            completedLessonIds={completedIds}
            courseId={courseId}
            currentLessonId={lessonId}
            lessons={lessons}
            moduleId={moduleId}
          />
        </aside>
      </div>
    </PageContainer>
  )
}
