import { useContext, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getCourseLearningContentApi, getCourseProgressApi, getMyEnrollmentApi } from '../api/studentLearningApi'
import { AuthContext } from '../auth/auth-context'
import { CourseCover } from '../components/app/CourseCover'
import { formatDate } from '../utils/formatDate'

function getMyCourseDetailsErrorMessage(status, fallbackMessage) {
  if (status === 404) {
    return 'Curso nao encontrado'
  }

  if (status === 403) {
    return 'Acesso negado'
  }

  if (status === 401) {
    return 'Sessao expirada. Faca login novamente.'
  }

  return fallbackMessage || 'Nao foi possivel carregar o curso.'
}

export function MyCourseDetailsPage() {
  const { courseId } = useParams()
  const { isStudent, loading: authLoading, profileLoading } = useContext(AuthContext)
  const [learningContent, setLearningContent] = useState(null)
  const [enrollment, setEnrollment] = useState(null)
  const [progress, setProgress] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadMyCourse() {
      if (authLoading || profileLoading) {
        return
      }

      if (!isStudent) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError('')
        const [enrollmentResponse, progressResponse, learningContentResponse] = await Promise.all([
          getMyEnrollmentApi(courseId),
          getCourseProgressApi(courseId),
          getCourseLearningContentApi(courseId),
        ])

        if (active) {
          setEnrollment(enrollmentResponse)
          setProgress(progressResponse)
          setLearningContent(learningContentResponse)
        }
      } catch (requestError) {
        if (active) {
          setEnrollment(null)
          setProgress(null)
          setLearningContent(null)
          setError(getMyCourseDetailsErrorMessage(requestError.status, requestError.message))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadMyCourse()

    return () => {
      active = false
    }
  }, [authLoading, profileLoading, courseId, isStudent])

  if (authLoading || profileLoading || loading) {
    return (
      <div className="page">
        <div className="panel">Carregando...</div>
      </div>
    )
  }

  if (!isStudent) {
    return (
      <div className="page stack">
        <div className="panel">Você não possui acesso aos cursos do aluno.</div>
        <Link className="button secondary" to="/profile">
          Voltar para perfil
        </Link>
      </div>
    )
  }

  if (!enrollment || !learningContent) {
    return (
      <div className="page stack">
        <div className="message error">{error || 'Curso nao encontrado'}</div>
        <Link className="button secondary" to="/my-courses">
          Voltar para meus cursos
        </Link>
      </div>
    )
  }

  return (
    <div className="page stack">
      {error ? <div className="message error">{error}</div> : null}
      <div className="panel stack">
        <CourseCover coverImageUrl={learningContent.coverImageUrl} title={learningContent.title} />
        <h1>{learningContent.title || 'Nenhum título disponível'}</h1>
        <div><strong>Status da matrícula:</strong> {enrollment.status || '-'}</div>
        <div><strong>Descrição:</strong> {learningContent.description || '-'}</div>
        <div><strong>Matriculado em:</strong> {formatDate(enrollment.enrolledAt)}</div>
        <div><strong>Concluído em:</strong> {formatDate(enrollment.completedAt)}</div>
        {progress ? (
          <>
            <div><strong>Total de aulas:</strong> {progress.totalLessons}</div>
            <div><strong>Aulas concluídas:</strong> {progress.completedLessons}</div>
          </>
        ) : null}
        <div className="button-row">
          <Link className="button secondary" to="/my-courses">
            Voltar para meus cursos
          </Link>
        </div>
      </div>

      {learningContent.modules.length ? (
        <div className="stack">
          {learningContent.modules.map((module) => (
            <div key={module.moduleId} className="panel stack">
              <div><strong>Módulo:</strong> {module.title || 'Nenhum título disponível'}</div>
              <div><strong>Descrição:</strong> {module.description || '-'}</div>
              <div><strong>Posição:</strong> {module.position}</div>

              {module.lessons.length ? (
                <div className="stack">
                  {module.lessons.map((lesson) => (
                    <div key={lesson.lessonId} className="panel stack">
                      <div><strong>Aula:</strong> {lesson.title || 'Nenhum título disponível'}</div>
                      <div><strong>Descrição:</strong> {lesson.description || '-'}</div>
                      <div><strong>Posição:</strong> {lesson.position}</div>
                      <div><strong>Status:</strong> {lesson.completed ? 'Concluída' : 'Pendente'}</div>
                      <div className="button-row">
                        <Link className="button secondary" to={`/my-courses/${courseId}/lessons/${lesson.lessonId}`}>
                          Abrir aula
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="panel">Nenhuma aula encontrada</div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="panel">Nenhum módulo encontrado</div>
      )}
    </div>
  )
}
