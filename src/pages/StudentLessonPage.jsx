import { useContext, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { createStudentLessonCommentApi, getStudentLessonCommentsApi } from '../api/studentCommentApi'
import { completeLessonApi, getCourseLearningContentApi, getCourseProgressApi } from '../api/studentLearningApi'
import { getStudentQuizApi, getStudentQuizAttemptsApi, submitStudentQuizAttemptApi } from '../api/studentQuizApi'
import { AuthContext } from '../auth/auth-context'
import { formatDate } from '../utils/formatDate'
import { getVideoEmbedType, getVideoEmbedUrl } from '../utils/videoEmbed'

function getStudentLessonErrorMessage(status, fallbackMessage) {
  if (status === 404) {
    return 'Aula nao encontrada'
  }

  if (status === 403) {
    return 'Acesso negado'
  }

  if (status === 401) {
    return 'Sessao expirada. Faca login novamente.'
  }

  if (status === 409) {
    return fallbackMessage || 'A operacao nao pode ser concluida.'
  }

  return fallbackMessage || 'Nao foi possivel carregar a aula.'
}

function findLessonContext(learningContent, targetLessonId) {
  if (!learningContent) {
    return { course: null, module: null, lesson: null, previousLesson: null, nextLesson: null }
  }

  const orderedLessons = []
  let parentModule = null
  let currentLesson = null

  learningContent.modules.forEach((module) => {
    module.lessons.forEach((lesson) => {
      orderedLessons.push({ module, lesson })
      if (lesson.lessonId === targetLessonId) {
        parentModule = module
        currentLesson = lesson
      }
    })
  })

  const currentIndex = orderedLessons.findIndex((item) => item.lesson.lessonId === targetLessonId)

  return {
    course: learningContent,
    module: parentModule,
    lesson: currentLesson,
    previousLesson: currentIndex > 0 ? orderedLessons[currentIndex - 1].lesson : null,
    nextLesson: currentIndex >= 0 && currentIndex < orderedLessons.length - 1 ? orderedLessons[currentIndex + 1].lesson : null,
  }
}

export function StudentLessonPage() {
  const { courseId, lessonId } = useParams()
  const { isStudent, loading: authLoading, profileLoading } = useContext(AuthContext)
  const [learningContent, setLearningContent] = useState(null)
  const [progress, setProgress] = useState(null)
  const [quiz, setQuiz] = useState(null)
  const [attempts, setAttempts] = useState([])
  const [comments, setComments] = useState([])
  const [answers, setAnswers] = useState({})
  const [commentForm, setCommentForm] = useState({ content: '', rating: 1 })
  const [loading, setLoading] = useState(true)
  const [submittingQuiz, setSubmittingQuiz] = useState(false)
  const [submittingComment, setSubmittingComment] = useState(false)
  const [completingLesson, setCompletingLesson] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const lessonContext = useMemo(() => findLessonContext(learningContent, lessonId), [learningContent, lessonId])
  const videoType = getVideoEmbedType(lessonContext.lesson?.videoUrl)
  const videoEmbedUrl = getVideoEmbedUrl(lessonContext.lesson?.videoUrl)
  const allQuestionsAnswered = !quiz || quiz.questions.every((question) => Boolean(answers[question.id]))

  useEffect(() => {
    let active = true

    async function loadStudentLesson() {
      if (authLoading || profileLoading) {
        return
      }

      if (!isStudent) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError('')
        setSuccess('')
        setComments([])
        setAttempts([])
        setQuiz(null)
        setLearningContent(null)

        const [learningContentResponse, progressResponse, attemptsResponse, commentsResponse] = await Promise.all([
          getCourseLearningContentApi(courseId),
          getCourseProgressApi(courseId),
          getStudentQuizAttemptsApi(courseId, lessonId).catch((requestError) => {
            if (requestError.status === 404) return []
            throw requestError
          }),
          getStudentLessonCommentsApi(courseId, lessonId).catch((requestError) => {
            if (requestError.status === 404) return []
            throw requestError
          }),
        ])

        let quizResponse = null
        try {
          quizResponse = await getStudentQuizApi(courseId, lessonId)
        } catch (requestError) {
          if (requestError.status !== 404) throw requestError
        }

        if (active) {
          setLearningContent(learningContentResponse)
          setProgress(progressResponse)
          setAttempts(Array.isArray(attemptsResponse) ? attemptsResponse : [])
          setComments(Array.isArray(commentsResponse) ? commentsResponse : [])
          setQuiz(quizResponse)
          setAnswers({})
        }
      } catch (requestError) {
        if (active) {
          setError(getStudentLessonErrorMessage(requestError.status, requestError.message))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadStudentLesson()

    return () => {
      active = false
    }
  }, [authLoading, profileLoading, courseId, isStudent, lessonId])

  function handleAnswerChange(questionId, optionId) {
    setAnswers((current) => ({ ...current, [questionId]: optionId }))
  }

  async function handleCompleteLesson() {
    try {
      setCompletingLesson(true)
      setError('')
      setSuccess('')
      await completeLessonApi(courseId, lessonId)
      const [learningContentResponse, progressResponse] = await Promise.all([
        getCourseLearningContentApi(courseId),
        getCourseProgressApi(courseId),
      ])
      setLearningContent(learningContentResponse)
      setProgress(progressResponse)
      setSuccess('Aula concluída com sucesso.')
    } catch (requestError) {
      setError(getStudentLessonErrorMessage(requestError.status, requestError.message))
    } finally {
      setCompletingLesson(false)
    }
  }

  async function handleSubmitQuiz(event) {
    event.preventDefault()
    if (!quiz) return

    try {
      setSubmittingQuiz(true)
      setError('')
      setSuccess('')
      const payload = {
        answers: quiz.questions.map((question) => ({
          questionId: question.id,
          selectedOptionId: answers[question.id],
        })),
      }
      await submitStudentQuizAttemptApi(courseId, lessonId, payload)
      const [attemptsResponse, learningContentResponse] = await Promise.all([
        getStudentQuizAttemptsApi(courseId, lessonId),
        getCourseLearningContentApi(courseId),
      ])
      setAttempts(Array.isArray(attemptsResponse) ? attemptsResponse : [])
      setLearningContent(learningContentResponse)
      setSuccess('Tentativa enviada com sucesso.')
    } catch (requestError) {
      setError(getStudentLessonErrorMessage(requestError.status, requestError.message))
    } finally {
      setSubmittingQuiz(false)
    }
  }

  async function handleSubmitComment(event) {
    event.preventDefault()

    try {
      setSubmittingComment(true)
      setError('')
      setSuccess('')
      const response = await createStudentLessonCommentApi(courseId, lessonId, {
        content: commentForm.content,
        rating: Number(commentForm.rating),
      })
      setComments((current) => [response, ...current])
      setCommentForm({ content: '', rating: 1 })
      setSuccess('Comentário enviado com sucesso.')
    } catch (requestError) {
      setError(getStudentLessonErrorMessage(requestError.status, requestError.message))
    } finally {
      setSubmittingComment(false)
    }
  }

  if (authLoading || profileLoading || loading) {
    return (
      <div className="page">
        <div className="panel">Carregando...</div>
      </div>
    )
  }

  if (!isStudent) {
    return (
      <div className="page stack">
        <div className="panel">Você não possui acesso ao fluxo do aluno.</div>
        <Link className="button secondary" to="/profile">
          Voltar para perfil
        </Link>
      </div>
    )
  }

  if (!lessonContext.lesson || !lessonContext.module || !lessonContext.course) {
    return (
      <div className="page stack">
        <div className="message error">{error || 'Aula nao encontrada'}</div>
        <Link className="button secondary" to={`/my-courses/${courseId}`}>
          Voltar para curso
        </Link>
      </div>
    )
  }

  return (
    <div className="page stack">
      {error ? <div className="message error">{error}</div> : null}
      {success ? <div className="message success">{success}</div> : null}

      <div className="panel stack">
        <h1>{lessonContext.course.title || 'Curso sem título'}</h1>
        <div><strong>Módulo:</strong> {lessonContext.module.title || 'Módulo sem título'}</div>
        <div><strong>Aula:</strong> {lessonContext.lesson.title || 'Aula sem título'}</div>
        <div><strong>Descrição da aula:</strong> {lessonContext.lesson.description || '-'}</div>
        <div><strong>Conteúdo da aula:</strong> {lessonContext.lesson.content || '-'}</div>
        <div><strong>Status:</strong> {lessonContext.lesson.completed ? 'Concluída' : 'Pendente'}</div>
        <div className="stack">
          <h2>Vídeo</h2>
          {(videoType === 'youtube' || videoType === 'vimeo') && videoEmbedUrl ? (
            <iframe
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="aspect-video w-full rounded-[var(--radius-sm)] border border-[var(--border-base)]"
              src={videoEmbedUrl}
              title={`Vídeo da aula ${lessonContext.lesson.title || ''}`.trim()}
            />
          ) : null}
          {videoType === 'mp4' && videoEmbedUrl ? (
            <video
              className="aspect-video w-full rounded-[var(--radius-sm)] border border-[var(--border-base)]"
              controls
              src={videoEmbedUrl}
            />
          ) : null}
          {!lessonContext.lesson.videoUrl ? <div>Esta aula ainda não possui vídeo.</div> : null}
          {lessonContext.lesson.videoUrl && !videoEmbedUrl ? <div>Não foi possível exibir este vídeo.</div> : null}
        </div>
        {progress ? (
          <>
            <div><strong>Total de aulas do curso:</strong> {progress.totalLessons}</div>
            <div><strong>Aulas concluídas:</strong> {progress.completedLessons}</div>
          </>
        ) : null}
        <div className="button-row">
          <Link className="button secondary" to={`/my-courses/${courseId}`}>
            Voltar para curso
          </Link>
          {lessonContext.previousLesson ? (
            <Link className="button secondary" to={`/my-courses/${courseId}/lessons/${lessonContext.previousLesson.lessonId}`}>
              Aula anterior
            </Link>
          ) : null}
          {lessonContext.nextLesson ? (
            <Link className="button secondary" to={`/my-courses/${courseId}/lessons/${lessonContext.nextLesson.lessonId}`}>
              Próxima aula
            </Link>
          ) : null}
        </div>
        {!lessonContext.lesson.completed ? (
          <button className="button" type="button" onClick={handleCompleteLesson} disabled={completingLesson}>
            {completingLesson ? 'Salvando...' : 'Marcar como concluída'}
          </button>
        ) : (
          <div>Aula concluída</div>
        )}
      </div>

      <div className="panel stack">
        <h2>Quiz</h2>
        {quiz ? (
          <>
            <div><strong>Título:</strong> {quiz.title || 'Quiz sem título'}</div>
            <div><strong>Nota mínima:</strong> {quiz.passingScore}</div>
            <div><strong>Máximo de tentativas:</strong> {quiz.maxAttempts}</div>
            <form className="stack" onSubmit={handleSubmitQuiz}>
              {quiz.questions.map((question) => (
                <div key={question.id} className="panel stack">
                  <div><strong>{question.statement || 'Pergunta sem enunciado'}</strong></div>
                  {question.options.map((option) => (
                    <label key={option.id} className="field">
                      <span>
                        <input
                          type="radio"
                          name={`question-${question.id}`}
                          value={option.id}
                          checked={answers[question.id] === option.id}
                          onChange={() => handleAnswerChange(question.id, option.id)}
                        />{' '}
                        {option.text}
                      </span>
                    </label>
                  ))}
                </div>
              ))}
              <button className="button" type="submit" disabled={submittingQuiz || !allQuestionsAnswered}>
                {submittingQuiz ? 'Enviando...' : 'Enviar tentativa'}
              </button>
            </form>
          </>
        ) : (
          <div>Nenhum quiz disponível</div>
        )}
      </div>

      <div className="panel stack">
        <h2>Tentativas</h2>
        {attempts.length ? (
          <div className="stack">
            {attempts.map((attempt) => (
              <div key={attempt.id} className="panel stack">
                <div><strong>Tentativa:</strong> {attempt.attemptNumber}</div>
                <div><strong>Pontuação:</strong> {attempt.score}</div>
                <div><strong>Aprovado:</strong> {attempt.passed ? 'Sim' : 'Nao'}</div>
                <div><strong>Tentativas restantes:</strong> {attempt.remainingAttempts}</div>
              </div>
            ))}
          </div>
        ) : (
          <div>Nenhuma tentativa encontrada</div>
        )}
      </div>

      <div className="panel stack">
        <h2>Comentários</h2>
        <form className="stack" onSubmit={handleSubmitComment}>
          <label className="field">
            <span>Conteúdo</span>
            <textarea
              className="textarea"
              value={commentForm.content}
              onChange={(event) => setCommentForm((current) => ({ ...current, content: event.target.value }))}
              rows="4"
              required
            />
          </label>
          <label className="field">
            <span>Nota (1 a 10)</span>
            <input
              className="input"
              type="number"
              min="1"
              max="10"
              value={commentForm.rating}
              onChange={(event) => setCommentForm((current) => ({ ...current, rating: event.target.value }))}
              required
            />
          </label>
          <button className="button" type="submit" disabled={submittingComment}>
            {submittingComment ? 'Enviando...' : 'Enviar comentário'}
          </button>
        </form>

        {comments.length ? (
          <div className="stack">
            {comments.map((comment) => (
              <div key={comment.id} className="panel stack">
                <div><strong>Aluno:</strong> {comment.studentDisplayName || 'Aluno'}</div>
                <div><strong>Nota:</strong> {comment.rating}</div>
                <div><strong>Conteúdo:</strong> {comment.content}</div>
                <div><strong>Criado em:</strong> {formatDate(comment.createdAt)}</div>
              </div>
            ))}
          </div>
        ) : (
          <div>Nenhum comentário ainda</div>
        )}
      </div>
    </div>
  )
}
