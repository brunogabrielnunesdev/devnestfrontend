import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createProjectApi } from '../api/projectApi'

export function CreateProjectPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ title: '', description: '', visibility: 'PRIVATE' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      setSubmitting(true)
      setError('')
      await createProjectApi(form)
      navigate('/projects', { replace: true })
    } catch (requestError) {
      setError(requestError.message || 'Nao foi possivel criar o projeto.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page">
      <div className="panel stack">
        <h1>Criar projeto</h1>
        {error ? <div className="message error">{error}</div> : null}
        <form className="stack" onSubmit={handleSubmit}>
          <label className="field">
            <span>Titulo</span>
            <input className="input" value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} required />
          </label>
          <label className="field">
            <span>Descricao</span>
            <textarea className="textarea" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} />
          </label>
          <label className="field">
            <span>Visibilidade</span>
            <select className="input" value={form.visibility} onChange={(event) => setForm((current) => ({ ...current, visibility: event.target.value }))}>
              <option value="PRIVATE">Privado</option>
              <option value="PUBLIC">Publico</option>
            </select>
          </label>
          <div className="button-row">
            <button className="button" type="submit" disabled={submitting}>
              {submitting ? 'Criando...' : 'Criar projeto'}
            </button>
            <Link className="button secondary" to="/projects">
              Cancelar
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
