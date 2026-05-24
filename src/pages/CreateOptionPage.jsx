import { useContext, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { createOptionApi } from '../api/quizApi'
import { AuthContext } from '../auth/auth-context'

function getOptionFormErrorMessage(status, fallbackMessage) {
  if (status === 403) {
    return 'Acesso negado'
  }

  if (status === 401) {
    return 'Sessão expirada. Faça login novamente.'
  }

  if (status === 404) {
    return 'Questão não encontrada'
  }

  return fallbackMessage || 'Não foi possível salvar a opção.'
}

export function CreateOptionPage() {
  const { courseId, moduleId, lessonId, questionId } = useParams()
  const navigate = useNavigate()
  const { isTeacher } = useContext(AuthContext)
  const [formData, setFormData] = useState({
    text: '',
    correct: 'false',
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
      await createOptionApi(courseId, moduleId, lessonId, questionId, {
        text: formData.text,
        correct: formData.correct === 'true',
        position: Number(formData.position),
      })
      navigate(`/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}/quiz`, { replace: true })
    } catch (requestError) {
      setError(getOptionFormErrorMessage(requestError.status, requestError.message))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page stack">
      <div className="panel stack">
        <h1>Criar opção</h1>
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
            <span>Texto</span>
            <textarea name="text" value={formData.text} onChange={handleChange} required rows="4" />
          </label>
          <label className="field">
            <span>É correta?</span>
            <select name="correct" value={formData.correct} onChange={handleChange}>
              <option value="false">Não</option>
              <option value="true">Sim</option>
            </select>
          </label>
          <label className="field">
            <span>Posição</span>
            <input name="position" type="number" value={formData.position} onChange={handleChange} required />
          </label>
          <button className="button" type="submit" disabled={submitting}>
            {submitting ? 'Salvando...' : 'Criar opção'}
          </button>
        </form>
      )}
    </div>
  )
}
