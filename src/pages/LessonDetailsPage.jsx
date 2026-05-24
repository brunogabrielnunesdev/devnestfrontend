import { useContext, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { deleteLessonApi, getLessonApi } from '../api/lessonApi'
import { AuthContext } from '../auth/auth-context'
import { formatDate } from '../utils/formatDate'

function getLessonDetailsErrorMessage(status, fallbackMessage) {
  if (status === 404) {
    return 'Aula nao encontrada'
  }

  if (status === 403) {
    return 'Acesso negado'
  }

  if (status === 401) {
    return 'Sessao expirada. Faca login novamente.'
  }

  return fallbackMessage || 'Nao foi possivel carregar a aula.'
}

export function LessonDetailsPage() {
  const { courseId, moduleId, lessonId } = useParams()
  const navigate = useNavigate()
  const { isTeacher, profileLoading } = useContext(AuthContext)
  const [lesson, setLesson] = useState(null)
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadLesson() {
      if (profileLoading) {
        return
      }

      try {
        setLoading(true)
        setError('')
        const response = await getLessonApi(courseId, moduleId, lessonId)

        if (active) {
          setLesson(response)
        }
      } catch (requestError) {
        if (active) {
          setLesson(null)
          setError(getLessonDetailsErrorMessage(requestError.status, requestError.message))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadLesson()

    return () => {
      active = false
    }
  }, [courseId, lessonId, moduleId, profileLoading])

  async function handleDelete() {
    try {
      setDeleting(true)
      setError('')
      await deleteLessonApi(courseId, moduleId, lessonId)
      navigate(`/courses/${courseId}/modules/${moduleId}/lessons`, { replace: true })
    } catch (requestError) {
      setError(getLessonDetailsErrorMessage(requestError.status, requestError.message))
    } finally {
      setDeleting(false)
    }
  }

  if (profileLoading || loading) {
    return (
      <div className="page">
        <div className="panel">Carregando...</div>
      </div>
    )
  }

  if (!lesson) {
    return (
      <div className="page stack">
        <div className="message error">{error || 'Aula nao encontrada'}</div>
        <Link className="button secondary" to={`/courses/${courseId}/modules/${moduleId}/lessons`}>
          Voltar
        </Link>
      </div>
    )
  }

  return (
    <div className="page stack">
      {error ? <div className="message error">{error}</div> : null}
      <div className="panel stack">
        <h1>{lesson.title || 'Nenhum título disponível'}</h1>
        <div><strong>Descrição:</strong> {lesson.description || '-'}</div>
        <div><strong>Conteúdo:</strong> {lesson.content || '-'}</div>
        <div><strong>URL do vídeo:</strong> {lesson.videoUrl || '-'}</div>
        <div><strong>Posição:</strong> {lesson.position}</div>
        <div><strong>Criado em:</strong> {formatDate(lesson.createdAt)}</div>
        <div><strong>Atualizado em:</strong> {formatDate(lesson.updatedAt)}</div>
        <div className="button-row">
          <Link className="button secondary" to={`/courses/${courseId}/modules/${moduleId}/lessons/${lesson.id}/watch`}>
            Assistir aula
          </Link>
          <Link className="button secondary" to={`/courses/${courseId}/modules/${moduleId}/lessons/${lesson.id}/quiz`}>
            Ver quiz
          </Link>
          {isTeacher ? (
            <>
              <Link className="button secondary" to={`/courses/${courseId}/modules/${moduleId}/lessons/${lesson.id}/edit`}>
                Editar
              </Link>
              <button className="button" type="button" onClick={handleDelete} disabled={deleting}>
                {deleting ? 'Excluindo...' : 'Excluir'}
              </button>
            </>
          ) : null}
          <Link className="button secondary" to={`/courses/${courseId}/modules/${moduleId}/lessons`}>
            Voltar
          </Link>
        </div>
      </div>
    </div>
  )
}
