import { useContext, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { deleteLessonApi, getLessonsApi } from '../api/lessonApi'
import { AuthContext } from '../auth/auth-context'

function getLessonsErrorMessage(status, fallbackMessage) {
  if (status === 404) {
    return 'Modulo nao encontrado'
  }

  if (status === 403) {
    return 'Acesso negado'
  }

  if (status === 401) {
    return 'Sessao expirada. Faca login novamente.'
  }

  return fallbackMessage || 'Nao foi possivel carregar as aulas.'
}

export function ModuleLessonsPage() {
  const { courseId, moduleId } = useParams()
  const { isTeacher, profileLoading } = useContext(AuthContext)
  const [lessons, setLessons] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    let active = true

    async function loadLessons() {
      if (profileLoading) {
        return
      }

      if (!isTeacher) {
        setLoading(false)
        setLessons([])
        return
      }

      try {
        setLoading(true)
        setError('')
        const response = await getLessonsApi(courseId, moduleId)

        if (active) {
          setLessons(Array.isArray(response) ? response : [])
        }
      } catch (requestError) {
        if (active) {
          setLessons([])
          setError(getLessonsErrorMessage(requestError.status, requestError.message))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadLessons()

    return () => {
      active = false
    }
  }, [courseId, isTeacher, moduleId, profileLoading])

  async function handleDelete(lessonId) {
    try {
      setDeletingId(lessonId)
      setError('')
      await deleteLessonApi(courseId, moduleId, lessonId)
      setLessons((current) => current.filter((item) => item.id !== lessonId))
    } catch (requestError) {
      setError(getLessonsErrorMessage(requestError.status, requestError.message))
    } finally {
      setDeletingId(null)
    }
  }

  if (profileLoading) {
    return (
      <div className="page">
        <div className="panel">Carregando aulas...</div>
      </div>
    )
  }

  return (
    <div className="page stack">
      <div className="panel stack">
        <h1>Aulas do modulo</h1>
        <p>Gerencie as aulas do modulo selecionado.</p>
        <div className="button-row">
          {isTeacher ? (
            <Link className="button" to={`/courses/${courseId}/modules/${moduleId}/lessons/new`}>
              Criar aula
            </Link>
          ) : null}
          <Link className="button secondary" to={`/courses/${courseId}/modules`}>
            Voltar aos modulos
          </Link>
        </div>
      </div>

      {error ? <div className="message error">{error}</div> : null}

      {!isTeacher ? (
        <div className="panel">Voce nao possui acesso ao gerenciamento de aulas.</div>
      ) : null}

      {isTeacher && loading ? (
        <div className="panel">Carregando aulas...</div>
      ) : isTeacher && lessons.length ? (
        <div className="stack">
          {lessons.map((lesson) => (
            <div key={lesson.id} className="panel stack">
              <div><strong>Titulo:</strong> {lesson.title || 'Nenhum titulo disponivel'}</div>
              <div><strong>Descricao:</strong> {lesson.description || '-'}</div>
              <div><strong>Posicao:</strong> {lesson.position}</div>
               <div className="button-row">
                 <Link className="button secondary" to={`/courses/${courseId}/modules/${moduleId}/lessons/${lesson.id}/watch`}>
                   Assistir
                 </Link>
                 <Link className="button secondary" to={`/courses/${courseId}/modules/${moduleId}/lessons/${lesson.id}`}>
                   Ver detalhe
                 </Link>
                <Link className="button secondary" to={`/courses/${courseId}/modules/${moduleId}/lessons/${lesson.id}/edit`}>
                  Editar
                </Link>
                <button className="button" type="button" onClick={() => handleDelete(lesson.id)} disabled={deletingId === lesson.id}>
                  {deletingId === lesson.id ? 'Removendo...' : 'Deletar'}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : isTeacher ? (
        <div className="panel">Nenhuma aula encontrada.</div>
      ) : null}
    </div>
  )
}
