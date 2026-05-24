import { useContext, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getQuizApi, updateQuizApi } from '../api/quizApi'
import { AuthContext } from '../auth/auth-context'

function getEditQuizErrorMessage(status, fallbackMessage) {
  if (status === 403) {
    return 'Acesso negado'
  }

  if (status === 401) {
    return 'Sessão expirada. Faça login novamente.'
  }

  if (status === 404) {
    return 'Quiz não encontrado'
  }

  if (status === 400) {
    return fallbackMessage || 'Revise os campos do quiz e tente novamente.'
  }

  return fallbackMessage || 'Não foi possível carregar o quiz.'
}

export function EditQuizPage() {
  const { courseId, moduleId, lessonId } = useParams()
  const navigate = useNavigate()
  const { isTeacher } = useContext(AuthContext)
  const [formData, setFormData] = useState({
    title: '',
    passingScore: 70,
    maxAttempts: 1,
    maxQuestions: 10,
  })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadQuiz() {
      if (!isTeacher) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError('')
        const response = await getQuizApi(courseId, moduleId, lessonId)

        if (active) {
          setFormData({
            title: response.title ?? '',
            passingScore: response.passingScore ?? 70,
            maxAttempts: response.maxAttempts ?? 1,
            maxQuestions: response.maxQuestions ?? 10,
          })
        }
      } catch (requestError) {
        if (active) {
          setError(getEditQuizErrorMessage(requestError.status, requestError.message))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadQuiz()

    return () => {
      active = false
    }
  }, [courseId, isTeacher, lessonId, moduleId])

  function handleChange(event) {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    try {
      setSubmitting(true)
      setError('')
      await updateQuizApi(courseId, moduleId, lessonId, {
        title: formData.title,
        passingScore: Number(formData.passingScore),
        maxAttempts: Number(formData.maxAttempts),
        maxQuestions: Number(formData.maxQuestions),
      })
      navigate(`/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}/quiz`, { replace: true })
    } catch (requestError) {
      setError(getEditQuizErrorMessage(requestError.status, requestError.message))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page stack">
      <div className="panel stack">
        <h1>Editar quiz</h1>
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
        <div className="panel">Carregando quiz...</div>
      ) : (
        <form className="panel stack" onSubmit={handleSubmit}>
          <label className="field">
            <span>Título</span>
            <input className="input" name="title" type="text" value={formData.title} onChange={handleChange} required maxLength={160} />
          </label>
          <label className="field">
            <span>Nota mínima</span>
            <input className="input" name="passingScore" type="number" min="0" max="100" value={formData.passingScore} onChange={handleChange} required />
          </label>
          <label className="field">
            <span>Máx. tentativas</span>
            <input className="input" name="maxAttempts" type="number" min="1" max="10" value={formData.maxAttempts} onChange={handleChange} required />
          </label>
          <label className="field">
            <span>Máx. questões</span>
            <input className="input" name="maxQuestions" type="number" min="1" max="50" value={formData.maxQuestions} onChange={handleChange} required />
          </label>
          <div className="text-sm text-[var(--text-soft)]">
            Regras atuais: nota de 0 a 100, até 10 tentativas e até 50 questões.
          </div>
          <button className="button" type="submit" disabled={submitting}>
            {submitting ? 'Salvando...' : 'Salvar alterações'}
          </button>
        </form>
      )}
    </div>
  )
}
