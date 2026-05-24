import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loginApi, refreshApi, registerApi } from '../api/authApi'
import { clearStoredTokens, getStoredTokens, setAuthFailureHandler, setStoredTokens } from '../api/axiosClient'
import { getProfileApi } from '../api/profileApi'
import { AuthContext } from './auth-context'
import { isAdmin, isStudent, isTeacher } from './role-utils'

export function AuthProvider({ children }) {
  const navigate = useNavigate()
  const [tokens, setTokens] = useState(() => getStoredTokens())
  const [loading, setLoading] = useState(true)
  const [profileLoading, setProfileLoading] = useState(false)
  const [profile, setProfile] = useState(null)

  const isAuthenticated = Boolean(tokens.accessToken)

  const logout = useCallback((redirectToLogin = true) => {
    clearStoredTokens()
    setTokens({ accessToken: null, refreshToken: null })
    setProfile(null)

    if (redirectToLogin) {
      navigate('/login', { replace: true })
    }
  }, [navigate])

  const refresh = useCallback(async () => {
    const currentTokens = getStoredTokens()

    if (!currentTokens.refreshToken) {
      logout(false)
      return null
    }

    const nextTokens = await refreshApi({ refreshToken: currentTokens.refreshToken })
    setStoredTokens(nextTokens)
    setTokens(nextTokens)
    return nextTokens
  }, [logout])

  useEffect(() => {
    let active = true

    async function bootstrap() {
      const currentTokens = getStoredTokens()

      if (!currentTokens.accessToken && currentTokens.refreshToken) {
        try {
          const nextTokens = await refresh()
          if (!active || !nextTokens) {
            return
          }
        } catch {
          if (active) {
            logout(false)
          }
        }
      }

      if (active) {
        setLoading(false)
      }
    }

    bootstrap()

    return () => {
      active = false
    }
  }, [logout, refresh])

  const refreshProfile = useCallback(async () => {
    if (!getStoredTokens().accessToken) {
      setProfile(null)
      return null
    }

    setProfileLoading(true)
    try {
      const response = await getProfileApi()
      setProfile(response)
      return response
    } finally {
      setProfileLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    async function loadProfile() {
      if (!tokens.accessToken) {
        if (active) {
          setProfile(null)
          setProfileLoading(false)
        }
        return
      }

      try {
        if (active) {
          setProfileLoading(true)
        }
        const response = await getProfileApi()
        if (active) {
          setProfile(response)
        }
      } catch {
        if (active) {
          setProfile(null)
        }
      } finally {
        if (active) {
          setProfileLoading(false)
        }
      }
    }

    loadProfile()

    return () => {
      active = false
    }
  }, [tokens.accessToken])

  useEffect(() => {
    setAuthFailureHandler(() => logout())
  }, [logout])

  const login = useCallback(async (email, password) => {
    const nextTokens = await loginApi({ email, password })
    setStoredTokens(nextTokens)
    setTokens(nextTokens)
    navigate('/profile', { replace: true })
  }, [navigate])

  const register = useCallback(async (email, password, displayName) => {
    const nextTokens = await registerApi({ email, password, displayName })
    setStoredTokens(nextTokens)
    setTokens(nextTokens)
    navigate('/profile', { replace: true })
  }, [navigate])

  const value = useMemo(() => ({
    isAuthenticated,
    isAdmin: isAdmin(profile?.role),
    isStudent: isStudent(profile?.role),
    isTeacher: isTeacher(profile?.role),
    loading,
    login,
    logout,
    profile,
    profileLoading,
    refreshProfile,
    refresh,
    register,
    role: profile?.role ?? null,
    tokens,
  }), [isAuthenticated, loading, login, logout, profile, profileLoading, refresh, refreshProfile, register, tokens])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
