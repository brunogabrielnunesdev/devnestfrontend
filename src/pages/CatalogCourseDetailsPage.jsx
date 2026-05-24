import { useContext, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getCatalogCourseApi } from '../api/catalogApi'
import { enrollInCourseApi, getMyEnrollmentApi } from '../api/studentLearningApi'
import { AuthContext } from '../auth/auth-context'
import { CourseCover } from '../components/app/CourseCover'
import { formatDate } from '../utils/formatDate'

function getCatalogCourseErrorMessage(status, fallbackMessage) {
  if (status === 404) {
    return 'Curso nao encontrado'
  }

  if (status === 403) {
    return 'Acesso negado'
  }

  if (status === 401) {
    return 'Sessao expirada. Faca login novamente.'
  }

  return fallbackMessage || 'Nao foi possivel carregar o curso.'
}

export function CatalogCourseDetailsPage() {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const { isStudent, isTeacher, loading: authLoading, profileLoading } = useContext(AuthContext)
  const [course, setCourse] = useState(null)
  const [enrollment, setEnrollment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [enrolling, setEnrolling] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadCourse() {
      if (authLoading || profileLoading) {
        return
      }

      if (!isStudent && !isTeacher) {
        setLoading(false)
        setCourse(null)
        setEnrollment(null)
        return
      }

      try {
        setLoading(true)
        setError('')
        const response = await getCatalogCourseApi(courseId)

        let enrollmentResponse = null
        if (isStudent) {
          try {
            enrollmentResponse = await getMyEnrollmentApi(courseId)
          } catch (enrollmentError) {
            if (enrollmentError.status !== 404) {
              throw enrollmentError
            }
          }
        }

        if (active) {
          setCourse(response)
          setEnrollment(enrollmentResponse)
        }
      } catch (requestError) {
        if (active) {
          setCourse(null)
          setEnrollment(null)
          setError(getCatalogCourseErrorMessage(requestError.status, requestError.message))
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
  }, [authLoading, profileLoading, courseId, isStudent, isTeacher])

  const canAccessCatalog = isStudent || isTeacher

  async function handleEnroll() {
    try {
      setEnrolling(true)
      setError('')
      await enrollInCourseApi(courseId)
      navigate('/my-courses', { replace: true })
    } catch (requestError) {
      if (requestError.status === 409) {
        try {
          const enrollmentResponse = await getMyEnrollmentApi(courseId)
          setEnrollment(enrollmentResponse)
        } catch {
          // Keep conflict feedback even if lookup fails.
        }
        setError('Voce ja esta matriculado neste curso.')
      } else {
        setError(getCatalogCourseErrorMessage(requestError.status, requestError.message))
      }
    } finally {
      setEnrolling(false)
    }
  }

  if (authLoading || profileLoading || loading) {
    return (
      <div className="page">
        <div className="panel">Carregando...</div>
      </div>
    )
  }

  if (!canAccessCatalog) {
    return (
      <div className="page stack">
        <div className="panel">Voce nao possui acesso ao catalogo de cursos.</div>
        <Link className="button secondary" to="/profile">
          Voltar para perfil
        </Link>
      </div>
    )
  }

  if (!course) {
    return (
      <div className="page stack">
        <div className="message error">{error || 'Curso nao encontrado'}</div>
        <Link className="button secondary" to="/catalog">
          Voltar para catálogo
        </Link>
      </div>
    )
  }

  return (
    <div className="page stack">
      {error ? <div className="message error">{error}</div> : null}
      <div className="panel stack">
        <CourseCover coverImageUrl={course.coverImageUrl} title={course.title} />
        <h1>{course.title || 'Nenhum título disponível'}</h1>
        <div><strong>Descrição:</strong> {course.description || '-'}</div>
        <div><strong>Nível:</strong> {course.level || '-'}</div>
        <div><strong>Criado em:</strong> {formatDate(course.createdAt)}</div>
        <div><strong>Atualizado em:</strong> {formatDate(course.updatedAt)}</div>
        <div className="panel">
          O backend atual não expõe módulos e aulas pelo catálogo. O acesso ao estudo acontece em "Meus cursos" depois da matrícula.
        </div>
        <div className="button-row">
          {isStudent && !enrollment ? (
            <button className="button" type="button" onClick={handleEnroll} disabled={enrolling}>
              {enrolling ? 'Matriculando...' : 'Matricular-se'}
            </button>
          ) : null}
          {isStudent && enrollment ? (
            <Link className="button secondary" to={`/my-courses/${course.id}`}>
              Ir para meu curso
            </Link>
          ) : null}
          <Link className="button secondary" to="/catalog">
            Voltar para catálogo
          </Link>
          {isTeacher ? (
            <Link className="button secondary" to={`/courses/${course.id}`}>
              Abrir gerenciamento
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  )
}
