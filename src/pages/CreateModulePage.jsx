import { useContext, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { createCourseModuleApi } from '../api/moduleApi'
import { AuthContext } from '../auth/auth-context'

function getCreateModuleErrorMessage(status, fallbackMessage) {
  if (status === 404) {
    return 'Curso não encontrado'
  }

  if (status === 403) {
    return 'Acesso negado'
  }

  return fallbackMessage || 'Não foi possível criar o módulo.'
}

export function CreateModulePage() {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const { isTeacher } = useContext(AuthContext)
  const [form, setForm] = useState({ title: '', description: '', position: 1 })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      setSubmitting(true)
      setError('')
      await createCourseModuleApi(courseId, {
        ...form,
        position: Number(form.position),
      })
      navigate(`/courses/${courseId}/modules`, { replace: true })
    } catch (requestError) {
      setError(getCreateModuleErrorMessage(requestError.status, requestError.message))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page">
      <div className="panel stack">
        <h1>Criar módulo</h1>
        {error ? <div className="message error">{error}</div> : null}
        {!isTeacher ? <div className="panel">Você não possui acesso ao gerenciamento de módulos.</div> : null}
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
              <span>Posição</span>
              <input className="input" type="number" value={form.position} onChange={(event) => setForm((current) => ({ ...current, position: event.target.value }))} />
            </label>
            <div className="button-row">
              <button className="button" type="submit" disabled={submitting}>
                {submitting ? 'Criando...' : 'Criar módulo'}
              </button>
              <Link className="button secondary" to={`/courses/${courseId}/modules`}>
                Cancelar
              </Link>
            </div>
          </form>
        ) : null}
      </div>
    </div>
  )
}
