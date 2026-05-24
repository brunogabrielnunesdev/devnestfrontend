import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getProjectUpdateApi, updateProjectUpdateApi } from '../api/projectApi'

function getEditProjectUpdateErrorMessage(status, fallbackMessage) {
  if (status === 404) return 'Atualizacao nao encontrada'
  if (status === 401) return 'Sessao expirada. Faca login novamente.'
  if (status === 403) return 'Acesso negado.'
  return fallbackMessage || 'Nao foi possivel carregar esta atualizacao.'
}

export function EditProjectUpdatePage() {
  const { projectId, updateId } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({ title: '', content: '' })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadProjectUpdate() {
      try {
        setLoading(true)
        setError('')
        const response = await getProjectUpdateApi(projectId, updateId)

        if (active) {
          setForm({
            title: response.title ?? '',
            content: response.content ?? '',
          })
        }
      } catch (requestError) {
        if (active) {
          setError(getEditProjectUpdateErrorMessage(requestError.status, requestError.message))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadProjectUpdate()

    return () => {
      active = false
    }
  }, [projectId, updateId])

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      setSubmitting(true)
      setError('')
      await updateProjectUpdateApi(projectId, updateId, form)
      navigate(`/projects/${projectId}`, { replace: true })
    } catch (requestError) {
      setError(getEditProjectUpdateErrorMessage(requestError.status, requestError.message))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="page">
        <div className="panel">Carregando atualizacao...</div>
      </div>
    )
  }

  if (error && !form.title) {
    return (
      <div className="page stack">
        <div className="message error">{error}</div>
        <Link className="button secondary" to={`/projects/${projectId}`}>
          Voltar para projeto
        </Link>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="panel stack">
        <h1>Editar atualizacao</h1>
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
