import { useContext, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { deleteCourseModuleApi, getCourseModulesApi } from '../api/moduleApi'
import { AuthContext } from '../auth/auth-context'

function getCourseModulesErrorMessage(status, fallbackMessage) {
  if (status === 404) {
    return 'Curso nao encontrado'
  }

  if (status === 403) {
    return 'Acesso negado'
  }

  if (status === 401) {
    return 'Sessao expirada. Faca login novamente.'
  }

  return fallbackMessage || 'Nao foi possivel carregar os modulos.'
}

export function CourseModulesPage() {
  const { courseId } = useParams()
  const { isTeacher, profileLoading } = useContext(AuthContext)
  const [modules, setModules] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    let active = true

    async function loadModules() {
      if (profileLoading) {
        return
      }

      if (!isTeacher) {
        setLoading(false)
        setModules([])
        return
      }

      try {
        setLoading(true)
        setError('')
        const response = await getCourseModulesApi(courseId)

        if (active) {
          setModules(Array.isArray(response) ? response : [])
        }
      } catch (requestError) {
        if (active) {
          setModules([])
          setError(getCourseModulesErrorMessage(requestError.status, requestError.message))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadModules()

    return () => {
      active = false
    }
  }, [courseId, isTeacher, profileLoading])

  async function handleDelete(moduleId) {
    try {
      setDeletingId(moduleId)
      setError('')
      await deleteCourseModuleApi(courseId, moduleId)
      setModules((current) => current.filter((item) => item.id !== moduleId))
    } catch (requestError) {
      setError(getCourseModulesErrorMessage(requestError.status, requestError.message))
    } finally {
      setDeletingId(null)
    }
  }

  if (profileLoading) {
    return (
      <div className="page">
        <div className="panel">Carregando modulos...</div>
      </div>
    )
  }

  return (
    <div className="page stack">
      <div className="panel stack">
        <h1>Modulos do curso</h1>
        <p>Gerencie os modulos do curso selecionado.</p>
        <div className="button-row">
          {isTeacher ? (
            <Link className="button" to={`/courses/${courseId}/modules/new`}>
              Criar modulo
            </Link>
          ) : null}
          <Link className="button secondary" to={`/courses/${courseId}`}>
            Voltar ao curso
          </Link>
        </div>
      </div>

      {error ? <div className="message error">{error}</div> : null}

      {!isTeacher ? (
        <div className="panel">Voce nao possui acesso ao gerenciamento de modulos.</div>
      ) : null}

      {isTeacher && loading ? (
        <div className="panel">Carregando modulos...</div>
      ) : isTeacher && modules.length ? (
        <div className="stack">
          {modules.map((module) => (
            <div key={module.id} className="panel stack">
              <div><strong>Titulo:</strong> {module.title || 'Nenhum titulo disponivel'}</div>
              <div><strong>Descricao:</strong> {module.description || '-'}</div>
              <div><strong>Posicao:</strong> {module.position}</div>
              <div className="button-row">
                <Link className="button secondary" to={`/courses/${courseId}/modules/${module.id}/lessons`}>
                  Ver aulas
                </Link>
                <Link className="button secondary" to={`/courses/${courseId}/modules/${module.id}/edit`}>
                  Editar
                </Link>
                <button className="button" type="button" onClick={() => handleDelete(module.id)} disabled={deletingId === module.id}>
                  {deletingId === module.id ? 'Removendo...' : 'Deletar'}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : isTeacher ? (
        <div className="panel">Nenhum modulo encontrado.</div>
      ) : null}
    </div>
  )
}
