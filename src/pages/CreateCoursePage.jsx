import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createCourseApi } from '../api/courseApi'

export function CreateCoursePage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ title: '', description: '', level: '', coverImageUrl: '' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      setSubmitting(true)
      setError('')
      await createCourseApi({
        ...form,
        coverImageUrl: form.coverImageUrl.trim() || null,
      })
      navigate('/courses', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page">
      <div className="panel stack">
        <h1>Criar curso</h1>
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
              {submitting ? 'Criando...' : 'Criar curso'}
            </button>
            <Link className="button secondary" to="/courses">
              Cancelar
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
