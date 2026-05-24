import { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCatalogCoursesApi } from '../api/catalogApi'
import { AuthContext } from '../auth/auth-context'
import { CourseCover } from '../components/app/CourseCover'

function getCatalogErrorMessage(status, fallbackMessage) {
  if (status === 403) {
    return 'Acesso negado.'
  }

  if (status === 401) {
    return 'Sessao expirada. Faca login novamente.'
  }

  return fallbackMessage || 'Nao foi possivel carregar o catalogo.'
}

export function CatalogPage() {
  const { isStudent, isTeacher, loading: authLoading, profileLoading } = useContext(AuthContext)
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadCatalog() {
      if (authLoading || profileLoading) {
        return
      }

      if (!isStudent && !isTeacher) {
        setLoading(false)
        setCourses([])
        return
      }

      try {
        setLoading(true)
        setError('')
        const response = await getCatalogCoursesApi()

        if (active) {
          setCourses(Array.isArray(response) ? response : [])
        }
      } catch (requestError) {
        if (active) {
          setCourses([])
          setError(getCatalogErrorMessage(requestError.status, requestError.message))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadCatalog()

    return () => {
      active = false
    }
  }, [authLoading, profileLoading, isStudent, isTeacher])

  const canAccessCatalog = isStudent || isTeacher

  if (authLoading || profileLoading) {
    return (
      <div className="page">
        <div className="panel">Carregando catalogo...</div>
      </div>
    )
  }

  return (
    <div className="page stack">
      <div className="panel stack">
        <h1>Catalogo de cursos</h1>
        <p>Lista simples dos cursos publicados disponiveis no backend.</p>
        <div className="button-row">
          <Link className="button secondary" to="/profile">
            Voltar para perfil
          </Link>
          {isTeacher ? (
            <Link className="button secondary" to="/courses">
              Ir para gerenciamento
            </Link>
          ) : null}
        </div>
      </div>

      {error ? <div className="message error">{error}</div> : null}

      {!canAccessCatalog ? (
        <div className="panel">Voce nao possui acesso ao catalogo de cursos.</div>
      ) : null}

      {canAccessCatalog && loading ? (
        <div className="panel">Carregando cursos...</div>
      ) : canAccessCatalog && courses.length ? (
        <div className="stack">
          {courses.map((course) => (
            <div key={course.id} className="panel stack">
              <CourseCover compact coverImageUrl={course.coverImageUrl} title={course.title} />
              <div><strong>Titulo:</strong> {course.title || 'Nenhum titulo disponivel'}</div>
              <div><strong>Descricao:</strong> {course.description || '-'}</div>
              <div><strong>Nivel:</strong> {course.level || '-'}</div>
              <div className="button-row">
                <Link className="button secondary" to={`/catalog/${course.id}`}>
                  Ver detalhes
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : canAccessCatalog ? (
        <div className="panel">Nenhum curso disponivel</div>
      ) : null}
    </div>
  )
}
