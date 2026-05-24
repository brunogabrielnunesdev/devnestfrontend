import { useContext, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  deleteOptionApi,
  deleteQuestionApi,
  deleteQuizApi,
  getOptionsApi,
  getQuestionsApi,
  getQuizApi,
} from '../api/quizApi'
import { AuthContext } from '../auth/auth-context'

function getQuizPageErrorMessage(status, fallbackMessage) {
  if (status === 403) {
    return 'Acesso negado'
  }

  if (status === 401) {
    return 'Sessao expirada. Faca login novamente.'
  }

  if (status === 404) {
    return 'Recurso nao encontrado'
  }

  return fallbackMessage || 'Nao foi possivel carregar o quiz.'
}

export function LessonQuizPage() {
  const { courseId, moduleId, lessonId } = useParams()
  const navigate = useNavigate()
  const { isTeacher, profileLoading } = useContext(AuthContext)
  const [quiz, setQuiz] = useState(null)
  const [questions, setQuestions] = useState([])
  const [optionsByQuestionId, setOptionsByQuestionId] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingQuiz, setDeletingQuiz] = useState(false)
  const [deletingQuestionId, setDeletingQuestionId] = useState(null)
  const [deletingOptionId, setDeletingOptionId] = useState(null)

  useEffect(() => {
    let active = true

    async function loadQuizData() {
      if (profileLoading) {
        return
      }

      if (!isTeacher) {
        setLoading(false)
        setQuiz(null)
        setQuestions([])
        setOptionsByQuestionId({})
        return
      }

      try {
        setLoading(true)
        setError('')

        let quizResponse = null

        try {
          quizResponse = await getQuizApi(courseId, moduleId, lessonId)
        } catch (quizError) {
          if (quizError.status === 404) {
            if (active) {
              setQuiz(null)
              setQuestions([])
              setOptionsByQuestionId({})
            }
            return
          }

          throw quizError
        }

        const questionList = await getQuestionsApi(courseId, moduleId, lessonId)
        const optionEntries = await Promise.all(
          questionList.map(async (question) => [question.id, await getOptionsApi(courseId, moduleId, lessonId, question.id)]),
        )

        if (active) {
          setQuiz(quizResponse)
          setQuestions(Array.isArray(questionList) ? questionList : [])
          setOptionsByQuestionId(Object.fromEntries(optionEntries))
        }
      } catch (requestError) {
        if (active) {
          setQuiz(null)
          setQuestions([])
          setOptionsByQuestionId({})
          setError(getQuizPageErrorMessage(requestError.status, requestError.message))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadQuizData()

    return () => {
      active = false
    }
  }, [courseId, isTeacher, lessonId, moduleId, profileLoading])

  async function handleDeleteQuiz() {
    try {
      setDeletingQuiz(true)
      setError('')
      await deleteQuizApi(courseId, moduleId, lessonId)
      setQuiz(null)
      setQuestions([])
      setOptionsByQuestionId({})
      navigate(`/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}/quiz`, { replace: true })
    } catch (requestError) {
      setError(getQuizPageErrorMessage(requestError.status, requestError.message))
    } finally {
      setDeletingQuiz(false)
    }
  }

  async function handleDeleteQuestion(questionId) {
    try {
      setDeletingQuestionId(questionId)
      setError('')
      await deleteQuestionApi(courseId, moduleId, lessonId, questionId)
      setQuestions((current) => current.filter((item) => item.id !== questionId))
      setOptionsByQuestionId((current) => {
        const next = { ...current }
        delete next[questionId]
        return next
      })
      navigate(`/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}/quiz`, { replace: true })
    } catch (requestError) {
      setError(getQuizPageErrorMessage(requestError.status, requestError.message))
    } finally {
      setDeletingQuestionId(null)
    }
  }

  async function handleDeleteOption(questionId, optionId) {
    try {
      setDeletingOptionId(optionId)
      setError('')
      await deleteOptionApi(courseId, moduleId, lessonId, questionId, optionId)
      setOptionsByQuestionId((current) => ({
        ...current,
        [questionId]: (current[questionId] || []).filter((item) => item.id !== optionId),
      }))
      navigate(`/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}/quiz`, { replace: true })
    } catch (requestError) {
      setError(getQuizPageErrorMessage(requestError.status, requestError.message))
    } finally {
      setDeletingOptionId(null)
    }
  }

  if (profileLoading) {
    return (
      <div className="page">
        <div className="panel">Carregando quiz...</div>
      </div>
    )
  }

  return (
    <div className="page stack">
      <div className="panel stack">
        <h1>Quiz da aula</h1>
        <p>Gerencie quiz, questoes e opcoes da aula selecionada.</p>
        <div className="button-row">
          {!quiz && isTeacher ? (
            <Link className="button" to={`/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}/quiz/new`}>
              Criar quiz
            </Link>
          ) : null}
          {quiz && isTeacher ? (
            <>
              <Link className="button secondary" to={`/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}/quiz/edit`}>
                Editar quiz
              </Link>
              <Link className="button secondary" to={`/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}/quiz/questions/new`}>
                Criar questao
              </Link>
              <button className="button" type="button" onClick={handleDeleteQuiz} disabled={deletingQuiz}>
                {deletingQuiz ? 'Removendo...' : 'Deletar quiz'}
              </button>
            </>
          ) : null}
          <Link className="button secondary" to={`/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}`}>
            Voltar para aula
          </Link>
        </div>
      </div>

      {error ? <div className="message error">{error}</div> : null}

      {!isTeacher ? (
        <div className="panel">Voce nao possui acesso ao gerenciamento de quiz.</div>
      ) : null}

      {isTeacher && loading ? <div className="panel">Carregando quiz...</div> : null}

      {isTeacher && !loading && !quiz ? (
        <div className="panel">Nenhum quiz encontrado.</div>
      ) : null}

      {isTeacher && !loading && quiz ? (
        <>
          <div className="panel stack">
            <h2>{quiz.title || 'Quiz sem titulo'}</h2>
            <div><strong>Nota minima:</strong> {quiz.passingScore}</div>
            <div><strong>Maximo de tentativas:</strong> {quiz.maxAttempts}</div>
            <div><strong>Maximo de questoes:</strong> {quiz.maxQuestions}</div>
          </div>

          {questions.length ? (
            <div className="stack">
              {questions.map((question) => {
                const options = optionsByQuestionId[question.id] || []

                return (
                  <div key={question.id} className="panel stack">
                    <div><strong>Questao:</strong> {question.statement || 'Sem enunciado'}</div>
                    <div><strong>Posicao:</strong> {question.position}</div>
                    <div className="button-row">
                      <Link
                        className="button secondary"
                        to={`/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}/quiz/questions/${question.id}/edit`}
                      >
                        Editar questao
                      </Link>
                      <Link
                        className="button secondary"
                        to={`/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}/quiz/questions/${question.id}/options/new`}
                      >
                        Criar opcao
                      </Link>
                      <button
                        className="button"
                        type="button"
                        onClick={() => handleDeleteQuestion(question.id)}
                        disabled={deletingQuestionId === question.id}
                      >
                        {deletingQuestionId === question.id ? 'Removendo...' : 'Deletar questao'}
                      </button>
                    </div>

                    {options.length ? (
                      <div className="stack">
                        {options.map((option) => (
                          <div key={option.id} className="panel stack">
                            <div><strong>Opcao:</strong> {option.text || 'Sem texto'}</div>
                            <div><strong>Correta:</strong> {option.correct ? 'Sim' : 'Nao'}</div>
                            <div><strong>Posicao:</strong> {option.position}</div>
                            <div className="button-row">
                              <Link
                                className="button secondary"
                                to={`/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}/quiz/questions/${question.id}/options/${option.id}/edit`}
                              >
                                Editar opcao
                              </Link>
                              <button
                                className="button"
                                type="button"
                                onClick={() => handleDeleteOption(question.id, option.id)}
                                disabled={deletingOptionId === option.id}
                              >
                                {deletingOptionId === option.id ? 'Removendo...' : 'Deletar opcao'}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="panel">Nenhuma opcao encontrada.</div>
                    )}
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="panel">Nenhuma questao encontrada.</div>
          )}
        </>
      ) : null}
    </div>
  )
}
