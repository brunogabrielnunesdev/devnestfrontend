const CONSENT_STORAGE_KEY = 'devnest_data_consent'

export function getStoredDataConsent() {
  if (typeof window === 'undefined') {
    return null
  }

  const value = window.localStorage.getItem(CONSENT_STORAGE_KEY)
  return value === 'accepted' || value === 'declined' ? value : null
}

export function setStoredDataConsent(value) {
  if (typeof window === 'undefined') {
    return
  }

  if (value === 'accepted' || value === 'declined') {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, value)
  }
}

export function hasAcceptedDataConsent() {
  return getStoredDataConsent() === 'accepted'
}
