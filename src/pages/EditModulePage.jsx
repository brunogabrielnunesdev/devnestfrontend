import { useContext, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getCourseModuleApi, updateCourseModuleApi } from '../api/moduleApi'
import { AuthContext } from '../auth/auth-context'

function getEditModuleErrorMessage(status, fallbackMessage) {
  if (status === 404) {
    return 'Módulo não encontrado'
  }

  if (status === 403) {
    return 'Acesso negado'
  }

  if (status === 401) {
    return 'Sessão expirada. Faça login novamente.'
  }

  return fallbackMessage || 'Não foi possível carregar este módulo.'
}

export function EditModulePage() {
  const { courseId, moduleId } = useParams()
  const navigate = useNavigate()
  const { isTeacher } = useContext(AuthContext)
  const [form, setForm] = useState({ title: '', description: '', position: 1 })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadModule() {
      if (!isTeacher) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError('')
        const response = await getCourseModuleApi(courseId, moduleId)

        if (active) {
          setForm({
            title: response.title ?? '',
            description: response.description ?? '',
            position: response.position ?? 1,
          })
        }
      } catch (requestError) {
        if (active) {
          setError(getEditModuleErrorMessage(requestError.status, requestError.message))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadModule()

    return () => {
      active = false
    }
  }, [courseId, isTeacher, moduleId])

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      setSubmitting(true)
      setError('')
      await updateCourseModuleApi(courseId, moduleId, {
        ...form,
        position: Number(form.position),
      })
      navigate(`/courses/${courseId}/modules`, { replace: true })
    } catch (requestError) {
      setError(getEditModuleErrorMessage(requestError.status, requestError.message))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="page">
        <div className="panel">Carregando módulo...</div>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="panel stack">
        <h1>Editar módulo</h1>
        {error ? <div className="message error">{error}</div> : null}
        {!isTeacher ? <div className="panel">Você não possui acesso ao gerenciamento de módulos.</div> : null}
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
              <span>Posição</span>
              <input className="input" type="number" value={form.position} onChange={(event) => setForm((current) => ({ ...current, position: event.target.value }))} />
            </label>
            <div className="button-row">
              <button className="button" type="submit" disabled={submitting}>
                {submitting ? 'Salvando...' : 'Salvar alterações'}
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
