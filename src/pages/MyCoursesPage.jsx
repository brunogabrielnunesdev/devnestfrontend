import { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCatalogCoursesApi } from '../api/catalogApi'
import { getMyEnrollmentsApi } from '../api/studentLearningApi'
import { AuthContext } from '../auth/auth-context'
import { CourseCover } from '../components/app/CourseCover'
import { formatDate } from '../utils/formatDate'

function getMyCoursesErrorMessage(status, fallbackMessage) {
  if (status === 403) {
    return 'Acesso negado'
  }

  if (status === 401) {
    return 'Sessao expirada. Faca login novamente.'
  }

  return fallbackMessage || 'Nao foi possivel carregar seus cursos.'
}

export function MyCoursesPage() {
  const { isStudent, loading: authLoading, profileLoading } = useContext(AuthContext)
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadMyCourses() {
      if (authLoading || profileLoading) {
        return
      }

      if (!isStudent) {
        setLoading(false)
        setCourses([])
        return
      }

      try {
        setLoading(true)
        setError('')
        const [enrollments, catalogCourses] = await Promise.all([
          getMyEnrollmentsApi(),
          getCatalogCoursesApi(),
        ])

        const coursesById = new Map(catalogCourses.map((course) => [course.id, course]))
        const merged = enrollments.map((enrollment) => ({
          enrollment,
          course: coursesById.get(enrollment.courseId) ?? null,
        }))

        if (active) {
          setCourses(merged)
        }
      } catch (requestError) {
        if (active) {
          setCourses([])
          setError(getMyCoursesErrorMessage(requestError.status, requestError.message))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadMyCourses()

    return () => {
      active = false
    }
  }, [authLoading, profileLoading, isStudent])

  if (authLoading || profileLoading) {
    return (
      <div className="page">
        <div className="panel">Carregando...</div>
      </div>
    )
  }

  return (
    <div className="page stack">
      <div className="panel stack">
        <h1>Meus cursos</h1>
        <div className="button-row">
          <Link className="button secondary" to="/profile">
            Voltar para perfil
          </Link>
          <Link className="button secondary" to="/catalog">
            Ir para catálogo
          </Link>
        </div>
      </div>

      {error ? <div className="message error">{error}</div> : null}

      {!isStudent ? (
        <div className="panel">Voce nao possui acesso aos cursos do aluno.</div>
      ) : null}

      {isStudent && loading ? (
        <div className="panel">Carregando...</div>
      ) : isStudent && courses.length ? (
        <div className="stack">
          {courses.map(({ enrollment, course }) => (
            <div key={enrollment.id} className="panel stack">
              <CourseCover compact coverImageUrl={course?.coverImageUrl} title={course?.title} />
              <div><strong>Título:</strong> {course?.title || 'Nenhum título disponível'}</div>
              <div><strong>Status da matrícula:</strong> {enrollment.status || '-'}</div>
              <div><strong>Matriculado em:</strong> {formatDate(enrollment.enrolledAt)}</div>
              <div className="button-row">
                <Link className="button secondary" to={`/my-courses/${enrollment.courseId}`}>
                  Ver curso
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : isStudent ? (
        <div className="panel">Você ainda não está matriculado em nenhum curso</div>
      ) : null}
    </div>
  )
}
