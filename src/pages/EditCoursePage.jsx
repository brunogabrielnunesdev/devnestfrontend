import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getCourseApi, updateCourseApi } from '../api/courseApi'

function getEditCourseErrorMessage(status, fallbackMessage) {
  if (status === 404) {
    return 'Curso não encontrado'
  }

  if (status === 403) {
    return 'Acesso negado. Você não pode editar este curso.'
  }

  return fallbackMessage || 'Não foi possível carregar este curso.'
}

export function EditCoursePage() {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({ title: '', description: '', level: '', coverImageUrl: '' })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadCourse() {
      try {
        setLoading(true)
        setError('')
        const response = await getCourseApi(courseId)

        if (active) {
          setForm({
            title: response.title ?? '',
            description: response.description ?? '',
            level: response.level ?? '',
            coverImageUrl: response.coverImageUrl ?? '',
          })
        }
      } catch (requestError) {
        if (active) {
          setError(getEditCourseErrorMessage(requestError.status, requestError.message))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadCourse()

    return () => {
      active = false
    }
  }, [courseId])

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      setSubmitting(true)
      setError('')
      await updateCourseApi(courseId, {
        ...form,
        coverImageUrl: form.coverImageUrl.trim() || null,
      })
      navigate(`/courses/${courseId}`, { replace: true })
    } catch (requestError) {
      setError(getEditCourseErrorMessage(requestError.status, requestError.message))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="page">
        <div className="panel">Carregando curso...</div>
      </div>
    )
  }

  if (error && !form.title) {
    return (
      <div className="page stack">
        <div className="message error">{error}</div>
        <Link className="button secondary" to="/courses">
          Voltar para cursos
        </Link>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="panel stack">
        <h1>Editar curso</h1>
        {error ? <div className="message error">{error}</div> : null}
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
            <span>Nível</span>
            <input className="input" value={form.level} onChange={(event) => setForm((current) => ({ ...current, level: event.target.value }))} />
          </label>
          <label className="field">
            <span>URL da imagem de capa</span>
            <input className="input" type="url" value={form.coverImageUrl} onChange={(event) => setForm((current) => ({ ...current, coverImageUrl: event.target.value }))} />
          </label>
          <div className="button-row">
            <button className="button" type="submit" disabled={submitting}>
              {submitting ? 'Salvando...' : 'Salvar alterações'}
            </button>
            <Link className="button secondary" to={`/courses/${courseId}`}>
              Cancelar
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
