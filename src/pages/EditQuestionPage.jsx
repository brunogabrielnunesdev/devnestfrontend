import { useContext, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getQuestionApi, updateQuestionApi } from '../api/quizApi'
import { AuthContext } from '../auth/auth-context'

function getEditQuestionErrorMessage(status, fallbackMessage) {
  if (status === 403) {
    return 'Acesso negado'
  }

  if (status === 401) {
    return 'Sessão expirada. Faça login novamente.'
  }

  if (status === 404) {
    return 'Questão não encontrada'
  }

  return fallbackMessage || 'Não foi possível carregar a questão.'
}

export function EditQuestionPage() {
  const { courseId, moduleId, lessonId, questionId } = useParams()
  const navigate = useNavigate()
  const { isTeacher } = useContext(AuthContext)
  const [formData, setFormData] = useState({
    statement: '',
    position: 1,
  })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadQuestion() {
      if (!isTeacher) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError('')
        const response = await getQuestionApi(courseId, moduleId, lessonId, questionId)

        if (active) {
          setFormData({
            statement: response.statement ?? '',
            position: response.position ?? 1,
          })
        }
      } catch (requestError) {
        if (active) {
          setError(getEditQuestionErrorMessage(requestError.status, requestError.message))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadQuestion()

    return () => {
      active = false
    }
  }, [courseId, isTeacher, lessonId, moduleId, questionId])

  function handleChange(event) {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    try {
      setSubmitting(true)
      setError('')
      await updateQuestionApi(courseId, moduleId, lessonId, questionId, {
        statement: formData.statement,
        position: Number(formData.position),
      })
      navigate(`/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}/quiz`, { replace: true })
    } catch (requestError) {
      setError(getEditQuestionErrorMessage(requestError.status, requestError.message))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page stack">
      <div className="panel stack">
        <h1>Editar questão</h1>
        <div className="button-row">
          <Link className="button secondary" to={`/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}/quiz`}>
            Voltar para quiz
          </Link>
        </div>
      </div>

      {error ? <div className="message error">{error}</div> : null}

      {!isTeacher ? (
        <div className="panel">Você não possui acesso ao gerenciamento de quiz.</div>
      ) : loading ? (
        <div className="panel">Carregando questão...</div>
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
            {submitting ? 'Salvando...' : 'Salvar alterações'}
          </button>
        </form>
      )}
    </div>
  )
}
