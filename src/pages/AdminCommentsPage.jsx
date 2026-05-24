import { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAdminCommentsApi, hideAdminCommentApi, restoreAdminCommentApi } from '../api/adminCommentApi'
import { AuthContext } from '../auth/auth-context'
import { PageContainer } from '../components/app/PageContainer'
import { PageHeader } from '../components/app/PageHeader'
import { formatDate } from '../utils/formatDate'

function getAdminCommentsErrorMessage(status, fallbackMessage) {
  if (status === 403) return 'Acesso negado.'
  if (status === 401) return 'Sessão expirada. Faça login novamente.'
  return fallbackMessage || 'Não foi possível carregar os comentários.'
}

export function AdminCommentsPage() {
  const { isAdmin, profileLoading } = useContext(AuthContext)
  const [response, setResponse] = useState({ content: [], page: 0, size: 10, totalElements: 0, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  useEffect(() => {
    let active = true

    async function loadComments() {
      if (profileLoading) return

      if (!isAdmin) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError('')
        const result = await getAdminCommentsApi({ page: 0, size: 20 })
        if (active) {
          setResponse(result)
        }
      } catch (requestError) {
        if (active) {
          setResponse({ content: [], page: 0, size: 10, totalElements: 0, totalPages: 0 })
          setError(getAdminCommentsErrorMessage(requestError.status, requestError.message))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadComments()

    return () => {
      active = false
    }
  }, [isAdmin, profileLoading])

  async function handleHide(commentId) {
    try {
      setUpdatingId(commentId)
      setError('')
      const updatedComment = await hideAdminCommentApi(commentId)
      setResponse((current) => ({
        ...current,
        content: current.content.map((item) => (item.id === commentId ? updatedComment : item)),
      }))
    } catch (requestError) {
      setError(getAdminCommentsErrorMessage(requestError.status, requestError.message))
    } finally {
      setUpdatingId(null)
    }
  }

  async function handleRestore(commentId) {
    try {
      setUpdatingId(commentId)
      setError('')
      const updatedComment = await restoreAdminCommentApi(commentId)
      setResponse((current) => ({
        ...current,
        content: current.content.map((item) => (item.id === commentId ? updatedComment : item)),
      }))
    } catch (requestError) {
      setError(getAdminCommentsErrorMessage(requestError.status, requestError.message))
    } finally {
      setUpdatingId(null)
    }
  }

  if (profileLoading || loading) {
    return (
      <PageContainer>
        <div className="panel">Carregando comentários...</div>
      </PageContainer>
    )
  }

  if (!isAdmin) {
    return (
      <PageContainer>
        <div className="panel stack">
          <div className="message error">Você não possui acesso à moderação de comentários.</div>
          <Link className="button secondary" to="/profile">
            Voltar para o perfil
          </Link>
        </div>
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      <PageHeader
        title="Comentários"
        description="Acompanhe comentários da plataforma e aplique moderação quando necessário."
      />

      {error ? <div className="message error">{error}</div> : null}

      <div className="panel stack">
        <div><strong>Total de comentários:</strong> {response.totalElements}</div>

        {response.content.length ? (
          <div className="stack">
            {response.content.map((comment) => (
              <div key={comment.id} className="panel stack">
                <div><strong>Curso:</strong> {comment.courseTitle || 'Curso sem título'}</div>
                <div><strong>Aula:</strong> {comment.lessonTitle || 'Aula sem título'}</div>
                <div><strong>Aluno:</strong> {comment.studentName || 'Aluno'}</div>
                <div><strong>Status:</strong> {comment.status}</div>
                <div><strong>Oculto:</strong> {comment.hidden ? 'Sim' : 'Não'}</div>
                <div><strong>Nota:</strong> {comment.rating ?? '-'}</div>
                <div><strong>Conteúdo:</strong> {comment.content || '-'}</div>
                <div><strong>Criado em:</strong> {formatDate(comment.createdAt)}</div>
                {comment.removedAt ? <div><strong>Removido em:</strong> {formatDate(comment.removedAt)}</div> : null}
                <div className="button-row">
                  {!comment.hidden ? (
                    <button
                      className="button"
                      disabled={updatingId === comment.id}
                      type="button"
                      onClick={() => handleHide(comment.id)}
                    >
                      {updatingId === comment.id ? 'Salvando...' : 'Ocultar'}
                    </button>
                  ) : (
                    <button
                      className="button secondary"
                      disabled={updatingId === comment.id}
                      type="button"
                      onClick={() => handleRestore(comment.id)}
                    >
                      {updatingId === comment.id ? 'Salvando...' : 'Restaurar'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="panel">Nenhum comentário encontrado.</div>
        )}
      </div>
    </PageContainer>
  )
}
