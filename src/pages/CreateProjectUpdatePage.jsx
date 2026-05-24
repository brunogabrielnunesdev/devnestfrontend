import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { createProjectUpdateApi } from '../api/projectApi'

export function CreateProjectUpdatePage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({ title: '', content: '' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      setSubmitting(true)
      setError('')
      await createProjectUpdateApi(projectId, form)
      navigate(`/projects/${projectId}`, { replace: true })
    } catch (requestError) {
      setError(requestError.message || 'Nao foi possivel criar a atualizacao.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page">
      <div className="panel stack">
        <h1>Nova atualizacao</h1>
        {error ? <div className="message error">{error}</div> : null}
        <form className="stack" onSubmit={handleSubmit}>
          <label className="field">
            <span>Titulo</span>
            <input className="input" value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} required />
          </label>
          <label className="field">
            <span>Conteudo</span>
            <textarea className="textarea" value={form.content} onChange={(event) => setForm((current) => ({ ...current, content: event.target.value }))} required />
          </label>
          <div className="button-row">
            <button className="button" type="submit" disabled={submitting}>
              {submitting ? 'Criando...' : 'Criar atualizacao'}
            </button>
            <Link className="button secondary" to={`/projects/${projectId}`}>
              Cancelar
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
