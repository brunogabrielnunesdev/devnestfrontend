import { useContext, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { archiveAdminCourseApi, deleteAdminCourseApi, getAdminCourseApi, restoreAdminCourseApi } from '../api/adminCourseApi'
import { deleteCourseApi, getCourseApi, publishCourseApi } from '../api/courseApi'
import { AuthContext } from '../auth/auth-context'
import { CourseCover } from '../components/app/CourseCover'
import { formatDate } from '../utils/formatDate'
import { getCourseStatusLabel } from '../utils/courseLabels'

function getCourseDetailsErrorMessage(status, fallbackMessage) {
  if (status === 404) {
    return 'Curso nao encontrado'
  }

  if (status === 403) {
    return 'Acesso negado. Voce nao pode visualizar este curso.'
  }

  if (status === 401) {
    return 'Sessao expirada. Faca login novamente.'
  }

  if (status === 409) {
    return fallbackMessage || 'O curso nao pode ser publicado no estado atual.'
  }

  if (status >= 500) {
    return 'Erro interno ao processar a acao. Tente novamente em instantes.'
  }

  return fallbackMessage || 'Nao foi possivel carregar o curso.'
}

export function CourseDetailsPage() {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const { isAdmin, isTeacher, profileLoading } = useContext(AuthContext)
  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [archiving, setArchiving] = useState(false)
  const [restoring, setRestoring] = useState(false)
  const [error, setError] = useState('')
  const coursesBasePath = isAdmin ? '/admin/courses' : '/courses'

  useEffect(() => {
    let active = true

    async function loadCourse() {
      if (profileLoading) {
        return
      }

      try {
        setLoading(true)
        setError('')
        const response = isAdmin ? await getAdminCourseApi(courseId) : await getCourseApi(courseId)

        if (active) {
          setCourse(response)
        }
      } catch (requestError) {
        if (active) {
          setCourse(null)
          setError(getCourseDetailsErrorMessage(requestError.status, requestError.message))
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
  }, [courseId, isAdmin, profileLoading])

  async function handleDelete() {
    const confirmed = window.confirm('Tem certeza que deseja excluir este curso? Esta ação não pode ser desfeita.')
    if (!confirmed) return

    try {
      setDeleting(true)
      setError('')
      if (isAdmin) {
        await deleteAdminCourseApi(courseId)
      } else {
        await deleteCourseApi(courseId)
      }
      navigate(coursesBasePath, { replace: true })
    } catch (requestError) {
      setError(getCourseDetailsErrorMessage(requestError.status, requestError.message))
    } finally {
      setDeleting(false)
    }
  }

  async function handleArchive() {
    const confirmed = window.confirm('Tem certeza que deseja arquivar este curso?')
    if (!confirmed) return

    try {
      setArchiving(true)
      setError('')
      const response = await archiveAdminCourseApi(courseId)
      setCourse(response)
    } catch (requestError) {
      setError(getCourseDetailsErrorMessage(requestError.status, requestError.message))
    } finally {
      setArchiving(false)
    }
  }

  async function handleRestore() {
    const confirmed = window.confirm('Tem certeza que deseja restaurar este curso?')
    if (!confirmed) return

    try {
      setRestoring(true)
      setError('')
      const response = await restoreAdminCourseApi(courseId)
      setCourse(response)
    } catch (requestError) {
      setError(getCourseDetailsErrorMessage(requestError.status, requestError.message))
    } finally {
      setRestoring(false)
    }
  }

  async function handlePublish() {
    try {
      setPublishing(true)
      setError('')
      const response = await publishCourseApi(courseId)
      setCourse(response)
    } catch (requestError) {
      setError(getCourseDetailsErrorMessage(requestError.status, requestError.message))
    } finally {
      setPublishing(false)
    }
  }

  if (profileLoading || loading) {
    return (
      <div className="page">
        <div className="panel">Carregando...</div>
      </div>
    )
  }

  if (!course) {
    return (
      <div className="page stack">
        <div className="message error">{error || 'Curso nao encontrado'}</div>
        <Link className="button secondary" to={coursesBasePath}>
          Voltar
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
        <div><strong>Status:</strong> {getCourseStatusLabel(course.status)}</div>
        {isAdmin ? <div><strong>Professor:</strong> {course.teacherName || '-'}</div> : null}
        {isAdmin ? <div><strong>Arquivado:</strong> {course.archived ? 'Sim' : 'Nao'}</div> : null}
        <div><strong>Criado em:</strong> {formatDate(course.createdAt)}</div>
        <div><strong>Atualizado em:</strong> {formatDate(course.updatedAt)}</div>
        <div className="button-row">
          {isTeacher ? (
            <Link className="button secondary" to={`/courses/${course.id}/modules`}>
              Ver módulos
            </Link>
          ) : null}
          {isTeacher ? (
            <>
              {course.status !== 'PUBLISHED' ? (
                <button className="button" type="button" onClick={handlePublish} disabled={publishing}>
                  {publishing ? 'Publicando...' : 'Publicar'}
                </button>
              ) : null}
              <Link className="button secondary" to={`/courses/${course.id}/edit`}>
                Editar
              </Link>
              <button className="button" type="button" onClick={handleDelete} disabled={deleting}>
                {deleting ? 'Excluindo...' : 'Excluir'}
              </button>
            </>
          ) : null}
          {isAdmin ? (
            <>
              {!course.archived ? (
                <button className="button" type="button" onClick={handleArchive} disabled={archiving || restoring || deleting}>
                  {archiving ? 'Arquivando...' : 'Arquivar curso'}
                </button>
              ) : null}
              {course.archived ? (
                <button className="button secondary" type="button" onClick={handleRestore} disabled={archiving || restoring || deleting}>
                  {restoring ? 'Restaurando...' : 'Restaurar curso'}
                </button>
              ) : null}
              <button className="button" type="button" onClick={handleDelete} disabled={deleting || archiving || restoring}>
                {deleting ? 'Excluindo...' : 'Excluir curso'}
              </button>
            </>
          ) : null}
          <Link className="button secondary" to={coursesBasePath}>
            Voltar
          </Link>
        </div>
      </div>
    </div>
  )
}
