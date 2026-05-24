import { useContext, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { createQuestionApi } from '../api/quizApi'
import { AuthContext } from '../auth/auth-context'

function getQuestionFormErrorMessage(status, fallbackMessage) {
  if (status === 403) {
    return 'Acesso negado'
  }

  if (status === 401) {
    return 'Sessão expirada. Faça login novamente.'
  }

  if (status === 404) {
    return 'Quiz não encontrado'
  }

  return fallbackMessage || 'Não foi possível salvar a questão.'
}

export function CreateQuestionPage() {
  const { courseId, moduleId, lessonId } = useParams()
  const navigate = useNavigate()
  const { isTeacher } = useContext(AuthContext)
  const [formData, setFormData] = useState({
    statement: '',
    position: 1,
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  function handleChange(event) {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    try {
      setSubmitting(true)
      setError('')
      await createQuestionApi(courseId, moduleId, lessonId, {
        statement: formData.statement,
        position: Number(formData.position),
      })
      navigate(`/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}/quiz`, { replace: true })
    } catch (requestError) {
      setError(getQuestionFormErrorMessage(requestError.status, requestError.message))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page stack">
      <div className="panel stack">
        <h1>Criar questão</h1>
        <div className="button-row">
          <Link className="button secondary" to={`/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}/quiz`}>
            Voltar para quiz
          </Link>
        </div>
      </div>

      {error ? <div className="message error">{error}</div> : null}

      {!isTeacher ? (
        <div className="panel">Você não possui acesso ao gerenciamento de quiz.</div>
      ) : (
        <form className="panel stack" onSubmit={handleSubmit}>
          <label className="field">
            <span>Enunciado</span>
            <textarea name="statement" value={formData.statement} onChange={handleChange} required rows="5" />
          </label>
          <label className="field">
            <span>Posição</span>
            <input name="position" type="number" value={formData.position} onChange={handleChange} required />
          </label>
          <button className="button" type="submit" disabled={submitting}>
            {submitting ? 'Salvando...' : 'Criar questão'}
          </button>
        </form>
      )}
    </div>
  )
}
