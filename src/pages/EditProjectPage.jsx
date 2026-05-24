import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getProjectApi, updateProjectApi } from '../api/projectApi'

function getEditProjectErrorMessage(status, fallbackMessage) {
  if (status === 404) return 'Projeto nao encontrado'
  if (status === 401) return 'Sessao expirada. Faca login novamente.'
  if (status === 403) return 'Acesso negado.'
  return fallbackMessage || 'Nao foi possivel carregar este projeto.'
}

export function EditProjectPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({ title: '', description: '', status: 'PLANNING', visibility: 'PRIVATE' })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadProject() {
      try {
        setLoading(true)
        setError('')
        const response = await getProjectApi(projectId)

        if (active) {
          setForm({
            title: response.title ?? '',
            description: response.description ?? '',
            status: response.status ?? 'PLANNING',
            visibility: response.visibility ?? 'PRIVATE',
          })
        }
      } catch (requestError) {
        if (active) {
          setError(getEditProjectErrorMessage(requestError.status, requestError.message))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadProject()

    return () => {
      active = false
    }
  }, [projectId])

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      setSubmitting(true)
      setError('')
      await updateProjectApi(projectId, form)
      navigate(`/projects/${projectId}`, { replace: true })
    } catch (requestError) {
      setError(getEditProjectErrorMessage(requestError.status, requestError.message))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="page">
        <div className="panel">Carregando projeto...</div>
      </div>
    )
  }

  if (error && !form.title) {
    return (
      <div className="page stack">
        <div className="message error">{error}</div>
        <Link className="button secondary" to="/projects">
          Voltar para projetos
        </Link>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="panel stack">
        <h1>Editar projeto</h1>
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
            <span>Status</span>
            <select className="input" value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}>
              <option value="PLANNING">Planejamento</option>
              <option value="IN_PROGRESS">Em andamento</option>
              <option value="PAUSED">Pausado</option>
              <option value="COMPLETED">Concluido</option>
            </select>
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
              {submitting ? 'Salvando...' : 'Salvar alteracoes'}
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
