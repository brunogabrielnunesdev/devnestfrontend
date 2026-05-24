import { useContext, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { createLessonApi } from '../api/lessonApi'
import { AuthContext } from '../auth/auth-context'

function getCreateLessonErrorMessage(status, fallbackMessage) {
  if (status === 404) {
    return 'Módulo não encontrado'
  }

  if (status === 403) {
    return 'Acesso negado'
  }

  return fallbackMessage || 'Não foi possível criar a aula.'
}

export function CreateLessonPage() {
  const { courseId, moduleId } = useParams()
  const navigate = useNavigate()
  const { isTeacher } = useContext(AuthContext)
  const [form, setForm] = useState({
    title: '',
    description: '',
    content: '',
    videoUrl: '',
    position: 1,
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      setSubmitting(true)
      setError('')
      await createLessonApi(courseId, moduleId, {
        ...form,
        videoUrl: form.videoUrl.trim() || null,
        position: Number(form.position),
      })
      navigate(`/courses/${courseId}/modules/${moduleId}/lessons`, { replace: true })
    } catch (requestError) {
      setError(getCreateLessonErrorMessage(requestError.status, requestError.message))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page">
      <div className="panel stack">
        <h1>Criar aula</h1>
        {error ? <div className="message error">{error}</div> : null}
        {!isTeacher ? <div className="panel">Você não possui acesso ao gerenciamento de aulas.</div> : null}
        {isTeacher ? (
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
                {submitting ? 'Criando...' : 'Criar aula'}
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
