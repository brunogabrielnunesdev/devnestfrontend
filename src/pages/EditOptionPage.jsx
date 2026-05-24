import { useContext, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getOptionApi, updateOptionApi } from '../api/quizApi'
import { AuthContext } from '../auth/auth-context'

function getEditOptionErrorMessage(status, fallbackMessage) {
  if (status === 403) {
    return 'Acesso negado'
  }

  if (status === 401) {
    return 'Sessão expirada. Faça login novamente.'
  }

  if (status === 404) {
    return 'Opção não encontrada'
  }

  return fallbackMessage || 'Não foi possível carregar a opção.'
}

export function EditOptionPage() {
  const { courseId, moduleId, lessonId, questionId, optionId } = useParams()
  const navigate = useNavigate()
  const { isTeacher } = useContext(AuthContext)
  const [formData, setFormData] = useState({
    text: '',
    correct: 'false',
    position: 1,
  })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadOption() {
      if (!isTeacher) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError('')
        const response = await getOptionApi(courseId, moduleId, lessonId, questionId, optionId)

        if (active) {
          setFormData({
            text: response.text ?? '',
            correct: response.correct ? 'true' : 'false',
            position: response.position ?? 1,
          })
        }
      } catch (requestError) {
        if (active) {
          setError(getEditOptionErrorMessage(requestError.status, requestError.message))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadOption()

    return () => {
      active = false
    }
  }, [courseId, isTeacher, lessonId, moduleId, optionId, questionId])

  function handleChange(event) {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    try {
      setSubmitting(true)
      setError('')
      await updateOptionApi(courseId, moduleId, lessonId, questionId, optionId, {
        text: formData.text,
        correct: formData.correct === 'true',
        position: Number(formData.position),
      })
      navigate(`/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}/quiz`, { replace: true })
    } catch (requestError) {
      setError(getEditOptionErrorMessage(requestError.status, requestError.message))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page stack">
      <div className="panel stack">
        <h1>Editar opção</h1>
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
        <div className="panel">Carregando opção...</div>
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
            {submitting ? 'Salvando...' : 'Salvar alterações'}
          </button>
        </form>
      )}
    </div>
  )
}
