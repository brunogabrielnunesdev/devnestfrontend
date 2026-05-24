import { useContext, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getLessonApi, updateLessonApi } from '../api/lessonApi'
import { AuthContext } from '../auth/auth-context'

function getEditLessonErrorMessage(status, fallbackMessage) {
  if (status === 404) {
    return 'Aula não encontrada'
  }

  if (status === 403) {
    return 'Acesso negado'
  }

  if (status === 401) {
    return 'Sessão expirada. Faça login novamente.'
  }

  return fallbackMessage || 'Não foi possível carregar esta aula.'
}

export function EditLessonPage() {
  const { courseId, moduleId, lessonId } = useParams()
  const navigate = useNavigate()
  const { isTeacher } = useContext(AuthContext)
  const [form, setForm] = useState({
    title: '',
    description: '',
    content: '',
    videoUrl: '',
    position: 1,
  })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadLesson() {
      if (!isTeacher) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError('')
        const response = await getLessonApi(courseId, moduleId, lessonId)

        if (active) {
          setForm({
            title: response.title ?? '',
            description: response.description ?? '',
            content: response.content ?? '',
            videoUrl: response.videoUrl ?? '',
            position: response.position ?? 1,
          })
        }
      } catch (requestError) {
        if (active) {
          setError(getEditLessonErrorMessage(requestError.status, requestError.message))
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
  }, [courseId, isTeacher, lessonId, moduleId])

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      setSubmitting(true)
      setError('')
      await updateLessonApi(courseId, moduleId, lessonId, {
        ...form,
        videoUrl: form.videoUrl.trim() || null,
        position: Number(form.position),
      })
      navigate(`/courses/${courseId}/modules/${moduleId}/lessons`, { replace: true })
    } catch (requestError) {
      setError(getEditLessonErrorMessage(requestError.status, requestError.message))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="page">
        <div className="panel">Carregando aula...</div>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="panel stack">
        <h1>Editar aula</h1>
        {error ? <div className="message error">{error}</div> : null}
        {!isTeacher ? <div className="panel">Você não possui acesso ao gerenciamento de aulas.</div> : null}
        {isTeacher && (!error || form.title) ? (
          <form className="stack" onSubmit={handleSubmit}>
            <label className="field">
              <span>Título</span>
              <input className="input" value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} />
            </label>
            <label className="field">
              <span>Descrição</span>
              <textarea className="textarea" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} />
            </label>
            <label className="field">
              <span>Conteúdo</span>
              <textarea className="textarea" value={form.content} onChange={(event) => setForm((current) => ({ ...current, content: event.target.value }))} />
            </label>
            <label className="field">
              <span>URL do video</span>
              <input
                className="input"
                placeholder="YouTube, Vimeo ou link direto .mp4"
                type="url"
                value={form.videoUrl}
                onChange={(event) => setForm((current) => ({ ...current, videoUrl: event.target.value }))}
              />
            </label>
            <label className="field">
              <span>Posição</span>
              <input className="input" type="number" value={form.position} onChange={(event) => setForm((current) => ({ ...current, position: event.target.value }))} />
            </label>
            <div className="button-row">
              <button className="button" type="submit" disabled={submitting}>
                {submitting ? 'Salvando...' : 'Salvar alterações'}
              </button>
              <Link className="button secondary" to={`/courses/${courseId}/modules/${moduleId}/lessons`}>
                Cancelar
              </Link>
            </div>
          </form>
        ) : null}
      </div>
    </div>
  )
}
