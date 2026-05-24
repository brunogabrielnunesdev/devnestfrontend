import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProjectsApi } from '../api/projectApi'
import { formatDate } from '../utils/formatDate'
import { getProjectStatusLabel, getProjectVisibilityLabel } from '../utils/projectLabels'

function getProjectsErrorMessage(status, fallbackMessage) {
  if (status === 401) return 'Sessao expirada. Faca login novamente.'
  if (status === 403) return 'Acesso negado.'
  return fallbackMessage || 'Nao foi possivel carregar seus projetos.'
}

export function ProjectsPage() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadProjects() {
      try {
        setLoading(true)
        setError('')
        const response = await getProjectsApi()

        if (active) {
          setProjects(response)
        }
      } catch (requestError) {
        if (active) {
          setProjects([])
          setError(getProjectsErrorMessage(requestError.status, requestError.message))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadProjects()

    return () => {
      active = false
    }
  }, [])

  return (
    <div className="page stack">
      <div className="panel stack">
        <h1>Projetos</h1>
        <p>Registre projetos pessoais e acompanhe evolucoes do seu aprendizado.</p>
        <div className="button-row">
          <Link className="button" to="/projects/new">
            Criar projeto
          </Link>
          <Link className="button secondary" to="/">
            Voltar
          </Link>
        </div>
      </div>

      {error ? <div className="message error">{error}</div> : null}

      {loading ? (
        <div className="panel">Carregando projetos...</div>
      ) : projects.length ? (
        <div className="stack">
          {projects.map((project) => (
            <div key={project.id} className="panel stack">
              <div><strong>Titulo:</strong> {project.title || 'Projeto sem titulo'}</div>
              <div><strong>Descricao:</strong> {project.description || '-'}</div>
              <div><strong>Status:</strong> {getProjectStatusLabel(project.status)}</div>
              <div><strong>Visibilidade:</strong> {getProjectVisibilityLabel(project.visibility)}</div>
              <div><strong>Atualizado em:</strong> {formatDate(project.updatedAt)}</div>
              <div className="button-row">
                <Link className="button secondary" to={`/projects/${project.id}`}>
                  Ver detalhes
                </Link>
                <Link className="button secondary" to={`/projects/${project.id}/edit`}>
                  Editar
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="panel">Nenhum projeto encontrado.</div>
      )}
    </div>
  )
}
