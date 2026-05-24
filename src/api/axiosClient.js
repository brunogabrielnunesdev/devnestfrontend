import axios from 'axios'

const ACCESS_TOKEN_KEY = 'devnest.accessToken'
const REFRESH_TOKEN_KEY = 'devnest.refreshToken'

let accessToken = localStorage.getItem(ACCESS_TOKEN_KEY)
let refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY)
let authFailureHandler = null
let refreshPromise = null

// Configure a URL base da API criando VITE_API_URL no .env do frontend.
const apiBaseURL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'

export const axiosClient = axios.create({
  baseURL: apiBaseURL,
  timeout: 10000,
})

export function getStoredTokens() {
  return {
    accessToken,
    refreshToken,
  }
}

export function setStoredTokens(tokens) {
  accessToken = tokens?.accessToken ?? null
  refreshToken = tokens?.refreshToken ?? null

  if (accessToken) {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
  } else {
    localStorage.removeItem(ACCESS_TOKEN_KEY)
  }

  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
  } else {
    localStorage.removeItem(REFRESH_TOKEN_KEY)
  }
}

export function clearStoredTokens() {
  setStoredTokens({ accessToken: null, refreshToken: null })
}

export function setAuthFailureHandler(handler) {
  authFailureHandler = handler
}

function normalizeApiError(error) {
  const backendMessage = error.response?.data?.message
  const fieldErrors = error.response?.data?.fieldErrors
  const fieldErrorText = fieldErrors ? Object.values(fieldErrors).flat().join(' | ') : ''
  const normalized = new Error(backendMessage || fieldErrorText || error.message || 'Falha ao comunicar com a API.')
  normalized.status = error.response?.status ?? null
  normalized.details = error.response?.data ?? null
  return normalized
}

async function requestTokenRefresh() {
  if (!refreshToken) {
    throw new Error('Refresh token ausente.')
  }

  const response = await axios.post(
    `${apiBaseURL}/auth/refresh`,
    { refreshToken },
    { timeout: 10000 },
  )

  setStoredTokens(response.data)
  return response.data.accessToken
}

axiosClient.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers = {
      ...(config.headers ?? {}),
      Authorization: `Bearer ${accessToken}`,
    }
  }

  return config
})

axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const isRefreshRequest = originalRequest?.url?.includes('/auth/refresh')

    if (error.response?.status === 401 && !originalRequest?._retry && !isRefreshRequest) {
      originalRequest._retry = true

      try {
        if (!refreshPromise) {
          refreshPromise = requestTokenRefresh()
        }

        const nextAccessToken = await refreshPromise
        originalRequest.headers = {
          ...(originalRequest.headers ?? {}),
          Authorization: `Bearer ${nextAccessToken}`,
        }

        return axiosClient(originalRequest)
      } catch (refreshError) {
        clearStoredTokens()
        authFailureHandler?.()
        return Promise.reject(normalizeApiError(refreshError))
      } finally {
        refreshPromise = null
      }
    }

    return Promise.reject(normalizeApiError(error))
  },
)
