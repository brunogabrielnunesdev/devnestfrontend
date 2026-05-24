import { useContext } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { AuthContext } from './auth-context'

export function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useContext(AuthContext)
  const location = useLocation()

  if (loading) {
    return (
      <div className="page">
        <div className="panel">Carregando...</div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/landing" replace state={{ from: location.pathname }} />
  }

  return children
}
