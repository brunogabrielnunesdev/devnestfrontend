import { Navigate, useLocation } from 'react-router-dom'
import { hasAcceptedDataConsent } from '../utils/dataConsent'

export function ConsentRoute({ children }) {
  const location = useLocation()

  if (!hasAcceptedDataConsent()) {
    return <Navigate to="/landing" replace state={{ from: location.pathname }} />
  }

  return children
}
